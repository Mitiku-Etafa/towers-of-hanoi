from fastapi import APIRouter, Depends, Path
from sqlalchemy.orm import Session

from app.api.dependencies import get_current_user
from app.db.database import get_db
from app.models.user import User
from app.schemas.game import (
    GameResponse,
    MoveRequest,
    StartGameRequest,
)
from app.services.game_service import (
    create_game,
    get_hint,
    get_state_space_info,
    move_disk,
    redo_move,
    undo_move,
)

router = APIRouter(
    prefix="/game",
    tags=["Game"],
)


@router.post(
    "/start",
    response_model=GameResponse,
)
def start_game(
    request: StartGameRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return create_game(
        db=db,
        user_id=current_user.id,
        disk_count=request.disk_count,
    )


@router.post(
    "/{session_id}/move",
    response_model=GameResponse,
)
def move(
    session_id: int,
    request: MoveRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return move_disk(
        db=db,
        session_id=session_id,
        source=request.source,
        destination=request.destination,
    )


@router.post(
    "/{session_id}/undo",
    response_model=GameResponse,
)
def undo(
    session_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return undo_move(db, session_id)


@router.post(
    "/{session_id}/redo",
    response_model=GameResponse,
)
def redo(
    session_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return redo_move(db, session_id)


@router.get("/{session_id}/hint")
def hint(
    session_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return get_hint(db, session_id)


@router.get("/state-space/{disk_count}")
def state_space(
    disk_count: int = Path(ge=3, le=6),
):
    return get_state_space_info(disk_count)