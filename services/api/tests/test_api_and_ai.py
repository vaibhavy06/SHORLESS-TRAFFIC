import io
import math
import os
import struct
import wave
from pathlib import Path

os.environ["APP_ENV"] = "test"
os.environ["DATABASE_URL"] = "sqlite:///./test_shorless.db"

import pytest
from fastapi.testclient import TestClient

from app.db.base import Base
from app.db.seed import seed_database
from app.db.session import SessionLocal, engine
from app.main import app


def _make_wav(freq_hz: float, duration_s: float = 1.0, sample_rate: int = 16000, amplitude: float = 0.5) -> bytes:
    buf = io.BytesIO()
    n_frames = int(sample_rate * duration_s)
    with wave.open(buf, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sample_rate)
        frames = bytearray()
        for i in range(n_frames):
            val = amplitude * math.sin(2.0 * math.pi * freq_hz * (i / sample_rate))
            sample = max(-32767, min(32767, int(val * 32767)))
            frames += struct.pack("<h", sample)
        wf.writeframes(bytes(frames))
    return buf.getvalue()


@pytest.fixture(scope="module")
def client():
    test_db = Path("test_shorless.db")
    if test_db.exists():
        test_db.unlink()
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    seed_database(db)
    db.close()
    with TestClient(app) as c:
        yield c
    engine.dispose()
    if test_db.exists():
        test_db.unlink()


def _login(client: TestClient, email: str, password: str) -> str:
    r = client.post("/api/v1/auth/login", json={"email": email, "password": password})
    assert r.status_code == 200, r.text
    return r.json()["access_token"]


def test_health_check(client: TestClient):
    r = client.get("/api/v1/health")
    assert r.status_code == 200
    assert r.json()["status"] == "ok"


def test_auth_register_login_and_rbac(client: TestClient):
    reg = client.post(
        "/api/v1/auth/register",
        json={
            "email": "test.citizen@shorless.in",
            "password": "StrongPassword123",
            "full_name": "Test Citizen",
            "city": "Kanpur",
            "consent_location": True,
            "consent_microphone": True,
        },
    )
    assert reg.status_code == 201, reg.text
    token = reg.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # Duplicate rejected
    dup = client.post(
        "/api/v1/auth/register",
        json={
            "email": "test.citizen@shorless.in",
            "password": "StrongPassword123",
            "full_name": "Duplicate",
        },
    )
    assert dup.status_code == 409

    # /me works
    me = client.get("/api/v1/auth/me", headers=headers)
    assert me.status_code == 200
    assert me.json()["role"] == "CITIZEN"

    # Citizen blocked from admin endpoint (backend RBAC)
    admin_attempt = client.get("/api/v1/admin/dashboard", headers=headers)
    assert admin_attempt.status_code == 403


def test_full_complaint_lifecycle_clustering_and_notifications(client: TestClient):
    citizen_token = _login(client, "citizen@shorless.in", "Citizen@Shorless123")
    admin_token = _login(client, "admin@shorless.in", "Admin@Shorless123")
    c_headers = {"Authorization": f"Bearer {citizen_token}"}
    a_headers = {"Authorization": f"Bearer {admin_token}"}

    # 1. Measure noise (consent enforced)
    bad_m = client.post(
        "/api/v1/noise/measurements",
        headers=c_headers,
        json={"avg_db_a": 72.5, "peak_db_a": 85.0, "duration_seconds": 15, "consent_microphone": False},
    )
    assert bad_m.status_code == 400

    good_m = client.post(
        "/api/v1/noise/measurements",
        headers=c_headers,
        json={
            "avg_db_a": 76.2,
            "peak_db_a": 91.4,
            "duration_seconds": 20,
            "calibration_offset": 1.5,
            "latitude": 26.4851,
            "longitude": 80.3122,
            "locality": "Swaroop Nagar",
            "consent_microphone": True,
        },
    )
    assert good_m.status_code == 201
    assert good_m.json()["is_estimated"] is True

    # 2. Submit two nearby same-category complaints -> should cluster
    c1 = client.post(
        "/api/v1/complaints",
        headers=c_headers,
        json={
            "category": "DJ_MUSIC",
            "title": "Loud DJ setup near testing lane A",
            "description": "Sustained bass and loudspeaker audio past permissible evening hours.",
            "locality": "Arya Nagar",
            "latitude": 26.48234,
            "longitude": 80.31567,
            "estimated_db_a": 86.0,
            "consent_location": True,
        },
    )
    assert c1.status_code == 201, c1.text
    c1_data = c1.json()
    # Verify exact coordinates are blurred on output
    assert c1_data["approx_latitude"] != 26.48234

    c2 = client.post(
        "/api/v1/complaints",
        headers=c_headers,
        json={
            "category": "DJ_MUSIC",
            "title": "Second independent report of DJ setup",
            "description": "Same neighborhood experiencing recurring amplified music vibration.",
            "locality": "Arya Nagar",
            "latitude": 26.48241,
            "longitude": 80.31572,
            "estimated_db_a": 84.5,
            "consent_location": True,
        },
    )
    assert c2.status_code == 201, c2.text
    assert c2.json()["cluster_id"] == c1_data["cluster_id"]

    # 3. Upload evidence & verify signed URL
    wav_bytes = _make_wav(180.0, duration_s=0.6)
    ev = client.post(
        f"/api/v1/complaints/{c1_data['id']}/evidence",
        headers=c_headers,
        files={"file": ("sample.wav", wav_bytes, "audio/wav")},
        data={"consent_raw_audio": "true"},
    )
    assert ev.status_code == 201, ev.text
    signed_url = ev.json()["signed_url"]
    assert client.get(signed_url).status_code == 200
    assert client.get(f"/api/v1/complaints/evidence/{ev.json()['id']}/download?exp=9999999999&sig=bad").status_code == 403

    # 4. Admin updates status -> citizen receives notification
    upd = client.patch(
        f"/api/v1/admin/complaints/{c1_data['id']}/status",
        headers=a_headers,
        json={"status": "UNDER_REVIEW", "note": "Reviewing acoustic evidence and cluster history."},
    )
    assert upd.status_code == 200
    assert upd.json()["status"] == "UNDER_REVIEW"

    notifs = client.get("/api/v1/notifications", headers=c_headers)
    assert notifs.status_code == 200
    assert any(c1_data["reference_id"] in n["title"] for n in notifs.json())

    # 5. Public map exposes blurred data only (no exact coords, no user emails)
    pmap = client.get("/api/v1/map/complaints")
    assert pmap.status_code == 200
    assert "user_id" not in pmap.json()[0]
    assert "exact_latitude" not in pmap.json()[0]


def test_ai_audio_classification_pipeline(client: TestClient):
    # Consent required
    wav_low = _make_wav(150.0, duration_s=1.0, amplitude=0.6)
    no_consent = client.post(
        "/api/v1/ai/classify",
        files={"file": ("exhaust.wav", wav_low, "audio/wav")},
        data={"consent_audio_analysis": "false"},
    )
    assert no_consent.status_code == 400

    # Real low-frequency signal
    res = client.post(
        "/api/v1/ai/classify",
        files={"file": ("exhaust.wav", wav_low, "audio/wav")},
        data={"consent_audio_analysis": "true"},
    )
    assert res.status_code == 201, res.text
    body = res.json()
    assert body["model_name"] == "shorless-acoustic-dsp"
    assert 0.0 <= body["confidence"] <= 1.0
    assert body["spectral_centroid_hz"] < 400.0
    assert "legal evidence" in body["disclaimer"].lower()

    # Silence triggers uncertain fallback
    silent_wav = _make_wav(200.0, duration_s=0.6, amplitude=0.0001)
    sil_res = client.post(
        "/api/v1/ai/classify",
        files={"file": ("silent.wav", silent_wav, "audio/wav")},
        data={"consent_audio_analysis": "true"},
    )
    assert sil_res.status_code == 201
    assert sil_res.json()["predicted_class"] == "OTHER_UNCERTAIN"
    assert sil_res.json()["is_uncertain"] is True
