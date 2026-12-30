from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.models.game_score import GameScore


router = APIRouter(
    prefix="/scores",
    tags=["Leaderboard"]
)


@router.get("/leaderboard")
def leaderboard(
    db: Session = Depends(get_db)
):

    scores = (
        db.query(GameScore)
        .order_by(
            GameScore.efficiency.desc()
        )
        .limit(10)
        .all()
    )

    return scores