# SHORLESS — Architecture Document

**Tagline:** *Because peace shouldn't be a luxury.*  
**Initial Deployment Geography:** Kanpur, Uttar Pradesh, India  
**Category:** CivicTech · Environmental Technology · Smart Cities · AI-Powered Urban Intelligence

> **Civic Disclaimer:** SHORLESS is an independent civic technology platform. It is **not** a police application or government portal. Submitting a complaint inside SHORLESS does **not** automatically file a government complaint unless a verified institutional integration is explicitly configured and disclosed.

---

## 1. Monorepo Structure

```text
shorless/
├── apps/
│   ├── web/                 # Next.js App Router: Marketing, Public Portal, Citizen Web & Admin Dashboard
│   └── mobile/              # React Native + Expo + Expo Router citizen mobile app
├── services/
│   ├── api/                 # FastAPI REST API, SQLAlchemy models, Alembic migrations, Auth/RBAC, Storage
│   └── ai-engine/           # Audio validation, consent gate, feature extraction, acoustic classification
├── packages/
│   └── shared-types/        # Shared TypeScript domain types and constants
├── infrastructure/
│   └── docker/              # Dockerfiles and production/local Docker Compose configuration
├── docs/                    # Deep-dive technical documentation
├── tests/                   # End-to-end and cross-service integration tests
├── PROJECT_STATUS.md
├── ARCHITECTURE.md
├── API_DOCUMENTATION.md
├── DATABASE_SCHEMA.md
├── SECURITY.md
├── TESTING.md
├── DEPLOYMENT.md
├── CHANGELOG.md
└── .env.example
```

---

## 2. System Topology

```mermaid
flowchart LR
    CitizenWeb["Citizen Web & Public Portal (Next.js)"] --> API["FastAPI Backend (/api/v1)"]
    AdminDash["Admin Dashboard (Next.js /admin)"] --> API
    MobileApp["Citizen Mobile App (Expo)"] --> API
    API --> DB["PostgreSQL + PostGIS (SQLite local fallback)"]
    API --> Storage["Object Storage (S3/MinIO or signed local store)"]
    API --> Redis["Redis / Celery Worker (optional async queue)"]
    API --> AI["AI Audio Intelligence Engine"]
```

---

## 3. Core Architectural Decisions

1. **Dual-Engine Database Layer**
   - Production / Docker Compose uses **PostgreSQL 16 + PostGIS 3.4** with Alembic migrations, UUID primary keys, spatial columns (`Point`, SRID 4326), and GiST indexes.
   - Local zero-dependency development & CI unit tests support **SQLite** transparently via SQLAlchemy 2.x, with exact Haversine spatial filtering and grid-based hotspot clustering in Python so all geospatial endpoints work identically without requiring Docker.
2. **Privacy-by-Design Geospatial Blur**
   - Exact complainant coordinates are stored privately for authorized review only (`complaints.exact_latitude`, `complaints.exact_longitude`).
   - Public map endpoints (`/api/v1/map/complaints`, `/api/v1/map/hotspots`) return **spatially blurred / grid-aggregated** coordinates (`~300m` grid snapping) and never expose complainant identity, phone, email, or raw audio URLs.
3. **Authentication & Backend RBAC**
   - JWT access tokens (`HS256`, configurable secret) with bcrypt password hashing (`passlib` / `bcrypt`).
   - Four roles enforced strictly at the FastAPI dependency layer: `CITIZEN`, `OFFICIAL_PARTNER`, `MODERATOR`, `SUPER_ADMIN`.
   - Designed to swap seamlessly with Supabase Auth JWT verification via `AUTH_PROVIDER=supabase`.
4. **Honest Acoustic Intelligence**
   - The AI engine validates consent, file MIME type, duration, and sample rate before computing real acoustic features (RMS, peak dBFS, crest factor, spectral centroid, spectral rolloff, zero-crossing rate, band energy ratios, MFCC/spectral flatness when `librosa` is available, with pure `numpy` DSP fallback).
   - Outputs **probabilistic sound-source indications** with confidence scores and explicit `UNKNOWN` fallback when confidence is below threshold. Never claims legal proof of illegal vehicle modifications.
   - Optional PyTorch / YAMNet adapter hook is included for GPU/production deployments.
5. **Collective Reporting Engine**
   - Groups related complaints using configurable spatial radius (`CLUSTER_RADIUS_METERS`, default `400m`), temporal window (`CLUSTER_TIME_HOURS`, default `72h`), and matching category.
   - Preserves every individual complaint ID and status history—never auto-merges into a single legal case.
6. **Evidence Security**
   - Raw files are never stored in database rows.
   - Uploads are validated by extension, MIME type, and size limit, stored under random UUID keys outside static public web roots, and served exclusively via **HMAC-signed expiring URLs** with ownership/role checks.

---

## 4. Key Domain Enums

- **Complaint Status:** `SUBMITTED`, `ACKNOWLEDGED`, `UNDER_REVIEW`, `FORWARDED`, `ACTION_REPORTED`, `RESOLVED`, `REOPENED`
- **Noise Category:** `MODIFIED_EXHAUST`, `LOUDSPEAKER`, `DJ_MUSIC`, `CONSTRUCTION`, `TRAFFIC`, `INDUSTRIAL`, `OTHER`
- **User Role:** `CITIZEN`, `MODERATOR`, `OFFICIAL_PARTNER`, `SUPER_ADMIN`
- **AI Source Class:** `TRAFFIC_NOISE`, `VEHICLE_EXHAUST_LIKE`, `AMPLIFIED_MUSIC`, `CONSTRUCTION_NOISE`, `HUMAN_ACTIVITY`, `INDUSTRIAL_LIKE`, `OTHER_UNCERTAIN`
