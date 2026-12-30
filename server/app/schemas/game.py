from pydantic import BaseModel, Field

class StartGameRequest(BaseModel):
    disk_count: int = Field(ge=3, le=8)


class GameResponse(BaseModel):
    id: int
    disk_count: int
    towers: list[list[int]]
    move_count: int
    status: str

    model_config = {
        "from_attributes": True
    }

class MoveRequest(BaseModel):
    source: int = Field(ge=0, le=2)
    destination: int = Field(ge=0, le=2)
  