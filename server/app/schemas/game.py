from datetime import datetime
from pydantic import BaseModel, Field


class StartGameRequest(BaseModel):
    disk_count: int = Field(ge=3, le=10)


class GameResponse(BaseModel):
    id: int
    disk_count: int
    towers: list[list[int]]
    move_count: int
    elapsed_time: int = 0
    remaining_optimal_moves: int = 0
    history: list[list[int]] = []
    redo_stack: list[list[int]] = []
    status: str

    model_config = {
        "from_attributes": True
    }


class SavedSessionSummary(BaseModel):
    id: int
    disk_count: int
    move_count: int
    elapsed_time: int = 0
    remaining_optimal_moves: int = 0
    status: str
    updated_at: datetime

    model_config = {
        "from_attributes": True
    }


class MoveRequest(BaseModel):
    source: int = Field(ge=0, le=2)
    destination: int = Field(ge=0, le=2)
    elapsed_time: int | None = Field(default=None, ge=0)


class SaveProgressRequest(BaseModel):
    elapsed_time: int = Field(ge=0)


class UserStatsResponse(BaseModel):
    games_played: int
    games_won: int
    best_time: int | None
    best_score: float | None
    average_efficiency: float | None
    total_moves: int
    total_time: int
