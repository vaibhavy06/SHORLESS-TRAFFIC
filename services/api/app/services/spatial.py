import math
from collections import Counter
from datetime import datetime, timedelta, timezone
from sqlalchemy.orm import Session

from app.core.config import settings
from app.models.entities import Complaint, Hotspot, IncidentCluster

# ~0.003 deg is roughly ~300–330m in Kanpur (~26.45°N)
GRID_STEP = 0.003


def blur_coordinates(lat: float, lng: float, step: float = GRID_STEP) -> tuple[float, float]:
    """Snap exact coordinates onto a privacy-preserving grid cell center."""
    blurred_lat = round((math.floor(lat / step) + 0.5) * step, 5)
    blurred_lng = round((math.floor(lng / step) + 0.5) * step, 5)
    return blurred_lat, blurred_lng


def cell_key_for(lat: float, lng: float, step: float = GRID_STEP) -> str:
    b_lat, b_lng = blur_coordinates(lat, lng, step)
    return f"{b_lat:.4f}_{b_lng:.4f}"


def haversine_meters(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    earth_r = 6371000.0
    phi1, phi2 = math.radians(lat1), math.radians(lat2)
    d_phi = math.radians(lat2 - lat1)
    d_lam = math.radians(lon2 - lon1)
    a = math.sin(d_phi / 2.0) ** 2 + math.cos(phi1) * math.cos(phi2) * math.sin(d_lam / 2.0) ** 2
    return 2.0 * earth_r * math.atan2(math.sqrt(a), math.sqrt(max(0.0, 1.0 - a)))


def _as_utc(dt: datetime) -> datetime:
    return dt if dt.tzinfo is not None else dt.replace(tzinfo=timezone.utc)


def assign_or_create_cluster(db: Session, complaint: Complaint) -> IncidentCluster:
    """Collective Reporting Engine: groups nearby, recent, same-category reports without merging cases."""
    inc_time = _as_utc(complaint.incident_time)
    cutoff = inc_time - timedelta(hours=settings.CLUSTER_TIME_HOURS)
    candidates = (
        db.query(IncidentCluster)
        .filter(
            IncidentCluster.category == complaint.category,
            IncidentCluster.city == complaint.city,
            IncidentCluster.last_seen_at >= cutoff,
        )
        .all()
    )

    matched: IncidentCluster | None = None
    best_dist = float("inf")
    for cluster in candidates:
        dist = haversine_meters(
            complaint.approx_latitude,
            complaint.approx_longitude,
            cluster.center_lat,
            cluster.center_lng,
        )
        if dist <= settings.CLUSTER_RADIUS_METERS and dist < best_dist:
            matched = cluster
            best_dist = dist

    if matched is not None:
        matched.report_count += 1
        if inc_time > _as_utc(matched.last_seen_at):
            matched.last_seen_at = inc_time
        matched.summary = (
            f"{matched.report_count} independent reports of {matched.category.replace('_', ' ').title()} "
            f"near {matched.locality} within {settings.CLUSTER_TIME_HOURS}h."
        )
        complaint.cluster_id = matched.id
        return matched

    cluster = IncidentCluster(
        category=complaint.category,
        locality=complaint.locality,
        city=complaint.city,
        center_lat=complaint.approx_latitude,
        center_lng=complaint.approx_longitude,
        radius_meters=settings.CLUSTER_RADIUS_METERS,
        report_count=1,
        summary=(
            f"Initial incident report of {complaint.category.replace('_', ' ').title()} "
            f"near {complaint.locality}."
        ),
        first_seen_at=complaint.incident_time,
        last_seen_at=complaint.incident_time,
    )
    db.add(cluster)
    db.flush()
    complaint.cluster_id = cluster.id
    return cluster


def refresh_hotspots(db: Session) -> list[Hotspot]:
    """Recompute aggregated privacy-preserving hotspot cells from persisted complaints."""
    complaints = db.query(Complaint).filter(Complaint.is_deleted.is_(False)).all()
    buckets: dict[str, list[Complaint]] = {}
    for c in complaints:
        key = cell_key_for(c.approx_latitude, c.approx_longitude)
        buckets.setdefault(key, []).append(c)

    existing = {h.cell_key: h for h in db.query(Hotspot).all()}
    max_count = max((len(v) for v in buckets.values()), default=1)
    updated: list[Hotspot] = []

    for key, items in buckets.items():
        lat, lng = blur_coordinates(items[0].approx_latitude, items[0].approx_longitude)
        cat_counts = Counter(i.category for i in items)
        dominant_category = cat_counts.most_common(1)[0][0]
        db_vals = [i.estimated_db_a for i in items if i.estimated_db_a is not None]
        avg_db = round(sum(db_vals) / len(db_vals), 1) if db_vals else None
        last_at = max(_as_utc(i.incident_time) for i in items)
        intensity = round(min(1.0, len(items) / max(1, max_count)), 2)

        hotspot = existing.get(key)
        if hotspot is None:
            hotspot = Hotspot(
                cell_key=key,
                city=items[0].city,
                locality=items[0].locality,
                center_lat=lat,
                center_lng=lng,
            )
            db.add(hotspot)
        hotspot.locality = Counter(i.locality for i in items).most_common(1)[0][0]
        hotspot.report_count = len(items)
        hotspot.avg_db_a = avg_db
        hotspot.dominant_category = dominant_category
        hotspot.intensity = intensity
        hotspot.is_recurring = len(items) >= settings.CLUSTER_MIN_REPORTS
        hotspot.last_reported_at = last_at
        hotspot.updated_at = datetime.now(timezone.utc)
        updated.append(hotspot)

    db.flush()
    return updated
