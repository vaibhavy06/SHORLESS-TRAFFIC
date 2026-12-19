from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.v1.router import api_router
from app.core.config import settings
from app.core.rate_limit import RateLimitMiddleware
from app.db.base import Base
from app.db.seed import seed_database
from app.db.session import SessionLocal, engine
from app.models import entities  # noqa: F401 — ensure all models are registered


@asynccontextmanager
async def lifespan(_app: FastAPI):
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_database(db)
    finally:
        db.close()
    yield


app = FastAPI(
    title="SHORLESS API",
    description=(
        "AI-Powered Urban Noise Intelligence & Civic Accountability Platform. "
        "Note: SHORLESS is an independent civic platform, not a government or police portal."
    ),
    version="1.0.0",
    lifespan=lifespan,
    docs_url="/docs",
    redoc_url="/redoc",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.add_middleware(
    RateLimitMiddleware,
    max_requests=settings.RATE_LIMIT_REQUESTS_PER_MINUTE,
    window_seconds=60,
)


@app.get("/", tags=["Health"])
def root():
    return {
        "service": "SHORLESS API",
        "version": "1.0.0",
        "status": "ok",
        "docs": "/docs",
        "health": f"{settings.API_V1_PREFIX}/health",
        "web_frontend": "http://localhost:3000",
    }


@app.get("/health", tags=["Health"])
@app.get(f"{settings.API_V1_PREFIX}/health", tags=["Health"])
def health_check():
    return {
        "status": "ok",
        "service": "shorless-api",
        "version": "1.0.0",
        "environment": settings.APP_ENV,
        "city": settings.DEFAULT_CITY,
    }


app.include_router(api_router, prefix=settings.API_V1_PREFIX)
