# SHORLESS Deployment to Vercel + Railway

This guide will help you deploy SHORLESS with:
- **Frontend**: Vercel (Next.js)
- **Backend**: Railway (FastAPI + PostgreSQL)
- **Total Cost**: Free tiers available

## Prerequisites

- GitHub account (free)
- Vercel account (free)
- Railway account (free tier available)
- Git installed on your machine

## Step 1: Push Code to GitHub

### 1.1 Initialize Git (if not already done)
```bash
cd shorless
git init
git add .
git commit -m "Initial commit: SHORLESS noise reporting platform"
```

### 1.2 Create GitHub Repository
1. Go to https://github.com/new
2. Repository name: `shorless`
3. Make it Public or Private (Private recommended)
4. Click "Create repository"

### 1.3 Push to GitHub
```bash
git remote add origin https://github.com/YOUR_USERNAME/shorless.git
git branch -M main
git push -u origin main
```

## Step 2: Deploy Backend on Railway

### 2.1 Create Railway Account
1. Go to https://railway.app
2. Click "Sign up" (use GitHub for easy auth)
3. Verify your email

### 2.2 Create New Project
1. Click "New Project" → "Deploy from GitHub repo"
2. Select your `shorless` repository
3. Click "Import"

### 2.3 Add PostgreSQL Database
1. In your Railway project, click "+ New Service"
2. Select "PostgreSQL"
3. Click "Add PostgreSQL"
4. Railway will create a database with these details:
   - Host, Port, Database, User, Password
   - **Copy the DATABASE_URL** from the database service

### 2.4 Add Backend Service
1. Click "+ New Service" → "Deploy from GitHub repo"
2. Select your `shorless` repository
3. Configure the service:
   - **Name**: `api`
   - **Root Directory**: `services/api`
   - **Python Version**: `3.12`
   - **Start Command**: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
4. Click "Add Service"

### 2.5 Configure Backend Environment Variables
In the backend service, click "Variables" and add:

```bash
APP_ENV=production
APP_NAME=SHORLESS
SECRET_KEY=generate-a-secure-random-key-here
DATABASE_URL=your-postgresql-connection-string-from-step-2.3
CORS_ORIGINS=https://your-vercel-domain.vercel.app
STORAGE_BACKEND=local
LOCAL_STORAGE_DIR=./storage
MAX_UPLOAD_MB=15
SIGNED_URL_TTL_SECONDS=900
AI_MODEL_BACKEND=acoustic_dsp
AI_CONFIDENCE_THRESHOLD=0.45
CLUSTER_RADIUS_METERS=400
CLUSTER_TIME_HOURS=72
CLUSTER_MIN_REPORTS=2
RATE_LIMIT_REQUESTS_PER_MINUTE=120
```

**Generate SECRET_KEY:**
```bash
python -c "import secrets; print(secrets.token_hex(32))"
```

### 2.6 Deploy Backend
1. Click "Deploy" on the backend service
2. Railway will build and deploy your FastAPI app
3. Wait for deployment to complete (green checkmark)
4. Copy the backend URL (e.g., `https://shorless-api-production.up.railway.app`)

### 2.7 Run Database Migrations
Railway doesn't run migrations automatically. You have two options:

**Option A: Enable Automatic Migrations**
Add to your backend service Start Command:
```bash
alembic upgrade head && uvicorn app.main:app --host 0.0.0.0 --port $PORT
```

**Option B: Run Manually via Railway Console**
1. Click on backend service → "Console"
2. Run: `alembic upgrade head`

## Step 3: Deploy Frontend on Vercel

### 3.1 Create Vercel Account
1. Go to https://vercel.com
2. Click "Sign up" (use GitHub for easy auth)
3. Verify your email

### 3.2 Import Project
1. Click "Add New Project"
2. Select your `shorless` GitHub repository
3. Click "Import"

### 3.3 Configure Frontend Project
Vercel will detect Next.js automatically. Configure:

**Framework Preset**: Next.js
**Root Directory**: `apps/web`
**Build Command**: `npm run build`
**Output Directory**: `.next`
**Install Command**: `npm install`

### 3.4 Configure Environment Variables
In Vercel project settings → Environment Variables, add:

```bash
NEXT_PUBLIC_API_URL=https://your-railway-backend-url/api/v1
NEXT_PUBLIC_DEFAULT_CITY=Kanpur
NEXT_PUBLIC_MAP_STYLE=https://demotiles.maplibre.org/style.json
```

Replace `https://your-railway-backend-url` with your actual Railway backend URL from Step 2.6.

### 3.5 Deploy Frontend
1. Click "Deploy"
2. Vercel will build and deploy your Next.js app
3. Wait for deployment to complete
4. You'll get a URL like `https://shorless.vercel.app`

## Step 4: Update CORS on Backend

Go back to Railway backend service → Variables, update:

```bash
CORS_ORIGINS=https://your-vercel-domain.vercel.app
```

Replace with your actual Vercel domain. Click "Redeploy".

## Step 5: Test Deployment

### 5.1 Test Backend
1. Open your Railway backend URL + `/docs`
   - Example: `https://shorless-api.up.railway.app/docs`
2. You should see the FastAPI Swagger UI
3. Test the health endpoint: `GET /health`

### 5.2 Test Frontend
1. Open your Vercel frontend URL
   - Example: `https://shorless.vercel.app`
2. The homepage should load
3. Try to register a new user
4. Try to submit a noise report

### 5.3 Test API Connection
1. Open browser DevTools (F12)
2. Go to Network tab
3. Try to register/login
4. Check that API calls to your Railway backend succeed (200 status)

## Step 6: Configure Custom Domain (Optional)

### 6.1 Vercel Custom Domain
1. Go to Vercel project → Settings → Domains
2. Add your custom domain (e.g., `shorless.com`)
3. Update DNS records as instructed by Vercel
4. SSL certificate is automatic

### 6.2 Update Environment Variables
After custom domain is set:
- Update `CORS_ORIGINS` on Railway to include your custom domain
- Redeploy backend

## Step 7: Set Up Monitoring

### Railway
- Automatic metrics included
- View logs in service dashboard
- Set up alerts for failures

### Vercel
- Automatic analytics included
- View logs in Deployments tab
- Set up uptime monitoring

## Troubleshooting

### Backend 401 Unauthorized
- Check SECRET_KEY is set correctly
- Verify JWT token is being sent from frontend
- Check CORS origins match exactly

### Database Connection Error
- Verify DATABASE_URL is correct
- Check PostgreSQL service is running
- Ensure migration ran successfully

### CORS Error
- Verify CORS_ORIGINS includes your Vercel domain
- Check protocol (http vs https)
- Redeploy backend after changing CORS

### Frontend Build Fails
- Check all dependencies are in package.json
- Verify build command is correct
- Check for TypeScript errors locally: `npm run typecheck`

### API Calls Failing
- Verify NEXT_PUBLIC_API_URL is correct
- Check backend is deployed and running
- Test backend URL directly in browser

## Cost Summary

### Free Tier Usage
- **Vercel**: Free (with generous limits)
- **Railway PostgreSQL**: Free ($5 credit covers usage)
- **Railway Backend**: Free ($5 credit covers usage)

### Paid Tier (if needed)
- **Vercel Pro**: $20/month (more bandwidth, analytics)
- **Railway**: $10-30/month depending on usage

## Security Checklist

- [ ] SECRET_KEY is strong and unique
- [ ] Database password is secure
- [ ] CORS only allows your domain
- [ ] HTTPS is enabled (automatic on Vercel/Railway)
- [ ] Environment variables are set correctly
- [ ] Database backups are enabled
- [ ] No secrets in code

## Live URLs After Deployment

You will have:
- **Frontend**: `https://your-project.vercel.app`
- **Backend**: `https://your-backend.up.railway.app`
- **API Docs**: `https://your-backend.up.railway.app/docs`

## Backup Strategy

### Database
- Railway includes automatic backups
- Export data regularly via Railway console

### Files
- Evidence files stored in Railway filesystem
- Back up to S3 if long-term storage needed

## Next Steps

1. Follow the steps above to deploy
2. Test all user flows
3. Set up custom domain if desired
4. Configure monitoring alerts
5. Set up regular backups

## Support

If you encounter issues:
1. Check Railway logs (backend)
2. Check Vercel logs (frontend)
3. Verify environment variables
4. Test endpoints directly
5. Check this guide for common issues

## Summary

After completing this guide, you will have:
- ✅ SHORLESS frontend deployed on Vercel
- ✅ SHORLESS backend deployed on Railway
- ✅ PostgreSQL database configured
- ✅ Full application live and accessible
- ✅ Automatic SSL/HTTPS
- ✅ Monitoring and logging enabled
