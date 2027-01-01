from datetime import datetime, timedelta
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.api.dependencies import get_current_user
from app.db.database import get_db
from app.models.game_score import GameScore
from app.models.user import User

router = APIRouter(
    prefix="/scores",
    tags=["Leaderboard"],
)


def _serialize_scores(rows) -> list[dict]:
    return [
        {
            "id": score.id,
            "user_id": score.user_id,
            "username": username,
            "disk_count": score.disk_count,
            "moves_taken": score.moves_taken,
            "optimal_moves": score.optimal_moves,
            "duration": score.duration,
            "efficiency": score.efficiency,
            "created_at": score.created_at,
        }
        for score, username in rows
    ]


def _apply_filters(query, period: str, disk_count: int | None):
    if disk_count is not None:
        query = query.filter(GameScore.disk_count == disk_count)

    now = datetime.utcnow()
    if period == "daily":
        query = query.filter(GameScore.created_at >= now - timedelta(days=1))
    elif period == "weekly":
        query = query.filter(GameScore.created_at >= now - timedelta(days=7))
    elif period == "monthly":
        query = query.filter(GameScore.created_at >= now - timedelta(days=30))

    return query


@router.get("/leaderboard")
def leaderboard(
    period: str = Query(default="all", pattern="^(all|daily|weekly|monthly)$"),
    disk_count: int | None = Query(default=None, ge=3, le=10),
    limit: int = Query(default=10, ge=1, le=50),
    db: Session = Depends(get_db),
):
    query = db.query(GameScore, User.username).join(
        User, User.id == GameScore.user_id
    )
    query = _apply_filters(query, period, disk_count)
    rows = (
        query.order_by(
            GameScore.efficiency.desc(),
            GameScore.duration.asc(),
            GameScore.created_at.asc(),
        )
        .limit(limit)
        .all()
    )
    return _serialize_scores(rows)


@router.get("/personal")
def personal_leaderboard(
    period: str = Query(default="all", pattern="^(all|daily|weekly|monthly)$"),
    disk_count: int | None = Query(default=None, ge=3, le=10),
    limit: int = Query(default=10, ge=1, le=50),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    query = (
        db.query(GameScore, User.username)
        .join(User, User.id == GameScore.user_id)
        .filter(GameScore.user_id == current_user.id)
    )
    query = _apply_filters(query, period, disk_count)
    rows = (
        query.order_by(
            GameScore.efficiency.desc(),
            GameScore.duration.asc(),
            GameScore.created_at.desc(),
        )
        .limit(limit)
        .all()
    )
    return _serialize_scores(rows)
