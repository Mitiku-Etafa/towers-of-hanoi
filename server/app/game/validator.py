from app.game.models import GameState


class MoveValidator:

    @staticmethod
    def validate(
        state: GameState,
        source: int,
        destination: int,
    ) -> tuple[bool, str]:

        if source not in (0, 1, 2):
            return False, "Invalid source tower."

        if destination not in (0, 1, 2):
            return False, "Invalid destination tower."

        if source == destination:
            return False, "Source and destination cannot be the same."

        if not state.towers[source]:
            return False, "Source tower is empty."

        if (
            state.towers[destination]
            and state.towers[source][-1] > state.towers[destination][-1]
        ):
            return False, "Cannot place a larger disk on a smaller disk."

        return True, ""