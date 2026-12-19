# SHORLESS — AI-Powered Urban Noise Intelligence & Civic Accountability Platform

> *Because peace shouldn't be a luxury.*

Initial deployment geography: **Kanpur, Uttar Pradesh, India.**

> **Important civic disclaimer:** SHORLESS is an independent civic technology platform. It is **not** a police application or government portal. Submitting a complaint inside SHORLESS does **not** automatically file a government complaint unless a verified institutional integration is explicitly configured and disclosed.

---

## What's Inside

| Path | Description |
| --- | --- |
| `services/api` | FastAPI REST API, SQLAlchemy 2.x (14 normalized entities), Alembic, JWT + bcrypt auth, RBAC, signed evidence vault, rate limiting, collective reporting engine |
| `services/ai-engine` | Real DSP acoustic feature extraction & environmental sound-source indication (`shorless-acoustic-dsp` v1.0.0) with consent checks & uncertain fallback |
| `apps/web` | Next.js 15 App Router web platform: Marketing website, Public Intelligence Portal (`/explore`, `/impact`), Citizen Web App (`/app`), and Admin Dashboard (`/admin`) |
| `apps/mobile` | React Native + Expo Router citizen mobile application |
| `packages/shared-types` | Shared TypeScript domain types and constants |
| `infrastructure/docker` | Dockerfiles + `docker-compose.yml` (PostgreSQL 16 + PostGIS 3.4, Redis 7, API, Web) |
| `.github/workflows/ci.yml` | GitHub Actions CI for backend pytest & frontend typecheck/build |

---

## Quick Start (Local Development — Zero External Dependencies)

### 1. Backend API

```bash
cd services/api
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

- Automatically creates the SQLite schema (`shorless.db`) and seeds roles, permissions, demo accounts, and clearly flagged **fictional Kanpur demonstration data**.
- OpenAPI / Swagger UI: `http://localhost:8000/docs`
- Health Check: `http://localhost:8000/api/v1/health`

### 2. Web Portal, Citizen App & Admin Dashboard

```bash
cd apps/web
npm install
npm run dev
```

- Marketing Landing Page: `http://localhost:3000`
- Public Noise Map: `http://localhost:3000/explore`
- City Impact Analytics: `http://localhost:3000/impact`
- Citizen Workspace: `http://localhost:3000/app`
- Admin Dashboard: `http://localhost:3000/admin`

### 3. Seeded Demo Accounts

| Role | Email | Password |
| --- | --- | --- |
| Citizen | `citizen@shorless.in` | `Citizen@Shorless123` |
| Moderator | `moderator@shorless.in` | `Mod@Shorless123` |
| Official Partner | `partner@shorless.in` | `Partner@Shorless123` |
| Super Admin | `admin@shorless.in` | `Admin@Shorless123` |

---

## Running Tests

```bash
cd services/api
python -m pytest -v
```

---

## Production Deployment (Docker Compose + PostgreSQL/PostGIS)

```bash
cp .env.example .env
# Edit SECRET_KEY, database passwords, and CORS_ORIGINS
docker compose -f infrastructure/docker/docker-compose.yml up --build -d
```

See [DEPLOYMENT.md](./DEPLOYMENT.md), [ARCHITECTURE.md](./ARCHITECTURE.md), [API_DOCUMENTATION.md](./API_DOCUMENTATION.md), [DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md), [SECURITY.md](./SECURITY.md), and [TESTING.md](./TESTING.md) for full details.
