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