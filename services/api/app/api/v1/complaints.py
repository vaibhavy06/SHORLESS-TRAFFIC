import random
import string
from datetime import datetime, timedelta, timezone
from typing import Optional

from fastapi import APIRouter, Depends, File, Form, HTTPException, Query, UploadFile, status
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.security import get_current_user, sign_evidence_url, verify_evidence_signature
from app.db.session import get_db
from app.models.entities import (
    Complaint,
    ComplaintStatusHistory,
    Evidence,
    User,
)
from app.schemas.schemas import (
    ComplaintCreate,
    ComplaintOut,
    EvidenceOut,
    FollowUpCreate,
    PaginatedComplaints,
    StatusHistoryOut,
)
from app.services.notifications import create_notification, write_audit_log
from app.services.spatial import assign_or_create_cluster, blur_coordinates, refresh_hotspots
from app.services.storage import resolve_storage_path, save_upload_file

router = APIRouter(prefix="/complaints", tags=["Complaints"])


def _generate_ref_id(city: str) -> str:
    prefix = (city[:3].upper() if city else "IND").ljust(3, "X")
    date_part = datetime.now(timezone.utc).strftime("%y%m%d")
    suffix = "".join(random.choices(string.ascii_uppercase + string.digits, k=5))
    return f"SHL-{prefix}-{date_part}-{suffix}"


def _serialize_evidence(e: Evidence) -> EvidenceOut:
    exp, sig = sign_evidence_url(e.id)
    signed_url = f"{settings.API_V1_PREFIX}/complaints/evidence/{e.id}/download?exp={exp}&sig={sig}"
    return EvidenceOut(
        id=e.id,
        complaint_id=e.complaint_id,
        file_type=e.file_type,
        mime_type=e.mime_type,
        file_size_bytes=e.file_size_bytes,
        original_filename=e.original_filename,
        consent_raw_audio=e.consent_raw_audio,
        retention_expires_at=e.retention_expires_at,
        signed_url=signed_url,
        created_at=e.created_at,
    )


def serialize_complaint(c: Complaint) -> ComplaintOut:
    return ComplaintOut(
        id=c.id,
        reference_id=c.reference_id,
        category=c.category,
        title=c.title,
        description=c.description,
        status=c.status,
        locality=c.locality,
        city=c.city,
        ward=c.ward,
        approx_latitude=c.approx_latitude,
        approx_longitude=c.approx_longitude,
        estimated_db_a=c.estimated_db_a,
        incident_time=c.incident_time,
        cluster_id=c.cluster_id,
        assigned_to_id=c.assigned_to_id,
        assigned_to_name=c.assigned_to.full_name if c.assigned_to else None,
        is_demo_data=c.is_demo_data,
        created_at=c.created_at,
        updated_at=c.updated_at,
        evidence=[_serialize_evidence(e) for e in c.evidence if not e.is_deleted],
        status_history=[StatusHistoryOut.model_validate(h) for h in c.status_history],
    )


@router.post("", response_model=ComplaintOut, status_code=status.HTTP_201_CREATED)
def create_complaint(
    payload: ComplaintCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if not payload.consent_location:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Location consent is required to submit a geotagged noise complaint.",
        )

    b_lat, b_lng = blur_coordinates(payload.latitude, payload.longitude)
    incident_time = payload.incident_time or datetime.now(timezone.utc)
    ref_id = _generate_ref_id(payload.city)

    complaint = Complaint(
        reference_id=ref_id,
        user_id=current_user.id,
        category=payload.category,
        title=payload.title.strip(),
        description=payload.description.strip(),
        status="SUBMITTED",
        city=payload.city.strip() or "Kanpur",
        locality=payload.locality.strip(),
        ward=payload.ward,
        exact_latitude=payload.latitude,
        exact_longitude=payload.longitude,
        approx_latitude=b_lat,
        approx_longitude=b_lng,
        estimated_db_a=round(payload.estimated_db_a, 1) if payload.estimated_db_a is not None else None,
        incident_time=incident_time,
        consent_location=payload.consent_location,
        is_demo_data=False,
    )
    db.add(complaint)
    db.flush()

    cluster = assign_or_create_cluster(db, complaint)
    db.add(
        ComplaintStatusHistory(
            complaint_id=complaint.id,
            previous_status=None,
            new_status="SUBMITTED",
            note="Report submitted independently via SHORLESS.",
            changed_by_id=current_user.id,
            changed_by_role=current_user.role_name,
        )
    )
    create_notification(
        db,
        user_id=current_user.id,
        event_type="COMPLAINT_SUBMITTED",
        title=f"Report {ref_id} received",
        message="Your complaint has been saved in SHORLESS. Note: this is not automatically submitted to government authorities.",
        related_complaint_id=complaint.id,
    )
    if cluster.report_count >= settings.CLUSTER_MIN_REPORTS:
        create_notification(
            db,
            user_id=current_user.id,
            event_type="CLUSTER_DETECTED",
            title="Recurring pattern detected nearby",
            message=cluster.summary,
            related_complaint_id=complaint.id,
        )

    write_audit_log(
        db,
        action="COMPLAINT_CREATE",
        entity_type="complaint",
        entity_id=complaint.id,
        actor_id=current_user.id,
        actor_role=current_user.role_name,
        metadata={"reference_id": ref_id, "category": complaint.category},
    )
    refresh_hotspots(db)
    db.commit()
    db.refresh(complaint)
    return serialize_complaint(complaint)


@router.get("", response_model=PaginatedComplaints)
def list_my_complaints(
    status_filter: Optional[str] = Query(default=None, alias="status"),
    category: Optional[str] = Query(default=None),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    query = db.query(Complaint).filter(
        Complaint.user_id == current_user.id,
        Complaint.is_deleted.is_(False),
    )
    if status_filter:
        query = query.filter(Complaint.status == status_filter)
    if category:
        query = query.filter(Complaint.category == category)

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


@router.get("/{complaint_id}", response_model=ComplaintOut)
def get_complaint(
    complaint_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    complaint = (
        db.query(Complaint)
        .filter(
            (Complaint.id == complaint_id) | (Complaint.reference_id == complaint_id),
            Complaint.is_deleted.is_(False),
        )
        .first()
    )
    if not complaint:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Complaint not found.")

    is_owner = complaint.user_id == current_user.id
    is_staff = current_user.role_name in ("MODERATOR", "SUPER_ADMIN")
    is_assigned_partner = (
        current_user.role_name == "OFFICIAL_PARTNER" and complaint.assigned_to_id == current_user.id
    )
    if not (is_owner or is_staff or is_assigned_partner):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Access denied.")

    return serialize_complaint(complaint)


@router.post("/{complaint_id}/evidence", response_model=EvidenceOut, status_code=status.HTTP_201_CREATED)
def upload_evidence(
    complaint_id: str,
    file: UploadFile = File(...),
    consent_raw_audio: bool = Form(default=False),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    complaint = (
        db.query(Complaint)
        .filter(Complaint.id == complaint_id, Complaint.is_deleted.is_(False))
        .first()
    )
    if not complaint:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Complaint not found.")

    if complaint.user_id != current_user.id and current_user.role_name not in ("SUPER_ADMIN", "MODERATOR"):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Access denied.")

    storage_key, file_type, mime_type, size_bytes = save_upload_file(file)
    if file_type == "audio" and not consent_raw_audio:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Explicit consent is required to upload raw audio evidence.",
        )

    retention_days = settings.RAW_AUDIO_RETENTION_DAYS if file_type == "audio" else 365
    evidence = Evidence(
        complaint_id=complaint.id,
        uploaded_by_id=current_user.id,
        storage_key=storage_key,
        original_filename=(file.filename or "evidence")[:255],
        file_type=file_type,
        mime_type=mime_type,
        file_size_bytes=size_bytes,
        consent_raw_audio=consent_raw_audio,
        retention_expires_at=datetime.now(timezone.utc) + timedelta(days=retention_days),
    )
    db.add(evidence)
    write_audit_log(
        db,
        action="EVIDENCE_UPLOAD",
        entity_type="evidence",
        entity_id=evidence.id,
        actor_id=current_user.id,
        actor_role=current_user.role_name,
        metadata={"complaint_id": complaint.id, "file_type": file_type, "size_bytes": size_bytes},
    )
    db.commit()
    db.refresh(evidence)
    return _serialize_evidence(evidence)


@router.get("/evidence/{evidence_id}/download")
def download_evidence(
    evidence_id: str,
    exp: int = Query(...),
    sig: str = Query(...),
    db: Session = Depends(get_db),
):
    if not verify_evidence_signature(evidence_id, exp, sig):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Signed URL invalid or expired.")

    evidence = db.query(Evidence).filter(Evidence.id == evidence_id, Evidence.is_deleted.is_(False)).first()
    if not evidence:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Evidence not found.")

    path = resolve_storage_path(evidence.storage_key)
    return FileResponse(path, media_type=evidence.mime_type, filename=evidence.original_filename)


@router.post("/{complaint_id}/follow-ups", response_model=ComplaintOut)
def add_follow_up(
    complaint_id: str,
    payload: FollowUpCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    complaint = (
        db.query(Complaint)
        .filter(Complaint.id == complaint_id, Complaint.is_deleted.is_(False))
        .first()
    )
    if not complaint:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Complaint not found.")
    if complaint.user_id != current_user.id and current_user.role_name not in ("SUPER_ADMIN", "MODERATOR"):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Access denied.")

    db.add(
        ComplaintStatusHistory(
            complaint_id=complaint.id,
            previous_status=complaint.status,
            new_status=complaint.status,
            note=f"Citizen follow-up: {payload.note.strip()}",
            changed_by_id=current_user.id,
            changed_by_role=current_user.role_name,
        )
    )
    complaint.updated_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(complaint)
    return serialize_complaint(complaint)
