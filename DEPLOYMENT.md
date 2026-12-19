# SHORLESS — Deployment Guide

## Option 1: Docker Compose (Recommended for Staging/Production)

```bash
cp .env.example .env
# Set a strong SECRET_KEY, database password, and production CORS_ORIGINS
docker compose -f infrastructure/docker/docker-compose.yml up --build -d
```

Services started:
- `postgres`: PostGIS 16-3.4 on port `5432`
- `redis`: Redis 7 on port `6379`
- `api`: FastAPI on port `8000`
- `web`: Next.js standalone production server on port `3000`

## Option 2: Alembic Database Migrations (PostgreSQL/PostGIS)

```bash
cd services/api
export DATABASE_URL=postgresql+psycopg://shorless:password@host:5432/shorless
alembic upgrade head
```

## Production Checklist

- Set `APP_ENV=production` and a strong random `SECRET_KEY` (never reuse dev secret).
- Configure `STORAGE_BACKEND=s3` with private bucket + expiring presigned URLs for multi-replica deployments.
- Restrict `CORS_ORIGINS` to your deployed frontend domain(s).
- Enforce HTTPS/TLS at your reverse proxy (Caddy/Nginx/Cloudflare).
- Enable scheduled cleanup jobs to purge expired raw audio files past `retention_expires_at`.
