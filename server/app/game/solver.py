from app.game.state_space import (
    TowerState,
    construct_state_space,
    optimal_hint_from_state,
    optimal_solution_from_state,
    path_cost,
    shortest_path_bfs,
)


class HanoiSolver:
    """Solves Towers of Hanoi via recursive decomposition or BFS state-space search."""

    def __init__(self, disk_count: int):
        self.disk_count = disk_count

    def solve(
        self,
        n,
        source,
        auxiliary,
        destination,
        moves,
    ):
        if n == 1:
            moves.append((source, destination))
            return

        self.solve(n - 1, source, destination, auxiliary, moves)
        moves.append((source, destination))
        self.solve(n - 1, auxiliary, source, destination, moves)

    def get_solution(self):
        moves = []
        self.solve(self.disk_count, 0, 1, 2, moves)
        return moves

    def get_next_move(self, current_move_count):
        solution = self.get_solution()
        if current_move_count >= len(solution):
            return None
        return solution[current_move_count]

    def get_next_move_from_state(self, towers: TowerState) -> dict:
        """Compute the optimal next move and remaining path cost from any state."""
        if self.disk_count <= 5:
            result = shortest_path_bfs(towers, self.disk_count)
            moves = result["moves"]
            return {
                "next_move": list(moves[0]) if moves else None,
                "remaining_path_cost": result["path_cost"],
                "states_explored": result["states_explored"],
                "optimal_total_cost": (2 ** self.disk_count) - 1,
            }

        hint = optimal_hint_from_state(towers, self.disk_count)
        return {
            **hint,
            "states_explored": None,
        }

    def get_solution_from_state(self, towers: TowerState) -> dict:
        """Compute the complete optimal remaining move list from any valid state."""
        moves = optimal_solution_from_state(towers, self.disk_count)
        return {
            "moves": [list(m) for m in moves],
            "remaining_path_cost": path_cost(moves),
            "optimal_total_cost": (2 ** self.disk_count) - 1,
        }

    def get_state_space_summary(self) -> dict:
        """Construct the state space and return summary metrics plus sample transitions."""
        space = construct_state_space(self.disk_count)
        return {
            "disk_count": space["disk_count"],
            "initial_state": space["initial_state"],
            "goal_state": space["goal_state"],
            "state_count": space["state_count"],
            "edge_count": space["edge_count"],
            "optimal_path_cost": space["optimal_path_cost"],
            "sample_transitions": [
                {
                    "state": list(list(peg) for peg in k),
                    "operators": [
                        {
                            "action": list(edge["action"]),
                            "next_state": edge["next_state"],
                            "cost": edge["cost"],
                        }
                        for edge in edges
                    ],
                }
                for k, edges in list(space["transitions"].items())[:5]
            ],
        }

    @staticmethod
    def calculate_path_cost(moves) -> int:
        return path_cost(moves)
