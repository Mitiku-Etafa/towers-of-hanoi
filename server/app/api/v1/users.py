from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.api.dependencies import get_current_user
from app.core.security import hash_password
from app.db.database import get_db
from app.models.game_score import GameScore
from app.models.game_session import GameSession
from app.models.user import User
from app.schemas.user import UserResponse, UserUpdate

router = APIRouter(
    prefix="/users",
    tags=["Users"],
)


@router.get("/me", response_model=UserResponse)
def get_me(
    current_user: User = Depends(get_current_user),
):
    return current_user


@router.patch("/me", response_model=UserResponse)
def update_me(
    payload: UserUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if payload.username is not None:
        trimmed = payload.username.strip()
        existing = (
            db.query(User)
            .filter(User.username == trimmed, User.id != current_user.id)
            .first()
        )
        if existing:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Username is already taken",
            )
        current_user.username = trimmed

    if payload.password is not None:
        current_user.password = hash_password(payload.password)

    db.commit()
    db.refresh(current_user)
    return current_user


@router.get("/me/achievements")
def get_achievements(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    sessions = (
        db.query(GameSession)
        .filter(GameSession.user_id == current_user.id)
        .all()
    )
    scores = (
        db.query(GameScore)
        .filter(GameScore.user_id == current_user.id)
        .all()
    )

    games_played = len(sessions)
    games_won = len(scores)
    has_perfect = any(s.efficiency >= 99.9 for s in scores)
    has_under_min = any(0 < s.duration <= 60 for s in scores)
    has_expert = any(s.disk_count >= 6 for s in scores)
    has_grandmaster = any(s.disk_count >= 10 for s in scores)

    return [
        {
            "id": "first_win",
            "title": "First Win",
            "description": "Complete your first Towers of Hanoi puzzle.",
            "icon": "🏆",
            "unlocked": games_won >= 1,
        },
        {
            "id": "perfect_game",
            "title": "Perfect Game",
            "description": "Finish a puzzle with 100% optimal move efficiency.",
            "icon": "💎",
            "unlocked": has_perfect,
        },
        {
            "id": "under_1_min",
            "title": "Speed Runner",
            "description": "Solve a puzzle in 60 seconds or less.",
            "icon": "⚡",
            "unlocked": has_under_min,
        },
        {
            "id": "expert_solver",
            "title": "Expert Challenger",
            "description": "Complete an Expert or Custom puzzle with 6+ disks.",
            "icon": "🧠",
            "unlocked": has_expert,
        },
        {
            "id": "ten_games",
            "title": "Dedicated Player",
            "description": "Start 10 or more game sessions.",
            "icon": "🔥",
            "unlocked": games_played >= 10,
        },
        {
            "id": "grandmaster_10",
            "title": "Grandmaster",
            "description": "Conquer a 10-disk puzzle (1,023+ moves).",
            "icon": "👑",
            "unlocked": has_grandmaster,
        },
    ]
