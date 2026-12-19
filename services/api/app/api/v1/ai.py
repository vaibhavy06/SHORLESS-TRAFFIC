from typing import Optional
from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile, status
from sqlalchemy.orm import Session

from app.core.security import get_optional_user
from app.db.session import get_db
from app.models.entities import AIAnalysis, User
from app.schemas.schemas import AIAnalysisOut
from app.services.audio_ai import AudioValidationError, run_audio_classification

router = APIRouter(prefix="/ai", tags=["AI Audio Intelligence"])


@router.post("/classify", response_model=AIAnalysisOut, status_code=status.HTTP_201_CREATED)
def classify_audio(
    file: UploadFile = File(...),
    consent_audio_analysis: bool = Form(default=False),
    complaint_id: Optional[str] = Form(default=None),
    current_user: Optional[User] = Depends(get_optional_user),
    db: Session = Depends(get_db),
):
    """Run real acoustic feature extraction and sound-source classification on uploaded PCM WAV audio."""
    raw = file.file.read()
    try:
        result = run_audio_classification(
            raw_bytes=raw,
            consent_granted=consent_audio_analysis,
            filename=file.filename,
        )
    except AudioValidationError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc)) from exc

    record = AIAnalysis(
        user_id=current_user.id if current_user else None,
        complaint_id=complaint_id,
        predicted_class=result.predicted_class,
        confidence=result.confidence,
        is_uncertain=result.is_uncertain,
        model_name=result.model_name,
        model_version=result.model_version,
        duration_seconds=result.duration_seconds,
        sample_rate=result.sample_rate,
        rms_db_fs=result.rms_db_fs,
        peak_db_fs=result.peak_db_fs,
        spectral_centroid_hz=result.spectral_centroid_hz,
        spectral_rolloff_hz=result.spectral_rolloff_hz,
        zero_crossing_rate=result.zero_crossing_rate,
        class_probabilities=result.class_probabilities,
        disclaimer=result.disclaimer,
    )
    db.add(record)
    db.commit()
    db.refresh(record)
    return record


@router.get("/analyses/{analysis_id}", response_model=AIAnalysisOut)
def get_analysis(analysis_id: str, db: Session = Depends(get_db)):
    record = db.query(AIAnalysis).filter(AIAnalysis.id == analysis_id).first()
    if not record:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Analysis record not found.")
    return record
