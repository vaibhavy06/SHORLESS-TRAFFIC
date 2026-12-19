# SHORLESS — Database Schema

Implemented in `services/api/app/models/entities.py` using SQLAlchemy 2.x with UUID primary keys, foreign key constraints, composite/geo indexes, timestamps, and soft deletion where appropriate.

## Entities (14 Normalized Tables)

1. `roles` — Role definitions (`CITIZEN`, `OFFICIAL_PARTNER`, `MODERATOR`, `SUPER_ADMIN`).
2. `permissions` — Fine-grained permission codes mapped to roles.
3. `users` — Accounts, bcrypt password hashes, consent flags, soft-delete flag.
4. `complaints` — Core disturbance reports with private exact coords (`exact_latitude`, `exact_longitude`) and public blurred coords (`approx_latitude`, `approx_longitude`), `reference_id`, `status`, `cluster_id`, `assigned_to_id`, `is_demo_data`.
5. `complaint_status_history` — Append-only timeline of status transitions and follow-ups.
6. `noise_measurements` — Estimated ambient dB(A) logs with calibration offset and duration.
7. `evidence` — Metadata, random UUID `storage_key`, MIME/size, consent flag, and `retention_expires_at` (files are never stored inside DB rows).
8. `ai_analyses` — Model name/version, acoustic descriptors (RMS, peak, spectral centroid/rolloff, ZCR), class probabilities, confidence, uncertainty flag, disclaimer.
9. `hotspots` — Grid-aggregated ~300m zones with intensity score, dominant category, average estimated dB(A), and recurring flag.
10. `incident_clusters` — Collective Reporting Engine groupings preserving individual complaint IDs.
11. `community_reports` — Awareness campaigns and neighborhood initiatives.
12. `notifications` — User-scoped in-app notifications triggered by submissions, clusters, and status transitions.
13. `administrative_actions` — Triage notes, assignments, and status actions.
14. `audit_logs` — Security and accountability event log.
