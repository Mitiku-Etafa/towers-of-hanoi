from copy import deepcopy

from app.game.models import GameState
from app.game.state_space import get_operators, goal_test, path_cost
from app.game.validator import MoveValidator


class GameEngine:

    def __init__(self, disk_count: int):
        self.initial_disk_count = disk_count
        self.state = GameState.new(disk_count)

    def get_state(self):
        return deepcopy(self.state)

    def new_game(self, disk_count: int):
        self.initial_disk_count = disk_count
        self.state = GameState.new(disk_count)

    def reset_game(self):
        self.state = GameState.new(self.initial_disk_count)

    def move_disk(self, source: int, destination: int):

        valid, message = MoveValidator.validate(
            self.state,
            source,
            destination,
        )

        if not valid:
            raise ValueError(message)

        disk = self.state.towers[source].pop()

        self.state.towers[destination].append(disk)

        self.state.move_count += 1

        self.state.history.append((source, destination))

        self.state.redo_stack.clear()

    def undo_move(self):

        if not self.state.history:
            return False

        source, destination = self.state.history.pop()

        disk = self.state.towers[destination].pop()

        self.state.towers[source].append(disk)

        self.state.move_count -= 1

        self.state.redo_stack.append((source, destination))

        return True

    def redo_move(self):

        if not self.state.redo_stack:
            return False

        source, destination = self.state.redo_stack.pop()

        self.move_disk(source, destination)

        return True

    def is_completed(self):
        return goal_test(self.state.towers, self.state.disk_count)

    def get_available_moves(self):
        return get_operators(self.state.towers)

    def get_statistics(self):
        optimal = (2 ** self.state.disk_count) - 1
        current_cost = path_cost(self.state.history) if self.state.history else self.state.move_count

        efficiency = (
            optimal / current_cost * 100
            if current_cost
            else 100
        )

        return {
            "moves": current_cost,
            "optimal": optimal,
            "path_cost": current_cost,
            "efficiency": round(efficiency, 2),
        }

    @classmethod
    def from_state(cls, state):
        engine = cls(state.disk_count)
        engine.state = state
        return engine