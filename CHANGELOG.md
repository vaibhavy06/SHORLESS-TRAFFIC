# Changelog

## 1.0.0 — 2026-12-19

- Initial production-oriented monorepo release for SHORLESS (Kanpur pilot).
- Added FastAPI backend with 14 normalized SQLAlchemy entities, Alembic config, JWT/bcrypt auth, backend RBAC, rate limiting, and audit logs.
- Added privacy-preserving geospatial blur (~300m grid), hotspot aggregation, and Collective Reporting Engine clustering.
- Added real DSP acoustic feature extraction and environmental sound-source classifier (`services/ai-engine/classifier.py`).
- Added Next.js 15 web application with marketing site, Public Intelligence Portal (`/explore`, `/impact`), Citizen Web App (`/app`), and Admin Dashboard (`/admin`).
- Added React Native + Expo Router citizen mobile app scaffold (`apps/mobile`).
- Added Dockerfiles, Docker Compose (`postgis/postgis:16-3.4`), GitHub Actions CI, `.env.example`, and documentation suite.
- Verified backend & AI pytest suite (4/4 passing).
