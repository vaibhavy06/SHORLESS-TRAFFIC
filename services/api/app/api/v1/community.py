from collections import Counter
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.security import get_current_user
from app.db.session import get_db
from app.models.entities import CommunityReport, Complaint, Hotspot, IncidentCluster, User
from app.schemas.schemas import CommunityReportCreate, CommunityReportOut

router = APIRouter(prefix="/community", tags=["Community"])


@router.get("/summary")
def get_community_summary(db: Session = Depends(get_db)):
    complaints = db.query(Complaint).filter(Complaint.is_deleted.is_(False)).all()
    hotspots = db.query(Hotspot).all()
    clusters = db.query(IncidentCluster).filter(IncidentCluster.report_count >= 2).all()
    reports = (
        db.query(CommunityReport)
        .filter(CommunityReport.is_moderated.is_(True))
        .order_by(CommunityReport.created_at.desc())
        .all()
    )

    by_category = dict(Counter(c.category for c in complaints))
    by_locality = dict(Counter(c.locality for c in complaints).most_common(8))
    by_status = dict(Counter(c.status for c in complaints))
    db_vals = [c.estimated_db_a for c in complaints if c.estimated_db_a is not None]

    return {
        "city": "Kanpur",
        "total_reports": len(complaints),
        "resolved_reports": by_status.get("RESOLVED", 0),
        "recurring_hotspots": sum(1 for h in hotspots if h.is_recurring),
        "active_clusters": len(clusters),
        "avg_estimated_db_a": round(sum(db_vals) / len(db_vals), 1) if db_vals else 0.0,
        "category_distribution": by_category,
        "top_localities": by_locality,
        "status_distribution": by_status,
        "includes_demo_data": any(c.is_demo_data for c in complaints),
        "initiatives": [CommunityReportOut.model_validate(r) for r in reports],
    }


@router.post("/reports", response_model=CommunityReportOut, status_code=status.HTTP_201_CREATED)
def create_community_report(
    payload: CommunityReportCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    report = CommunityReport(
        user_id=current_user.id,
        title=payload.title.strip(),
        category=payload.category.upper().strip(),
        locality=payload.locality.strip(),
        city=payload.city.strip() or "Kanpur",
        summary=payload.summary.strip(),
        supporters_count=1,
        is_moderated=True,
    )
    db.add(report)
    db.commit()
    db.refresh(report)
    return report


@router.post("/reports/{report_id}/support", response_model=CommunityReportOut)
def support_initiative(
    report_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    report = db.query(CommunityReport).filter(CommunityReport.id == report_id).first()
    if not report:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Initiative not found.")
    report.supporters_count += 1
    db.commit()
    db.refresh(report)
    return report
