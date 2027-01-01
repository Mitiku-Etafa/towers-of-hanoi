from collections import deque
from copy import deepcopy

from app.game.models import GameState
from app.game.validator import MoveValidator

TowerState = list[list[int]]
StateKey = tuple[tuple[int, ...], tuple[int, ...], tuple[int, ...]]
Operator = tuple[int, int]


def state_key(towers: TowerState) -> StateKey:
    """Return a hashable canonical representation of a tower state."""
    return tuple(tuple(peg) for peg in towers)


def initial_state(disk_count: int) -> TowerState:
    """Return the initial Towers of Hanoi state with all disks on peg 0."""
    return [list(range(disk_count, 0, -1)), [], []]


def goal_state(disk_count: int) -> TowerState:
    """Return the goal Towers of Hanoi state with all disks on peg 2."""
    return [[], [], list(range(disk_count, 0, -1))]


def goal_test(towers: TowerState, disk_count: int) -> bool:
    """Return True if all disks are validly stacked on the destination peg (index 2)."""
    return towers[2] == list(range(disk_count, 0, -1)) and not towers[0] and not towers[1]


def step_cost(
    state: TowerState,
    action: Operator,
    next_state: TowerState,
) -> int:
    """Return the uniform step cost (1) for applying a single legal move operator."""
    return 1


def path_cost(moves: list[Operator]) -> int:
    """Determine total path cost as the sum of step costs along a move sequence."""
    return len(moves)


def get_operators(towers: TowerState) -> list[Operator]:
    """Identify all valid Move(source, destination) operators from the given state."""
    disk_count = sum(len(peg) for peg in towers)
    state = GameState(disk_count=disk_count, towers=towers)
    operators: list[Operator] = []

    for source in range(3):
        for destination in range(3):
            if source == destination:
                continue
            valid, _ = MoveValidator.validate(state, source, destination)
            if valid:
                operators.append((source, destination))

    return operators


def apply_operator(
    towers: TowerState,
    source: int,
    destination: int,
) -> TowerState:
    """Apply a validated Move(source, destination) operator and return the next state."""
    disk_count = sum(len(peg) for peg in towers)
    state = GameState(disk_count=disk_count, towers=towers)
    valid, message = MoveValidator.validate(state, source, destination)
    if not valid:
        raise ValueError(message)

    next_towers = deepcopy(towers)
    disk = next_towers[source].pop()
    next_towers[destination].append(disk)
    return next_towers


def construct_state_space(disk_count: int) -> dict:
    """Construct the complete reachable state space graph via breadth-first traversal."""
    start = initial_state(disk_count)
    start_k = state_key(start)

    visited: dict[StateKey, TowerState] = {start_k: start}
    transitions: dict[StateKey, list[dict]] = {}
    queue: deque[TowerState] = deque([start])
    edge_count = 0

    while queue:
        current = queue.popleft()
        curr_k = state_key(current)
        curr_edges: list[dict] = []

        for source, destination in get_operators(current):
            nxt = apply_operator(current, source, destination)
            nxt_k = state_key(nxt)
            curr_edges.append(
                {
                    "action": (source, destination),
                    "next_state": nxt,
                    "cost": step_cost(current, (source, destination), nxt),
                }
            )
            edge_count += 1

            if nxt_k not in visited:
                visited[nxt_k] = nxt
                queue.append(nxt)

        transitions[curr_k] = curr_edges

    return {
        "disk_count": disk_count,
        "initial_state": start,
        "goal_state": goal_state(disk_count),
        "state_count": len(visited),
        "edge_count": edge_count,
        "optimal_path_cost": (2 ** disk_count) - 1,
        "states": visited,
        "transitions": transitions,
    }


def shortest_path_bfs(
    start_towers: TowerState,
    disk_count: int,
) -> dict:
    """Find a minimum-cost move sequence from any valid state to the goal via BFS."""
    if goal_test(start_towers, disk_count):
        return {
            "moves": [],
            "path_cost": 0,
            "states_explored": 1,
        }

    start_k = state_key(start_towers)
    visited: set[StateKey] = {start_k}
    queue: deque[tuple[TowerState, list[Operator]]] = deque([(deepcopy(start_towers), [])])

    while queue:
        current, path = queue.popleft()

        for source, destination in get_operators(current):
            nxt = apply_operator(current, source, destination)
            nxt_k = state_key(nxt)
            if nxt_k in visited:
                continue

            next_path = path + [(source, destination)]
            if goal_test(nxt, disk_count):
                return {
                    "moves": next_path,
                    "path_cost": path_cost(next_path),
                    "states_explored": len(visited) + 1,
                }

            visited.add(nxt_k)
            queue.append((nxt, next_path))

    raise ValueError("Goal state is unreachable from the given tower configuration.")


def optimal_hint_from_state(
    towers: TowerState,
    disk_count: int,
    target: int = 2,
) -> dict:
    """Compute exact next optimal move and remaining path cost in O(n) from any valid state."""
    pos: dict[int, int] = {}
    for peg_idx, peg in enumerate(towers):
        for disk in peg:
            pos[disk] = peg_idx

    cost = 0
    current_target = target
    next_move: Operator | None = None

    for k in range(disk_count, 0, -1):
        src = pos.get(k)
        if src is None:
            raise ValueError(f"Missing disk {k} in tower state.")
        if src != current_target:
            cost += 1 << (k - 1)
            next_move = (src, current_target)
            current_target = 3 - src - current_target

    return {
        "next_move": list(next_move) if next_move is not None else None,
        "remaining_path_cost": cost,
        "optimal_total_cost": (2 ** disk_count) - 1,
    }


def optimal_solution_from_state(
    towers: TowerState,
    disk_count: int,
    target: int = 2,
) -> list[Operator]:
    """Compute the full remaining optimal move sequence from any valid tower state."""
    pos: dict[int, int] = {}
    for peg_idx, peg in enumerate(towers):
        for disk in peg:
            pos[disk] = peg_idx

    moves: list[Operator] = []

    def _move_stack(k: int, dest: int) -> None:
        if k <= 0:
            return
        src = pos[k]
        if src == dest:
            _move_stack(k - 1, dest)
            return

        aux = 3 - src - dest
        _move_stack(k - 1, aux)
        moves.append((src, dest))
        pos[k] = dest
        _move_stack(k - 1, dest)

    _move_stack(disk_count, target)
    return moves
