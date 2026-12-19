from typing import Optional
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.entities import Complaint, Hotspot, IncidentCluster
from app.schemas.schemas import HotspotOut, PublicMapComplaint

router = APIRouter(prefix="/map", tags=["Geospatial Maps"])


@router.get("/hotspots", response_model=list[HotspotOut])
def get_hotspots(
    city: Optional[str] = Query(default=None),
    category: Optional[str] = Query(default=None),
    recurring_only: bool = Query(default=False),
    db: Session = Depends(get_db),
):
    query = db.query(Hotspot)
    if city:
        query = query.filter(Hotspot.city.ilike(city))
    if category:
        query = query.filter(Hotspot.dominant_category == category)
    if recurring_only:
        query = query.filter(Hotspot.is_recurring.is_(True))
    return query.order_by(Hotspot.report_count.desc()).all()


@router.get("/complaints", response_model=list[PublicMapComplaint])
def get_public_map_complaints(
    city: Optional[str] = Query(default=None),
    category: Optional[str] = Query(default=None),
    status: Optional[str] = Query(default=None),
    limit: int = Query(default=200, ge=1, le=500),
    db: Session = Depends(get_db),
):
    """Privacy-preserving public map feed: returns spatially blurred coordinates only, zero PII."""
    query = db.query(Complaint).filter(Complaint.is_deleted.is_(False))
    if city:
        query = query.filter(Complaint.city.ilike(city))
    if category:
        query = query.filter(Complaint.category == category)
    if status:
        query = query.filter(Complaint.status == status)

    rows = query.order_by(Complaint.incident_time.desc()).limit(limit).all()
    return [
        PublicMapComplaint(
            reference_id=r.reference_id,
            category=r.category,
            status=r.status,
            locality=r.locality,
            city=r.city,
            approx_latitude=r.approx_latitude,
            approx_longitude=r.approx_longitude,
            estimated_db_a=r.estimated_db_a,
            incident_time=r.incident_time,
            is_demo_data=r.is_demo_data,
        )
        for r in rows
    ]


@router.get("/clusters")
def get_incident_clusters(
    city: Optional[str] = Query(default=None),
    min_reports: int = Query(default=1, ge=1),
    db: Session = Depends(get_db),
):
    query = db.query(IncidentCluster).filter(IncidentCluster.report_count >= min_reports)
    if city:
        query = query.filter(IncidentCluster.city.ilike(city))
    clusters = query.order_by(IncidentCluster.report_count.desc(), IncidentCluster.last_seen_at.desc()).all()
    return [
        {
            "id": cl.id,
            "category": cl.category,
            "locality": cl.locality,
            "city": cl.city,
            "center_lat": cl.center_lat,
            "center_lng": cl.center_lng,
            "radius_meters": cl.radius_meters,
            "report_count": cl.report_count,
            "summary": cl.summary,
            "first_seen_at": cl.first_seen_at,
            "last_seen_at": cl.last_seen_at,
        }
        for cl in clusters
    ]
