# SHORLESS — Testing Report

## Automated Backend & AI Engine Tests (`services/api/tests/test_api_and_ai.py`)

Command:
```bash
cd services/api
python -m pytest -v
```

Latest verified run: **4 passed, 0 failed (6.20s)**

Verified coverage:
- `test_health_check` — API health endpoint returns `200 OK`.
- `test_auth_register_login_and_rbac` — Citizen registration, duplicate email rejection (`409`), `/auth/me`, and strict backend RBAC blocking citizens from `/admin/dashboard` (`403`).
- `test_full_complaint_lifecycle_clustering_and_notifications` — Consent-gated noise measurements, complaint submission, coordinate blurring check, collective clustering across two nearby reports, WAV evidence upload + HMAC signed download (`200`) + invalid signature rejection (`403`), admin status update triggering citizen notification, and public map PII scrubbing.
- `test_ai_audio_classification_pipeline` — Consent rejection (`400`), real FFT/spectral classification on generated PCM WAV signal, model version & disclaimer verification, and silent clip `OTHER_UNCERTAIN` fallback.
