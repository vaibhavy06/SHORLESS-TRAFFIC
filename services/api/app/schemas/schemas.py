from datetime import datetime
from typing import Literal, Optional
from pydantic import BaseModel, ConfigDict, EmailStr, Field

NoiseCategory = Literal[
    "MODIFIED_EXHAUST",
    "LOUDSPEAKER",
    "DJ_MUSIC",
    "CONSTRUCTION",
    "TRAFFIC",
    "INDUSTRIAL",
    "OTHER",
]

ComplaintStatus = Literal[
    "SUBMITTED",
    "ACKNOWLEDGED",
    "UNDER_REVIEW",
    "FORWARDED",
    "ACTION_REPORTED",
    "RESOLVED",
    "REOPENED",
]

UserRole = Literal["CITIZEN", "MODERATOR", "OFFICIAL_PARTNER", "SUPER_ADMIN"]


# ── Auth ──────────────────────────────────────────────────────
class RegisterRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)
    full_name: str = Field(min_length=2, max_length=120)
    city: str = Field(default="Kanpur", max_length=100)
    consent_location: bool = False
    consent_microphone: bool = False


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    email: EmailStr
    full_name: str
    role: str
    city: str
    is_active: bool
    consent_location: bool
    consent_microphone: bool
    created_at: datetime


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


# ── Noise Measurements ────────────────────────────────────────
class NoiseMeasurementCreate(BaseModel):
    avg_db_a: float = Field(ge=10.0, le=140.0)
    peak_db_a: float = Field(ge=10.0, le=150.0)
    duration_seconds: float = Field(ge=1.0, le=3600.0)
    calibration_offset: float = Field(default=0.0, ge=-30.0, le=30.0)
    latitude: Optional[float] = Field(default=None, ge=-90.0, le=90.0)
    longitude: Optional[float] = Field(default=None, ge=-180.0, le=180.0)
    locality: Optional[str] = Field(default=None, max_length=120)
    device_label: Optional[str] = Field(default=None, max_length=120)
    consent_microphone: bool = True


class NoiseMeasurementOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    user_id: Optional[str]
    avg_db_a: float
    peak_db_a: float
    duration_seconds: float
    calibration_offset: float
    approx_latitude: Optional[float]
    approx_longitude: Optional[float]
    locality: Optional[str]
    is_estimated: bool
    device_label: Optional[str]
    measured_at: datetime


# ── Complaints ────────────────────────────────────────────────
class ComplaintCreate(BaseModel):
    category: NoiseCategory
    title: str = Field(min_length=4, max_length=160)
    description: str = Field(min_length=10, max_length=3000)
    locality: str = Field(min_length=2, max_length=120)
    city: str = Field(default="Kanpur", max_length=100)
    ward: Optional[str] = Field(default=None, max_length=80)
    latitude: float = Field(ge=-90.0, le=90.0)
    longitude: float = Field(ge=-180.0, le=180.0)
    estimated_db_a: Optional[float] = Field(default=None, ge=10.0, le=150.0)
    incident_time: Optional[datetime] = None
    consent_location: bool = True


class EvidenceOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    complaint_id: str
    file_type: str
    mime_type: str
    file_size_bytes: int
    original_filename: str
    consent_raw_audio: bool
    retention_expires_at: datetime
    signed_url: Optional[str] = None
    created_at: datetime


class StatusHistoryOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    previous_status: Optional[str]
    new_status: str
    note: Optional[str]
    changed_by_role: Optional[str]
    created_at: datetime


class ComplaintOut(BaseModel):
    id: str
    reference_id: str
    category: str
    title: str
    description: str
    status: str
    locality: str
    city: str
    ward: Optional[str]
    approx_latitude: float
    approx_longitude: float
    estimated_db_a: Optional[float]
    incident_time: datetime
    cluster_id: Optional[str]
    assigned_to_id: Optional[str]
    assigned_to_name: Optional[str] = None
    is_demo_data: bool
    created_at: datetime
    updated_at: datetime
    evidence: list[EvidenceOut] = []
    status_history: list[StatusHistoryOut] = []


class FollowUpCreate(BaseModel):
    note: str = Field(min_length=4, max_length=1500)


class StatusUpdateRequest(BaseModel):
    status: ComplaintStatus
    note: Optional[str] = Field(default=None, max_length=1500)
    is_internal: bool = False


class AssignRequest(BaseModel):
    assigned_to_id: str
    note: Optional[str] = Field(default=None, max_length=500)


class InternalNoteRequest(BaseModel):
    note: str = Field(min_length=2, max_length=1500)


# ── Maps & Public Portal ──────────────────────────────────────
class HotspotOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    cell_key: str
    locality: str
    city: str
    center_lat: float
    center_lng: float
    report_count: int
    avg_db_a: Optional[float]
    dominant_category: str
    intensity: float
    is_recurring: bool
    last_reported_at: datetime


class PublicMapComplaint(BaseModel):
    reference_id: str
    category: str
    status: str
    locality: str
    city: str
    approx_latitude: float
    approx_longitude: float
    estimated_db_a: Optional[float]
    incident_time: datetime
    is_demo_data: bool


# ── AI Analysis ───────────────────────────────────────────────
class AIAnalysisOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    predicted_class: str
    confidence: float
    is_uncertain: bool
    model_name: str
    model_version: str
    duration_seconds: float
    sample_rate: int
    rms_db_fs: float
    peak_db_fs: float
    spectral_centroid_hz: float
    spectral_rolloff_hz: float
    zero_crossing_rate: float
    class_probabilities: dict[str, float]
    disclaimer: str
    created_at: datetime


# ── Community ─────────────────────────────────────────────────
class CommunityReportCreate(BaseModel):
    title: str = Field(min_length=5, max_length=160)
    category: str = Field(default="AWARENESS", max_length=40)
    locality: str = Field(min_length=2, max_length=120)
    city: str = Field(default="Kanpur", max_length=100)
    summary: str = Field(min_length=15, max_length=2000)


class CommunityReportOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    title: str
    category: str
    locality: str
    city: str
    summary: str
    supporters_count: int
    created_at: datetime


# ── Notifications ─────────────────────────────────────────────
class NotificationOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    event_type: str
    title: str
    message: str
    related_complaint_id: Optional[str]
    is_read: bool
    created_at: datetime


# ── Pagination ────────────────────────────────────────────────
class PaginatedComplaints(BaseModel):
    items: list[ComplaintOut]
    total: int
    page: int
    page_size: int
