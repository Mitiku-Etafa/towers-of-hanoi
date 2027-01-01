from datetime import datetime
from fastapi import HTTPException, status
from sqlalchemy import func
from sqlalchemy.orm import Session
from sqlalchemy.orm.attributes import flag_modified

from app.game.engine import GameEngine
from app.game.models import GameState
from app.game.solver import HanoiSolver
from app.game.state_space import optimal_hint_from_state
from app.models.game_score import GameScore
from app.models.game_session import GameSession

TOWER_NAMES = ["Tower A", "Tower B", "Tower C"]


def _attach_remaining_optimal(session: GameSession) -> GameSession:
    """Attach computed remaining optimal moves onto the ORM session instance for serialization."""
    hint = optimal_hint_from_state(session.towers, session.disk_count)
    session.remaining_optimal_moves = hint["remaining_path_cost"]
    return session


def create_game(
    db: Session,
    user_id: int,
    disk_count: int,
) -> GameSession:
    engine = GameEngine(disk_count)
    state = engine.get_state()

    session = GameSession(
        user_id=user_id,
        disk_count=disk_count,
        towers=state.towers,
        move_count=state.move_count,
        elapsed_time=0,
        status="IN_PROGRESS",
    )

    db.add(session)
    db.commit()
    db.refresh(session)

    return _attach_remaining_optimal(session)


def _get_session_or_404(
    db: Session,
    session_id: int,
    user_id: int | None = None,
) -> GameSession:
    session = db.get(GameSession, session_id)
    if session is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Game session not found",
        )
    if user_id is not None and session.user_id != user_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to access this game session",
        )
    return session


def get_game_session(
    db: Session,
    session_id: int,
    user_id: int | None = None,
) -> GameSession:
    """Fetch a saved game session and attach live remaining optimal moves."""
    session = _get_session_or_404(db, session_id, user_id=user_id)
    return _attach_remaining_optimal(session)


def list_user_sessions(
    db: Session,
    user_id: int,
    status_filter: str | None = "IN_PROGRESS",
    limit: int = 10,
) -> list[GameSession]:
    """List saved game sessions for a user ordered by most recently updated."""
    query = db.query(GameSession).filter(GameSession.user_id == user_id)
    if status_filter:
        query = query.filter(GameSession.status == status_filter)
    sessions = query.order_by(GameSession.updated_at.desc()).limit(limit).all()
    return [_attach_remaining_optimal(s) for s in sessions]


def save_game_progress(
    db: Session,
    session_id: int,
    elapsed_time: int,
    user_id: int | None = None,
) -> GameSession:
    """Persist updated elapsed_time for an active game session."""
    session = _get_session_or_404(db, session_id, user_id=user_id)
    session.elapsed_time = max(session.elapsed_time or 0, elapsed_time)
    db.commit()
    db.refresh(session)
    return _attach_remaining_optimal(session)


def delete_game_session(
    db: Session,
    session_id: int,
    user_id: int | None = None,
) -> dict:
    """Delete a saved game session."""
    session = _get_session_or_404(db, session_id, user_id=user_id)
    db.delete(session)
    db.commit()
    return {"deleted": True, "id": session_id}


def _apply_engine_action(
    db: Session,
    session_id: int,
    action,
    elapsed_time: int | None = None,
    user_id: int | None = None,
) -> GameSession:
    """Load a GameSession into GameEngine, apply an action, and persist state."""
    session = _get_session_or_404(db, session_id, user_id=user_id)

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

    if elapsed_time is not None:
        session.elapsed_time = max(session.elapsed_time or 0, elapsed_time)

    flag_modified(session, "towers")
    flag_modified(session, "history")
    flag_modified(session, "redo_stack")

    if engine.is_completed() and session.status != "COMPLETED":
        session.status = "COMPLETED"
        if (session.elapsed_time or 0) <= 0 and session.started_at is not None:
            session.elapsed_time = max(
                1,
                int((datetime.utcnow() - session.started_at).total_seconds()),
            )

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
            duration=session.elapsed_time or 0,
            efficiency=efficiency,
        )
        db.add(score)

    db.commit()
    db.refresh(session)
    return _attach_remaining_optimal(session)


def move_disk(
    db: Session,
    session_id: int,
    source: int,
    destination: int,
    elapsed_time: int | None = None,
    user_id: int | None = None,
) -> GameSession:
    """Move a disk between towers in an active game session."""
    return _apply_engine_action(
        db,
        session_id,
        lambda engine: engine.move_disk(source, destination),
        elapsed_time=elapsed_time,
        user_id=user_id,
    )


def undo_move(
    db: Session,
    session_id: int,
    user_id: int | None = None,
) -> GameSession:
    """Undo the last move in a game session."""
    return _apply_engine_action(
        db,
        session_id,
        lambda engine: engine.undo_move(),
        user_id=user_id,
    )


def redo_move(
    db: Session,
    session_id: int,
    user_id: int | None = None,
) -> GameSession:
    """Redo the last undone move in a game session."""
    return _apply_engine_action(
        db,
        session_id,
        lambda engine: engine.redo_move(),
        user_id=user_id,
    )


def jump_to_move(
    db: Session,
    session_id: int,
    move_index: int,
    user_id: int | None = None,
) -> GameSession:
    """Jump a session to any recorded move index (0..len(full_moves)) while preserving redo stack."""
    session = _get_session_or_404(db, session_id, user_id=user_id)

    full_moves = list(session.history or []) + list(reversed(session.redo_stack or []))
    if move_index < 0 or move_index > len(full_moves):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Move index must be between 0 and {len(full_moves)}",
        )

    engine = GameEngine(session.disk_count)
    for src, dst in full_moves[:move_index]:
        engine.move_disk(src, dst)

    new_state = engine.get_state()
    new_state.redo_stack = list(reversed(full_moves[move_index:]))

    session.towers = new_state.towers
    session.move_count = new_state.move_count
    session.history = new_state.history
    session.redo_stack = new_state.redo_stack
    session.status = "COMPLETED" if engine.is_completed() else "IN_PROGRESS"

    flag_modified(session, "towers")
    flag_modified(session, "history")
    flag_modified(session, "redo_stack")

    db.commit()
    db.refresh(session)
    return _attach_remaining_optimal(session)


def get_hint(
    db: Session,
    session_id: int,
    user_id: int | None = None,
):
    session = _get_session_or_404(db, session_id, user_id=user_id)
    solver = HanoiSolver(session.disk_count)
    hint_data = solver.get_next_move_from_state(session.towers)

    next_move = hint_data.get("next_move")
    if next_move:
        src, dst = next_move
        peg = session.towers[src]
        disk = peg[-1] if peg else None
        src_label = TOWER_NAMES[src]
        dst_label = TOWER_NAMES[dst]
        explanation = (
            f"Move Disk {disk} from {src_label} to {dst_label}."
            if disk is not None
            else f"Move top disk from {src_label} to {dst_label}."
        )
        return {
            **hint_data,
            "disk": disk,
            "source_label": src_label,
            "destination_label": dst_label,
            "explanation": explanation,
        }

    return {
        **hint_data,
        "disk": None,
        "source_label": None,
        "destination_label": None,
        "explanation": "Puzzle is already solved!",
    }


def get_solve_moves(
    db: Session,
    session_id: int,
    user_id: int | None = None,
) -> dict:
    """Return the full optimal remaining move sequence from the session's current state."""
    session = _get_session_or_404(db, session_id, user_id=user_id)
    solver = HanoiSolver(session.disk_count)
    return solver.get_solution_from_state(session.towers)


def get_state_space_info(disk_count: int) -> dict:
    """Return constructed state-space metadata and path cost metrics."""
    solver = HanoiSolver(disk_count)
    return solver.get_state_space_summary()


def get_user_stats(db: Session, user_id: int) -> dict:
    """Aggregate game session and score statistics for a user."""
    games_played = (
        db.query(func.count(GameSession.id))
        .filter(GameSession.user_id == user_id)
        .scalar()
        or 0
    )
    games_won = (
        db.query(func.count(GameSession.id))
        .filter(GameSession.user_id == user_id, GameSession.status == "COMPLETED")
        .scalar()
        or 0
    )
    total_moves = (
        db.query(func.coalesce(func.sum(GameSession.move_count), 0))
        .filter(GameSession.user_id == user_id)
        .scalar()
        or 0
    )
    total_time = (
        db.query(func.coalesce(func.sum(GameSession.elapsed_time), 0))
        .filter(GameSession.user_id == user_id)
        .scalar()
        or 0
    )

    score_agg = (
        db.query(
            func.min(GameScore.duration),
            func.max(GameScore.efficiency),
            func.avg(GameScore.efficiency),
        )
        .filter(GameScore.user_id == user_id)
        .one()
    )

    best_time, best_score, average_efficiency = score_agg

    return {
        "games_played": int(games_played),
        "games_won": int(games_won),
        "best_time": int(best_time) if best_time is not None else None,
        "best_score": round(float(best_score), 1) if best_score is not None else None,
        "average_efficiency": (
            round(float(average_efficiency), 1)
            if average_efficiency is not None
            else None
        ),
        "total_moves": int(total_moves),
        "total_time": int(total_time),
    }
