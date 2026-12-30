from datetime import datetime
from sqlalchemy import DateTime, ForeignKey, Integer, JSON, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.database import Base


class GameSession(Base):
    __tablename__ = "game_sessions"

    id: Mapped[int] = mapped_column(primary_key=True)

    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE")
    )

    disk_count: Mapped[int] = mapped_column(Integer)

    towers: Mapped[list] = mapped_column(JSON)

    move_count: Mapped[int] = mapped_column(default=0)

    elapsed_time: Mapped[int] = mapped_column(default=0)

    history: Mapped[list] = mapped_column(JSON, default=list)

    redo_stack: Mapped[list] = mapped_column(JSON, default=list)
    status: Mapped[str] = mapped_column(
        String(20),
        default="IN_PROGRESS"
    )

    started_at: Mapped[datetime] = mapped_column(
        DateTime,
        default=datetime.utcnow
    )

    updated_at: Mapped[datetime] = mapped_column(
        DateTime,
        default=datetime.utcnow,
        onupdate=datetime.utcnow
    )

    user = relationship(
    "User",
    back_populates="sessions",
)
