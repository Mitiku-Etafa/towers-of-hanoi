class HanoiSolver:

    def __init__(self, disk_count: int):
        self.disk_count = disk_count


    def solve(
        self,
        n,
        source,
        auxiliary,
        destination,
        moves
    ):

        if n == 1:
            moves.append(
                (source, destination)
            )
            return


        self.solve(
            n-1,
            source,
            destination,
            auxiliary,
            moves
        )

        moves.append(
            (source, destination)
        )

        self.solve(
            n-1,
            auxiliary,
            source,
            destination,
            moves
        )


    def get_solution(self):

        moves = []

        self.solve(
            self.disk_count,
            0,
            1,
            2,
            moves
        )

        return moves


    def get_next_move(
        self,
        current_move_count
    ):

        solution = self.get_solution()

        if current_move_count >= len(solution):
            return None

        return solution[current_move_count]