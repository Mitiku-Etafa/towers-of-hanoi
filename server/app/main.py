from fastapi import FastAPI
from app.api.v1.users import router as user_router
from app.api.v1.auth import router as auth_router
from app.api.v1.game import router as game_router
from app.api.v1.scores import router as score_router

app = FastAPI(
    title="Towers of Hanoi API",
    version="1.0.0",
)

app.include_router(
    auth_router,
    prefix="/api/v1",
)
app.include_router(
    user_router,
    prefix="/api/v1",
)


@app.get("/")
def root():
    return {
        "message": "Welcome to Towers of Hanoi API"
    }

app.include_router(
    game_router,
    prefix="/api/v1",
)
app.include_router(
    score_router,
    prefix="/api/v1"
)