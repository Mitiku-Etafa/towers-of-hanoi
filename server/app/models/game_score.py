from sqlalchemy import ForeignKey, Integer, Float, DateTime
from sqlalchemy.orm import Mapped, mapped_column, relationship
from datetime import datetime

from app.db.database import Base


class GameScore(Base):
    __tablename__ = "game_scores"

    id: Mapped[int] = mapped_column(primary_key=True)

    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.id")
    )

    disk_count: Mapped[int] = mapped_column(Integer)

    moves_taken: Mapped[int] = mapped_column(Integer)

    optimal_moves: Mapped[int] = mapped_column(Integer)

    duration: Mapped[int] = mapped_column(Integer)

    efficiency: Mapped[float] = mapped_column(Float)

    created_at: Mapped[datetime] = mapped_column(
        DateTime,
        default=datetime.utcnow
    )

    user = relationship(
        "User",
        back_populates="scores"
    )