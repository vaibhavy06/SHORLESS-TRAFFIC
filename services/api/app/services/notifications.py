from typing import Optional
from sqlalchemy.orm import Session

from app.models.entities import AuditLog, Notification


def create_notification(
    db: Session,
    user_id: str,
    event_type: str,
    title: str,
    message: str,
    related_complaint_id: Optional[str] = None,
) -> Notification:
    notif = Notification(
        user_id=user_id,
        event_type=event_type,
        title=title,
        message=message,
        related_complaint_id=related_complaint_id,
    )
    db.add(notif)
    return notif


def write_audit_log(
    db: Session,
    action: str,
    entity_type: str,
    entity_id: Optional[str] = None,
    actor_id: Optional[str] = None,
    actor_role: Optional[str] = None,
    metadata: Optional[dict] = None,
) -> AuditLog:
    entry = AuditLog(
        actor_id=actor_id,
        actor_role=actor_role,
        action=action,
        entity_type=entity_type,
        entity_id=entity_id,
        metadata_json=metadata or {},
    )
    db.add(entry)
    return entry
