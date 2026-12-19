from fastapi import APIRouter

from app.api.v1 import admin, ai, auth, community, complaints, map as map_router, noise, notifications

api_router = APIRouter()
api_router.include_router(auth.router)
api_router.include_router(noise.router)
api_router.include_router(complaints.router)
api_router.include_router(map_router.router)
api_router.include_router(ai.router)
api_router.include_router(community.router)
api_router.include_router(notifications.router)
api_router.include_router(admin.router)
