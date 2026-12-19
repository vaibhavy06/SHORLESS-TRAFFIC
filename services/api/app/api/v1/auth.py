from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.security import create_access_token, get_current_user, hash_password, verify_password
from app.db.session import get_db
from app.models.entities import Role, User
from app.schemas.schemas import LoginRequest, RegisterRequest, TokenResponse, UserOut
from app.services.notifications import create_notification, write_audit_log

router = APIRouter(prefix="/auth", tags=["Authentication"])


def _to_user_out(user: User) -> UserOut:
    return UserOut(
        id=user.id,
        email=user.email,
        full_name=user.full_name,
        role=user.role_name,
        city=user.city,
        is_active=user.is_active,
        consent_location=user.consent_location,
        consent_microphone=user.consent_microphone,
        created_at=user.created_at,
    )


@router.post("/register", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
def register(payload: RegisterRequest, db: Session = Depends(get_db)):
    email = payload.email.lower().strip()
    existing = db.query(User).filter(User.email == email).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists.",
        )

    citizen_role = db.query(Role).filter(Role.name == "CITIZEN").first()
    if not citizen_role:
        raise HTTPException(status_code=500, detail="Role configuration missing.")

    user = User(
        email=email,
        password_hash=hash_password(payload.password),
        full_name=payload.full_name.strip(),
        role_id=citizen_role.id,
        city=payload.city.strip() or "Kanpur",
        consent_location=payload.consent_location,
        consent_microphone=payload.consent_microphone,
    )
    db.add(user)
    db.flush()

    create_notification(
        db,
        user_id=user.id,
        event_type="ACCOUNT_CREATED",
        title="Welcome to SHORLESS",
        message="Your civic noise reporting account is ready. Remember: microphone and location are only used when you consent.",
    )
    write_audit_log(db, action="USER_REGISTER", entity_type="user", entity_id=user.id, actor_id=user.id, actor_role="CITIZEN")
    db.commit()
    db.refresh(user)

    token = create_access_token(user.id, user.role_name)
    return TokenResponse(access_token=token, user=_to_user_out(user))


@router.post("/login", response_model=TokenResponse)
def login(payload: LoginRequest, db: Session = Depends(get_db)):
    email = payload.email.lower().strip()
    user = db.query(User).filter(User.email == email, User.is_deleted.is_(False)).first()
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
        )
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Account is deactivated.",
        )

    token = create_access_token(user.id, user.role_name)
    return TokenResponse(access_token=token, user=_to_user_out(user))


@router.get("/me", response_model=UserOut)
def get_me(current_user: User = Depends(get_current_user)):
    return _to_user_out(current_user)


@router.delete("/me", status_code=status.HTTP_200_OK)
def delete_my_account(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """Soft-delete account and anonymize PII per privacy policy."""
    current_user.is_deleted = True
    current_user.is_active = False
    current_user.full_name = "Deleted User"
    current_user.email = f"deleted-{current_user.id}@anonymized.local"
    write_audit_log(
        db,
        action="USER_SELF_DELETE",
        entity_type="user",
        entity_id=current_user.id,
        actor_id=current_user.id,
        actor_role=current_user.role_name,
    )
    db.commit()
    return {"status": "deleted", "message": "Your account has been deactivated and anonymized."}
