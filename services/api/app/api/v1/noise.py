from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.core.security import get_current_user
from app.db.session import get_db
from app.models.entities import NoiseMeasurement, User
from app.schemas.schemas import NoiseMeasurementCreate, NoiseMeasurementOut
from app.services.spatial import blur_coordinates

router = APIRouter(prefix="/noise", tags=["Noise Measurements"])


@router.post("/measurements", response_model=NoiseMeasurementOut, status_code=status.HTTP_201_CREATED)
def create_measurement(
    payload: NoiseMeasurementCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if not payload.consent_microphone:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Explicit microphone consent is required to log a measurement.",
        )

    approx_lat, approx_lng = None, None
    if payload.latitude is not None and payload.longitude is not None:
        approx_lat, approx_lng = blur_coordinates(payload.latitude, payload.longitude)

    record = NoiseMeasurement(
        user_id=current_user.id,
        avg_db_a=round(payload.avg_db_a, 1),
        peak_db_a=round(max(payload.peak_db_a, payload.avg_db_a), 1),
        duration_seconds=round(payload.duration_seconds, 1),
        calibration_offset=round(payload.calibration_offset, 1),
        approx_latitude=approx_lat,
        approx_longitude=approx_lng,
        locality=payload.locality,
        is_estimated=True,
        device_label=payload.device_label or "Web Audio Estimate",
        consent_microphone=payload.consent_microphone,
    )
    db.add(record)
    db.commit()
    db.refresh(record)
    return record


@router.get("/measurements", response_model=list[NoiseMeasurementOut])
def list_my_measurements(
    limit: int = Query(default=50, ge=1, le=200),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return (
        db.query(NoiseMeasurement)
        .filter(NoiseMeasurement.user_id == current_user.id)
        .order_by(NoiseMeasurement.measured_at.desc())
        .limit(limit)
        .all()
    )
