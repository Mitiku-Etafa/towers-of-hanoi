from fastapi import HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy.orm.attributes import flag_modified

from app.game.engine import GameEngine
from app.game.models import GameState
from app.game.solver import HanoiSolver
from app.models.game_score import GameScore
from app.models.game_session import GameSession


def create_game(
    db: Session,
    user_id: int,
    disk_count: int,
):
    engine = GameEngine(disk_count)

    state = engine.get_state()

    session = GameSession(
        user_id=user_id,
        disk_count=disk_count,
        towers=state.towers,
        move_count=state.move_count,
        status="IN_PROGRESS",
    )

    db.add(session)
    db.commit()
    db.refresh(session)

    return session


def _get_session_or_404(db: Session, session_id: int) -> GameSession:
    session = db.get(GameSession, session_id)
    if session is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Game session not found",
        )
    return session


def _apply_engine_action(
    db: Session,
    session_id: int,
    action,
) -> GameSession:
    """Load a GameSession into GameEngine, apply an action, and persist state."""
    session = _get_session_or_404(db, session_id)

    state = GameState.from_database(
        disk_count=session.disk_count,
        towers=session.towers,
        move_count=session.move_count,
        history=session.history,
        redo_stack=session.redo_stack,
    )
    engine = GameEngine.from_state(state)

    try:
        action(engine)
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        ) from exc

    new_state = engine.get_state()
    session.towers = new_state.towers
    session.move_count = new_state.move_count
    session.history = new_state.history
    session.redo_stack = new_state.redo_stack
    flag_modified(session, "towers")
    flag_modified(session, "history")
    flag_modified(session, "redo_stack")

    if engine.is_completed() and session.status != "COMPLETED":
        session.status = "COMPLETED"
        optimal_moves = (2 ** session.disk_count) - 1
        efficiency = (
            (optimal_moves / session.move_count) * 100
            if session.move_count > 0
            else 100.0
        )
        score = GameScore(
            user_id=session.user_id,
            disk_count=session.disk_count,
            moves_taken=session.move_count,
            optimal_moves=optimal_moves,
            duration=session.elapsed_time,
            efficiency=efficiency,
        )
        db.add(score)

    db.commit()
    db.refresh(session)
    return session


def move_disk(
    db: Session,
    session_id: int,
    source: int,
    destination: int,
) -> GameSession:
    """Move a disk between towers in an active game session."""
    return _apply_engine_action(
        db,
        session_id,
        lambda engine: engine.move_disk(source, destination),
    )


def undo_move(
    db: Session,
    session_id: int,
) -> GameSession:
    """Undo the last move in a game session."""
    return _apply_engine_action(db, session_id, lambda engine: engine.undo_move())


def redo_move(
    db: Session,
    session_id: int,
) -> GameSession:
    """Redo the last undone move in a game session."""
    return _apply_engine_action(db, session_id, lambda engine: engine.redo_move())


def get_hint(
    db: Session,
    session_id: int,
):
    session = _get_session_or_404(db, session_id)
    solver = HanoiSolver(session.disk_count)
    return solver.get_next_move_from_state(session.towers)


def get_state_space_info(disk_count: int) -> dict:
    """Return constructed state-space metadata and path cost metrics."""
    solver = HanoiSolver(disk_count)
    return solver.get_state_space_summary()