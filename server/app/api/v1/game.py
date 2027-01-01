from fastapi import APIRouter, Depends, Path, Query
from sqlalchemy.orm import Session

from app.api.dependencies import get_current_user
from app.db.database import get_db
from app.models.user import User
from app.schemas.game import (
    GameResponse,
    MoveRequest,
    SaveProgressRequest,
    SavedSessionSummary,
    StartGameRequest,
    UserStatsResponse,
)
from app.services.game_service import (
    create_game,
    delete_game_session,
    get_game_session,
    get_hint,
    get_solve_moves,
    get_state_space_info,
    get_user_stats,
    jump_to_move,
    list_user_sessions,
    move_disk,
    redo_move,
    save_game_progress,
    undo_move,
)

router = APIRouter(
    prefix="/game",
    tags=["Game"],
)


@router.get("/stats", response_model=UserStatsResponse)
def stats(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return get_user_stats(db, current_user.id)


@router.get("/sessions", response_model=list[SavedSessionSummary])
def list_sessions(
    status: str | None = Query(default="IN_PROGRESS"),
    limit: int = Query(default=10, ge=1, le=50),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    status_filter = None if status in (None, "", "ALL") else status
    return list_user_sessions(
        db,
        user_id=current_user.id,
        status_filter=status_filter,
        limit=limit,
    )


@router.get("/state-space/{disk_count}")
def state_space(
    disk_count: int = Path(ge=3, le=6),
):
    return get_state_space_info(disk_count)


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


@router.get(
    "/{session_id}",
    response_model=GameResponse,
)
def get_session(
    session_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return get_game_session(db, session_id, user_id=current_user.id)


@router.patch(
    "/{session_id}/save",
    response_model=GameResponse,
)
def save_progress(
    session_id: int,
    request: SaveProgressRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return save_game_progress(
        db,
        session_id=session_id,
        elapsed_time=request.elapsed_time,
        user_id=current_user.id,
    )


@router.delete("/{session_id}")
def delete_session(
    session_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return delete_game_session(db, session_id, user_id=current_user.id)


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
        elapsed_time=request.elapsed_time,
        user_id=current_user.id,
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
    return undo_move(db, session_id, user_id=current_user.id)


@router.post(
    "/{session_id}/redo",
    response_model=GameResponse,
)
def redo(
    session_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return redo_move(db, session_id, user_id=current_user.id)


@router.post(
    "/{session_id}/jump/{move_index}",
    response_model=GameResponse,
)
def jump(
    session_id: int,
    move_index: int = Path(ge=0),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return jump_to_move(
        db,
        session_id=session_id,
        move_index=move_index,
        user_id=current_user.id,
    )


@router.get("/{session_id}/hint")
def hint(
    session_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return get_hint(db, session_id, user_id=current_user.id)


@router.get("/{session_id}/solve")
def solve(
    session_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return get_solve_moves(db, session_id, user_id=current_user.id)
