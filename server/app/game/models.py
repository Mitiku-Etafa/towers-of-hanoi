from copy import deepcopy
from dataclasses import dataclass, field


@dataclass
class GameState:
    disk_count: int
    towers: list[list[int]]
    move_count: int = 0

    # Stores (source, destination)
    history: list[tuple[int, int]] = field(default_factory=list)

    # Stores undone moves
    redo_stack: list[tuple[int, int]] = field(default_factory=list)

    @classmethod
    def new(cls, disk_count: int):
        return cls(
            disk_count=disk_count,
            towers=[
                list(range(disk_count, 0, -1)),
                [],
                [],
            ],
        )

    @classmethod
    def from_database(
        cls,
        disk_count,
        towers,
        move_count,
        history=None,
        redo_stack=None,
    ):
        return cls(
            disk_count=disk_count,
            towers=deepcopy(towers),
            move_count=move_count,
            history=deepcopy(history) if history else [],
            redo_stack=deepcopy(redo_stack) if redo_stack else [],
        )