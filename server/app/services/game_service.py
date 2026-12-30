from sqlalchemy.orm import Session

from app.game.engine import GameEngine
from app.models.game_session import GameSession
from app.game.models import GameState
from app.game.solver import HanoiSolver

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


def _apply_engine_action(
    db: Session,
    session_id: int,
    action,
) -> GameSession:
    """Load a GameSession into GameEngine, apply an action, and persist state."""
    session = db.get(GameSession, session_id)
    if session is None:
        raise ValueError("Game session not found")

    state = GameState.from_database(
        disk_count=session.disk_count,
        towers=session.towers,
        move_count=session.move_count,
        history=session.history,
        redo_stack=session.redo_stack,
    )
    engine = GameEngine.from_state(state)
    action(engine)

    new_state = engine.get_state()
    session.towers = new_state.towers
    session.move_count = new_state.move_count
    session.history = new_state.history
    session.redo_stack = new_state.redo_stack

    if engine.is_completed():
        session.status = "COMPLETED"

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


def _apply_engine_action(
    db: Session,
    session_id: int,
    action,
) -> GameSession:
    session = db.get(GameSession, session_id)

    if session is None:
        raise ValueError("Game session not found")

    state = GameState.from_database(
        disk_count=session.disk_count,
        towers=session.towers,
        move_count=session.move_count,
        history=session.history,
        redo_stack=session.redo_stack,
    )

    engine = GameEngine.from_state(state)

    # Apply the requested action
    action(engine)

    new_state = engine.get_state()

    session.towers = new_state.towers
    session.move_count = new_state.move_count
    session.history = new_state.history
    session.redo_stack = new_state.redo_stack

    if engine.is_completed():

        session.status = "COMPLETED"

        score = GameScore(
            user_id=session.user_id,
            disk_count=session.disk_count,
            moves_taken=session.move_count,
            optimal_moves=(2 ** session.disk_count) - 1,
            duration=session.elapsed_time,
            efficiency=(
                ((2 ** session.disk_count) - 1)
                /
                session.move_count
            ) * 100
        )

        db.add(score)

    db.commit()
    db.refresh(session)

    return session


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
    session_id: int
):

    session = db.get(
        GameSession,
        session_id
    )


    if not session:
        raise ValueError(
            "Game not found"
        )


    solver = HanoiSolver(
        session.disk_count
    )


    return {
        "next_move": solver.get_next_move(
            session.move_count
        )
    }