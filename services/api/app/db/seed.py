from datetime import datetime, timedelta, timezone
from sqlalchemy.orm import Session

from app.core.security import hash_password
from app.models.entities import (
    CommunityReport,
    Complaint,
    ComplaintStatusHistory,
    NoiseMeasurement,
    Notification,
    Permission,
    Role,
    User,
)
from app.services.spatial import assign_or_create_cluster, blur_coordinates, refresh_hotspots

ROLES_AND_PERMISSIONS = {
    "CITIZEN": [
        ("complaints:create", "Submit new noise complaints"),
        ("complaints:read_own", "View own complaints and status timeline"),
        ("noise:measure", "Submit ambient noise estimates"),
        ("community:participate", "Create and support community initiatives"),
    ],
    "OFFICIAL_PARTNER": [
        ("complaints:read_assigned", "View complaints formally assigned or shared"),
        ("complaints:update_assigned", "Record status updates on assigned complaints"),
        ("analytics:read_public", "View aggregated city-level analytics"),
    ],
    "MODERATOR": [
        ("complaints:read_all", "Review all complaints and evidence"),
        ("complaints:update_status", "Update complaint statuses and notes"),
        ("community:moderate", "Moderate community reports"),
    ],
    "SUPER_ADMIN": [
        ("admin:full", "Full platform administration"),
        ("users:manage", "Manage user accounts and roles"),
        ("analytics:read_all", "Access full operational metrics and audit logs"),
    ],
}

# Fictional demonstration records across well-known Kanpur localities (clearly marked is_demo_data=True)
KANPUR_DEMO_COMPLAINTS = [
    ("MODIFIED_EXHAUST", "Repeated loud exhaust bursts near Swaroop Nagar", "Swaroop Nagar", "Ward 48", 26.4862, 80.3125, 86.4, "SUBMITTED", 4),
    ("DJ_MUSIC", "Late-night amplified DJ sound past 11 PM", "Kakadeo", "Ward 62", 26.4795, 80.2962, 88.2, "UNDER_REVIEW", 12),
    ("DJ_MUSIC", "Recurring wedding hall sound levels in Kakadeo lane", "Kakadeo", "Ward 62", 26.4801, 80.2970, 84.7, "ACKNOWLEDGED", 18),
    ("LOUDSPEAKER", "Sustained morning loudspeaker near residential block", "Civil Lines", "Ward 15", 26.4765, 80.3510, 79.3, "UNDER_REVIEW", 24),
    ("CONSTRUCTION", "Night-time concrete mixer and drilling activity", "Kidwai Nagar", "Ward 31", 26.4305, 80.3238, 82.9, "FORWARDED", 32),
    ("TRAFFIC", "Heavy horn congestion at evening rush hour", "Naveen Market", "Ward 18", 26.4730, 80.3340, 81.5, "ACKNOWLEDGED", 36),
    ("INDUSTRIAL", "Continuous compressor hum from workshop area", "Panki", "Ward 54", 26.4535, 80.2512, 77.6, "ACTION_REPORTED", 48),
    ("MODIFIED_EXHAUST", "High-rev two-wheeler exhausts on VIP Road stretch", "Tilak Nagar", "Ward 45", 26.4888, 80.3210, 85.1, "SUBMITTED", 52),
    ("DJ_MUSIC", "Outdoor speaker setup near Gumti No. 5 market", "Gumti No. 5", "Ward 39", 26.4622, 80.3088, 87.0, "RESOLVED", 76),
    ("LOUDSPEAKER", "Event announcement speaker audible inside homes", "Govind Nagar", "Ward 41", 26.4450, 80.3102, 78.4, "SUBMITTED", 80),
    ("TRAFFIC", "Diesel generator & auto horn cluster at station road", "Kanpur Central", "Ward 22", 26.4549, 80.3512, 83.2, "UNDER_REVIEW", 96),
    ("CONSTRUCTION", "Pile driving vibration and noise during afternoon", "Kalyanpur", "Ward 66", 26.4982, 80.2640, 80.8, "RESOLVED", 120),
]


def seed_database(db: Session) -> None:
    """Idempotently populate roles, permissions, demo accounts, and fictional Kanpur seed data."""
    role_map: dict[str, Role] = {}
    for role_name, perms in ROLES_AND_PERMISSIONS.items():
        role = db.query(Role).filter(Role.name == role_name).first()
        if not role:
            role = Role(name=role_name, description=f"{role_name.replace('_', ' ').title()} role")
            db.add(role)
            db.flush()
        role_map[role_name] = role
        existing_codes = {p.code for p in db.query(Permission).filter(Permission.role_id == role.id).all()}
        for code, desc in perms:
            if code not in existing_codes:
                db.add(Permission(role_id=role.id, code=code, description=desc))
    db.flush()

    demo_users = [
        ("admin@shorless.in", "Admin@Shorless123", "Aarav Verma", "SUPER_ADMIN"),
        ("moderator@shorless.in", "Mod@Shorless123", "Priya Sharma", "MODERATOR"),
        ("partner@shorless.in", "Partner@Shorless123", "Kanpur Civic Desk (Demo)", "OFFICIAL_PARTNER"),
        ("citizen@shorless.in", "Citizen@Shorless123", "Rohan Mishra", "CITIZEN"),
    ]
    user_map: dict[str, User] = {}
    for email, raw_pw, full_name, rname in demo_users:
        u = db.query(User).filter(User.email == email).first()
        if not u:
            u = User(
                email=email,
                password_hash=hash_password(raw_pw),
                full_name=full_name,
                role_id=role_map[rname].id,
                city="Kanpur",
                consent_location=True,
                consent_microphone=True,
            )
            db.add(u)
            db.flush()
        user_map[email] = u

    # Seed fictional complaints only if DB has none yet
    if db.query(Complaint).count() == 0:
        now = datetime.now(timezone.utc)
        citizen = user_map["citizen@shorless.in"]
        partner = user_map["partner@shorless.in"]
        for idx, (cat, title, locality, ward, lat, lng, db_val, status, hours_ago) in enumerate(
            KANPUR_DEMO_COMPLAINTS, start=1
        ):
            b_lat, b_lng = blur_coordinates(lat, lng)
            inc_time = now - timedelta(hours=hours_ago)
            ref_id = f"SHL-KNP-DEMO-{idx:04d}"
            c = Complaint(
                reference_id=ref_id,
                user_id=citizen.id,
                category=cat,
                title=title,
                description=(
                    f"[Fictional demo data] Resident-submitted acoustic disturbance report in {locality}, Kanpur. "
                    f"Estimated sound level near {db_val} dB(A)."
                ),
                status=status,
                city="Kanpur",
                locality=locality,
                ward=ward,
                exact_latitude=lat,
                exact_longitude=lng,
                approx_latitude=b_lat,
                approx_longitude=b_lng,
                estimated_db_a=db_val,
                incident_time=inc_time,
                consent_location=True,
                is_demo_data=True,
                assigned_to_id=partner.id if status in ("FORWARDED", "ACTION_REPORTED") else None,
                created_at=inc_time,
                updated_at=inc_time,
            )
            db.add(c)
            db.flush()
            assign_or_create_cluster(db, c)
            db.add(
                ComplaintStatusHistory(
                    complaint_id=c.id,
                    previous_status=None,
                    new_status="SUBMITTED",
                    note="Complaint submitted via SHORLESS citizen portal (demo seed).",
                    changed_by_id=citizen.id,
                    changed_by_role="CITIZEN",
                    created_at=inc_time,
                )
            )
            if status != "SUBMITTED":
                db.add(
                    ComplaintStatusHistory(
                        complaint_id=c.id,
                        previous_status="SUBMITTED",
                        new_status=status,
                        note=f"Status updated to {status.replace('_', ' ').title()} (demo workflow).",
                        changed_by_id=user_map["moderator@shorless.in"].id,
                        changed_by_role="MODERATOR",
                        created_at=inc_time + timedelta(hours=2),
                    )
                )

        # Seed a few noise measurements
        for locality, lat, lng, avg_db, peak_db in [
            ("Swaroop Nagar", 26.486, 80.312, 68.4, 86.2),
            ("Kakadeo", 26.479, 80.296, 74.1, 89.5),
            ("Civil Lines", 26.476, 80.351, 61.8, 76.0),
            ("Kidwai Nagar", 26.431, 80.324, 71.2, 83.4),
        ]:
            b_lat, b_lng = blur_coordinates(lat, lng)
            db.add(
                NoiseMeasurement(
                    user_id=citizen.id,
                    avg_db_a=avg_db,
                    peak_db_a=peak_db,
                    duration_seconds=30.0,
                    calibration_offset=0.0,
                    approx_latitude=b_lat,
                    approx_longitude=b_lng,
                    locality=locality,
                    is_estimated=True,
                    device_label="Demo Calibration Log",
                )
            )

        # Seed community initiatives
        db.add_all(
            [
                CommunityReport(
                    user_id=citizen.id,
                    title="Quiet Hours Awareness Drive — Swaroop Nagar",
                    category="AWARENESS",
                    locality="Swaroop Nagar",
                    city="Kanpur",
                    summary="Neighbors organizing polite awareness posters encouraging reduced honking and compliant evening volume near schools and clinics.",
                    supporters_count=34,
                ),
                CommunityReport(
                    user_id=citizen.id,
                    title="Kakadeo Study Zone Sound Logging Initiative",
                    category="INITIATIVE",
                    locality="Kakadeo",
                    city="Kanpur",
                    summary="Students collecting anonymized, time-stamped ambient noise estimates to document recurring late-evening disruptions during exam months.",
                    supporters_count=58,
                ),
                CommunityReport(
                    user_id=citizen.id,
                    title="No-Honking Stretch Proposal — Civil Lines Hospital Road",
                    category="CAMPAIGN",
                    locality="Civil Lines",
                    city="Kanpur",
                    summary="Citizen petition calling for visible Silent Zone signage and community stewardship around medical facilities.",
                    supporters_count=41,
                ),
            ]
        )

        # Welcome notification for demo citizen
        db.add(
            Notification(
                user_id=citizen.id,
                event_type="WELCOME",
                title="Welcome to SHORLESS Kanpur",
                message="Your account includes fictional demonstration complaints so you can explore tracking, maps, and analytics immediately.",
            )
        )

        refresh_hotspots(db)

    db.commit()
