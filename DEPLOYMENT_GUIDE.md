# SHORLESS Deployment Guide

## Overview

SHORLESS is a full-stack application with:
- **Frontend**: Next.js 15 (React 19, TypeScript, Tailwind CSS)
- **Backend**: FastAPI (Python 3.12, SQLAlchemy, Alembic)
- **Database**: PostgreSQL + PostGIS (production) / SQLite (development)
- **Storage**: Local filesystem (S3/MinIO optional)
- **Authentication**: JWT with bcrypt

## Quick Start: Local Production with Docker

The fastest way to run a production-like environment locally is using Docker Compose.

### Prerequisites
- Docker Desktop installed
- Git

### Steps

1. **Navigate to project root**
```bash
cd shorless
```

2. **Generate secure SECRET_KEY**
```bash
# Generate a random 32-byte hex string
python -c "import secrets; print(secrets.token_hex(32))"
```

3. **Update .env.production**
Replace `CHANGE_THIS_TO_A_SECURE_RANDOM_STRING_IN_PRODUCTION` with your generated key.

4. **Start services**
```bash
cd infrastructure/docker
docker-compose up -d
```

5. **Access the application**
- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- API Docs: http://localhost:8000/docs

6. **Stop services**
```bash
docker-compose down
```

## Cloud Deployment Options

### Option 1: Vercel (Frontend) + Railway (Backend)

**Frontend on Vercel:**

1. Install Vercel CLI
```bash
npm i -g vercel
```

2. Login to Vercel
```bash
vercel login
```

3. Deploy from web directory
```bash
cd apps/web
vercel
```

4. Set environment variables in Vercel dashboard:
```
NEXT_PUBLIC_API_URL=https://your-backend-url.railway.app/api/v1
NEXT_PUBLIC_DEFAULT_CITY=Kanpur
NEXT_PUBLIC_MAP_STYLE=https://demotiles.maplibre.org/style.json
```

**Backend on Railway:**

1. Go to railway.app and create account
2. Create new project → Add PostgreSQL database
3. Add new service → Select "Python" → Deploy from GitHub
4. Set environment variables:
```
APP_ENV=production
SECRET_KEY=your-secure-random-key
DATABASE_URL=postgresql://user:password@host:port/database
CORS_ORIGINS=https://your-vercel-domain.vercel.app
STORAGE_BACKEND=local
LOCAL_STORAGE_DIR=./storage
```
5. Railway will auto-detect requirements.txt and deploy

### Option 2: Render (Full Stack)

1. Go to render.com and create account
2. Create PostgreSQL database
3. Create Web Service for backend:
   - Build Command: `pip install -r requirements.txt && uvicorn app.main:app --host 0.0.0.0 --port $PORT`
   - Start Command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
4. Create Web Service for frontend:
   - Build Command: `npm install && npm run build`
   - Start Command: `npm start`
5. Set environment variables for both services

### Option 3: AWS (EC2 + RDS)

For a more complex production setup:

1. **EC2 Instance**
   - Launch Ubuntu 22.04 instance
   - Install Docker and Docker Compose
   - Clone repository
   - Run `docker-compose up -d`

2. **RDS PostgreSQL**
   - Create PostgreSQL instance
   - Use connection string in DATABASE_URL
   - Enable PostGIS extension

3. **S3 for Storage** (Optional)
   - Create S3 bucket
   - Set environment variables:
   ```
   STORAGE_BACKEND=s3
   S3_BUCKET=your-bucket-name
   S3_ACCESS_KEY=your-access-key
   S3_SECRET_KEY=your-secret-key
   S3_ENDPOINT_URL=https://s3.amazonaws.com
   ```

### Option 4: DigitalOcean App Platform

1. Create DO account
2. Create new app
3. Connect GitHub repository
4. Add services:
   - Backend (Python)
   - Frontend (Node.js)
   - PostgreSQL (Database)
5. Configure environment variables
6. Deploy

## Environment Variables

### Required for Production

```bash
# Backend
APP_ENV=production
SECRET_KEY=secure-random-32-char-string
DATABASE_URL=postgresql+psycopg://user:pass@host:port/db
CORS_ORIGINS=https://yourdomain.com

# Frontend
NEXT_PUBLIC_API_URL=https://your-backend-url/api/v1
NEXT_PUBLIC_DEFAULT_CITY=Kanpur
```

### Optional

```bash
# AI Engine
AI_MODEL_BACKEND=acoustic_dsp
AI_CONFIDENCE_THRESHOLD=0.45

# Storage
STORAGE_BACKEND=local  # or s3
LOCAL_STORAGE_DIR=./storage
MAX_UPLOAD_MB=15

# Rate Limiting
RATE_LIMIT_REQUESTS_PER_MINUTE=120
```

## Database Setup

### PostgreSQL + PostGIS (Recommended for Production)

1. **Create database with PostGIS extension**
```sql
CREATE DATABASE shorless;
\c shorless;
CREATE EXTENSION postgis;
```

2. **Run migrations**
```bash
cd services/api
alembic upgrade head
```

3. **Seed database**
```python
# The app automatically seeds on startup in production mode
# Or run manually:
python -c "from app.db.seed import seed_database; from app.db.session import SessionLocal; seed_database(SessionLocal())"
```

### SQLite (Development Only)

For development, SQLite works out of the box with no additional setup.

## Storage Configuration

### Local Storage (Default)
- Files stored in `./storage` directory
- Accessible via HMAC-signed URLs
- No additional configuration needed

### S3 / MinIO (Optional)
```bash
STORAGE_BACKEND=s3
S3_BUCKET=shorless-evidence
S3_ACCESS_KEY=your-access-key
S3_SECRET_KEY=your-secret-key
S3_ENDPOINT_URL=https://s3.amazonaws.com  # or MinIO URL
```

## Security Checklist

Before deploying to production:

- [ ] Generate strong SECRET_KEY (32+ random characters)
- [ ] Change default database passwords
- [ ] Enable HTTPS/TLS (SSL certificate)
- [ ] Set up CORS to only allow your domain
- [ ] Use environment variables for all secrets
- [ ] Never commit .env files to git
- [ ] Enable rate limiting
- [ ] Set up database backups
- [ ] Configure log aggregation
- [ ] Set up monitoring/alerting

## Performance Optimization

### Frontend
- Next.js automatically optimizes images
- Static files cached via CDN (on Vercel)
- Code splitting enabled by default

### Backend
- Use PostgreSQL connection pooling
- Enable Redis for caching (optional)
- Use Gunicorn + Uvicorn workers for production

## Monitoring

### Health Checks
- Backend: `GET /health` or `GET /api/v1/health`
- Returns: status, service, version, environment

### Logs
- Docker logs: `docker-compose logs -f`
- Cloud platforms have built-in log viewers

## Backup Strategy

### Database
- PostgreSQL: pg_dump or managed service backups
- SQLite: Copy .db file regularly

### Evidence Files
- Local storage: Backup ./storage directory
- S3: Enable versioning

## Domain & SSL

### Custom Domain
1. Purchase domain
2. Configure DNS to point to your service
3. Enable SSL certificate (Let's Encrypt or managed)

### Platform-Specific
- Vercel: Automatic SSL on custom domains
- Railway: Automatic SSL
- Render: Automatic SSL

## Troubleshooting

### Backend 401 Errors
- Check SECRET_KEY matches between frontend and backend
- Verify JWT token is being sent in Authorization header

### Database Connection Issues
- Verify DATABASE_URL is correct
- Check database is accessible from backend
- Ensure PostgreSQL is running

### CORS Errors
- Verify CORS_ORIGINS includes your frontend domain
- Check protocol (http vs https)

### File Upload Issues
- Verify storage directory has write permissions
- Check MAX_UPLOAD_MB limit
- Ensure file type is allowed

## Cost Estimates

### Free Tier Options
- Vercel: Free for frontend
- Railway: $5/month for backend + database
- Render: Free tier available
- Railway PostgreSQL: Free tier available

### Production Estimates
- Vercel Pro: $20/month
- Railway: $10-30/month depending on usage
- AWS EC2 + RDS: $50-100/month minimum
- DigitalOcean: $20-50/month

## Support

For deployment issues:
1. Check logs: `docker-compose logs`
2. Review environment variables
3. Verify database connectivity
4. Test health endpoints

## Next Steps

1. Choose deployment platform (Vercel + Railway recommended for ease)
2. Create accounts on chosen platforms
3. Follow platform-specific instructions above
4. Set environment variables
5. Deploy and test
6. Configure custom domain and SSL
7. Set up monitoring and backups
