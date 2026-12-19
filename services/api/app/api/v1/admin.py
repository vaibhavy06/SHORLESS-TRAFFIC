from collections import Counter
from datetime import datetime, timedelta, timezone
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.api.v1.complaints import serialize_complaint
from app.core.security import require_roles
from app.db.session import get_db
from app.models.entities import (
    AdministrativeAction,
    AuditLog,
    Complaint,
    ComplaintStatusHistory,
    Hotspot,
    IncidentCluster,
    User,
)
from app.schemas.schemas import (
    AssignRequest,
    ComplaintOut,
    InternalNoteRequest,
    PaginatedComplaints,
    StatusUpdateRequest,
    UserOut,
)
from app.services.notifications import create_notification, write_audit_log

router = APIRouter(prefix="/admin", tags=["Administration"])

STAFF_ROLES = ("SUPER_ADMIN", "MODERATOR", "OFFICIAL_PARTNER")
TRIAGE_ROLES = ("SUPER_ADMIN", "MODERATOR")


@router.get("/dashboard")
def admin_dashboard(
    current_user: User = Depends(require_roles(*STAFF_ROLES)),
    db: Session = Depends(get_db),
):
    query = db.query(Complaint).filter(Complaint.is_deleted.is_(False))
    if current_user.role_name == "OFFICIAL_PARTNER":
        query = query.filter(Complaint.assigned_to_id == current_user.id)
    complaints = query.all()

    by_status = Counter(c.status for c in complaints)
    by_category = Counter(c.category for c in complaints)
    hotspots = db.query(Hotspot).filter(Hotspot.is_recurring.is_(True)).count()
    clusters = db.query(IncidentCluster).filter(IncidentCluster.report_count >= 2).count()

    # Weekly trend (last 7 days)
    today = datetime.now(timezone.utc).date()
    trend = []
    for i in range(6, -1, -1):
        day = today - timedelta(days=i)
        count = sum(1 for c in complaints if c.created_at.date() == day)
        trend.append({"date": day.strftime("%b %d"), "count": count})

    return {
        "total_complaints": len(complaints),
        "pending_complaints": by_status.get("SUBMITTED", 0) + by_status.get("ACKNOWLEDGED", 0),
        "under_review": by_status.get("UNDER_REVIEW", 0) + by_status.get("FORWARDED", 0),
        "resolved_complaints": by_status.get("RESOLVED", 0) + by_status.get("ACTION_REPORTED", 0),
        "recurring_hotspots": hotspots,
        "incident_clusters": clusters,
        "category_distribution": [{"name": k, "value": v} for k, v in by_category.items()],
        "status_distribution": [{"name": k, "value": v} for k, v in by_status.items()],
        "weekly_trends": trend,
        "disclaimer": "Independent civic platform dashboard. Not an official government or police portal.",
    }


@router.get("/complaints", response_model=PaginatedComplaints)
def list_admin_complaints(
    status_filter: Optional[str] = Query(default=None, alias="status"),
    category: Optional[str] = Query(default=None),
    search: Optional[str] = Query(default=None),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=25, ge=1, le=100),
    current_user: User = Depends(require_roles(*STAFF_ROLES)),
    db: Session = Depends(get_db),
):
    query = db.query(Complaint).filter(Complaint.is_deleted.is_(False))
    if current_user.role_name == "OFFICIAL_PARTNER":
        query = query.filter(Complaint.assigned_to_id == current_user.id)
    if status_filter:
        query = query.filter(Complaint.status == status_filter)
    if category:
        query = query.filter(Complaint.category == category)
    if search:
        like = f"%{search.strip()}%"
        query = query.filter(
            (Complaint.reference_id.ilike(like))
            | (Complaint.title.ilike(like))
            | (Complaint.locality.ilike(like))
        )

    total = query.count()
    items = (
        query.order_by(Complaint.created_at.desc())
        .offset((page - 1) * page_size)
        .limit(page_size)
        .all()
    )
    return PaginatedComplaints(
        items=[serialize_complaint(c) for c in items],
        total=total,
        page=page,
        page_size=page_size,
    )


@router.patch("/complaints/{complaint_id}/status", response_model=ComplaintOut)
def update_complaint_status(
    complaint_id: str,
    payload: StatusUpdateRequest,
    current_user: User = Depends(require_roles(*STAFF_ROLES)),
    db: Session = Depends(get_db),
):
    complaint = db.query(Complaint).filter(Complaint.id == complaint_id, Complaint.is_deleted.is_(False)).first()
    if not complaint:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Complaint not found.")
    if current_user.role_name == "OFFICIAL_PARTNER" and complaint.assigned_to_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not assigned to your institution.")

    prev = complaint.status
    complaint.status = payload.status
    complaint.updated_at = datetime.now(timezone.utc)

    db.add(
        ComplaintStatusHistory(
            complaint_id=complaint.id,
            previous_status=prev,
            new_status=payload.status,
            note=payload.note or f"Status updated from {prev} to {payload.status}.",
            changed_by_id=current_user.id,
            changed_by_role=current_user.role_name,
        )
    )
    db.add(
        AdministrativeAction(
            complaint_id=complaint.id,
            actor_id=current_user.id,
            action_type="STATUS_CHANGE",
            note=payload.note or f"{prev} -> {payload.status}",
            is_internal=payload.is_internal,
        )
    )
    if not payload.is_internal:
        create_notification(
            db,
            user_id=complaint.user_id,
            event_type="STATUS_CHANGED",
            title=f"Report {complaint.reference_id} is now {payload.status.replace('_', ' ').title()}",
            message=payload.note or f"Your report status changed from {prev} to {payload.status}.",
            related_complaint_id=complaint.id,
        )
    write_audit_log(
        db,
        action="COMPLAINT_STATUS_UPDATE",
        entity_type="complaint",
        entity_id=complaint.id,
        actor_id=current_user.id,
        actor_role=current_user.role_name,
        metadata={"previous": prev, "new": payload.status},
    )
    db.commit()
    db.refresh(complaint)
    return serialize_complaint(complaint)


@router.post("/complaints/{complaint_id}/assign", response_model=ComplaintOut)
def assign_complaint(
    complaint_id: str,
    payload: AssignRequest,
    current_user: User = Depends(require_roles(*TRIAGE_ROLES)),
    db: Session = Depends(get_db),
):
    complaint = db.query(Complaint).filter(Complaint.id == complaint_id, Complaint.is_deleted.is_(False)).first()
    if not complaint:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Complaint not found.")

    assignee = db.query(User).filter(User.id == payload.assigned_to_id, User.is_deleted.is_(False)).first()
    if not assignee:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Assignee user not found.")

    complaint.assigned_to_id = assignee.id
    complaint.updated_at = datetime.now(timezone.utc)
    db.add(
        AdministrativeAction(
            complaint_id=complaint.id,
            actor_id=current_user.id,
            action_type="ASSIGN",
            note=payload.note or f"Assigned to {assignee.full_name}",
            is_internal=True,
        )
    )
    write_audit_log(
        db,
        action="COMPLAINT_ASSIGN",
        entity_type="complaint",
        entity_id=complaint.id,
        actor_id=current_user.id,
        actor_role=current_user.role_name,
        metadata={"assigned_to": assignee.id},
    )
    db.commit()
    db.refresh(complaint)
    return serialize_complaint(complaint)


@router.post("/complaints/{complaint_id}/notes")
def add_internal_note(
    complaint_id: str,
    payload: InternalNoteRequest,
    current_user: User = Depends(require_roles(*STAFF_ROLES)),
    db: Session = Depends(get_db),
):
    complaint = db.query(Complaint).filter(Complaint.id == complaint_id, Complaint.is_deleted.is_(False)).first()
    if not complaint:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Complaint not found.")
    action = AdministrativeAction(
        complaint_id=complaint.id,
        actor_id=current_user.id,
        action_type="INTERNAL_NOTE",
        note=payload.note.strip(),
        is_internal=True,
    )
    db.add(action)
    db.commit()
    return {"id": action.id, "note": action.note, "created_at": action.created_at}


@router.get("/analytics")
def admin_analytics(
    current_user: User = Depends(require_roles(*STAFF_ROLES)),
    db: Session = Depends(get_db),
):
    complaints = db.query(Complaint).filter(Complaint.is_deleted.is_(False)).all()
    by_locality = Counter(c.locality for c in complaints)
    by_hour = Counter(c.incident_time.hour for c in complaints)
    by_category = Counter(c.category for c in complaints)

    return {
        "localities": [{"locality": k, "count": v} for k, v in by_locality.most_common(10)],
        "hourly_distribution": [{"hour": f"{h:02d}:00", "count": by_hour.get(h, 0)} for h in range(24)],
        "categories": [{"category": k, "count": v} for k, v in by_category.items()],
        "total_analyzed": len(complaints),
    }


@router.get("/users", response_model=list[UserOut])
def list_users(
    current_user: User = Depends(require_roles(*TRIAGE_ROLES)),
    db: Session = Depends(get_db),
):
    users = db.query(User).filter(User.is_deleted.is_(False)).order_by(User.created_at.desc()).all()
    return [
        UserOut(
            id=u.id,
            email=u.email,
            full_name=u.full_name,
            role=u.role_name,
            city=u.city,
            is_active=u.is_active,
            consent_location=u.consent_location,
            consent_microphone=u.consent_microphone,
            created_at=u.created_at,
        )
        for u in users
    ]


@router.get("/audit-logs")
def list_audit_logs(
    limit: int = Query(default=50, ge=1, le=200),
    current_user: User = Depends(require_roles("SUPER_ADMIN")),
    db: Session = Depends(get_db),
):
    logs = db.query(AuditLog).order_by(AuditLog.created_at.desc()).limit(limit).all()
    return [
        {
            "id": l.id,
            "action": l.action,
            "entity_type": l.entity_type,
            "entity_id": l.entity_id,
            "actor_role": l.actor_role,
            "metadata": l.metadata_json,
            "created_at": l.created_at,
        }
        for l in logs
    ]
