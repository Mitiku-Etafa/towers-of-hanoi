import logging
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.v1.auth import router as auth_router
from app.api.v1.game import router as game_router
from app.api.v1.health import router as health_router
from app.api.v1.scores import router as score_router
from app.api.v1.users import router as user_router
from app.core.config import settings

logging.basicConfig(
    level=getattr(logging, settings.LOG_LEVEL.upper(), logging.INFO),
    format="%(asctime)s %(levelname)s [%(name)s] %(message)s",
)

app = FastAPI(
    title="Towers of Hanoi API",
    version="2.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router, prefix="/api/v1")
app.include_router(user_router, prefix="/api/v1")
app.include_router(game_router, prefix="/api/v1")
app.include_router(score_router, prefix="/api/v1")
app.include_router(health_router, prefix="/api/v1")


@app.get("/")
def root():
    return {
        "message": "Welcome to Towers of Hanoi API",
        "version": "2.0.0",
    }
