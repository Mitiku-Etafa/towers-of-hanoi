# Towers of Hanoi — AI Problem Formulation

This document formally specifies the **Towers of Hanoi** problem according to the two AI problem-formulation requirements:

1. **Identify the set of states and operators; based on which construct the state space of the problem.**
2. **Write goal test function and also determine path cost.**

---

## 1. States, Operators, and State Space

### Set of States ($S$)
For $n$ disks ($1, 2, \dots, n$, where $1$ is the smallest disk and $n$ is the largest) and 3 pegs ($\text{Tower A} = 0$, $\text{Tower B} = 1$, $\text{Tower C} = 2$):

- **State Representation:** $s = (T_0, T_1, T_2)$ where each $T_i$ is an ordered stack (bottom-to-top) of disk sizes on peg $i$, strictly decreasing toward the top:
  $$T_i = [d_1, d_2, \dots, d_k], \quad d_1 > d_2 > \dots > d_k$$
  Every disk $1 \dots n$ appears on exactly one peg.
- **Total Number of Valid States:** Each of the $n$ disks can be assigned to any of the $3$ pegs independently (because the relative vertical order on each peg is uniquely determined by disk size), giving:
  $$|S| = 3^n$$
- **Initial State ($s_0$):**
  $$s_0 = ([n, n-1, \dots, 1],\; [],\; [])$$
- **Implementation:** `GameState` in `server/app/game/models.py` and `initial_state()` / `state_key()` in `server/app/game/state_space.py`.

---

### Operators ($A$)
There are 6 possible directed move operators $\text{Move}(i \to j)$ for $i, j \in \{0, 1, 2\}$ and $i \neq j$:

- **Preconditions for $\text{Move}(i \to j)$:**
  1. $i, j \in \{0, 1, 2\}$ and $i \neq j$.
  2. Source peg $T_i$ is non-empty ($|T_i| > 0$).
  3. Either destination peg $T_j$ is empty ($|T_j| = 0$), or the top disk of $T_i$ is smaller than the top disk of $T_j$ ($\text{top}(T_i) < \text{top}(T_j)$).
- **Effect (Transition Model $\text{Result}(s, \text{Move}(i \to j))$):**
  Pop the top disk $d = \text{top}(T_i)$ from $T_i$ and push $d$ onto $T_j$.
- **Implementation:** `MoveValidator.validate()` in `server/app/game/validator.py`, and `get_operators()` / `apply_operator()` in `server/app/game/state_space.py` (reused by `GameEngine.get_available_moves()`).

---

### State Space Construction ($G = (V, E)$)
Starting from $s_0$, `construct_state_space(disk_count)` performs a breadth-first traversal applying all legal operators from every discovered state:

- **Vertices ($V$):** All $3^n$ valid reachable states.
- **Directed Edges ($E$):** Every legal transition $(s, \text{Move}(i \to j), s')$.
  - The 3 corner states (all disks on a single peg) each have **2** legal outgoing moves.
  - All remaining $3^n - 3$ states each have **3** legal outgoing moves.
  - Total directed edges:
    $$|E| = 3(3^n - 1)$$

| Disks ($n$) | Reachable States ($3^n$) | Directed Transitions ($3(3^n - 1)$) | Optimal Path Cost ($2^n - 1$) |
| :--- | :--- | :--- | :--- |
| $n = 3$ | $27$ | $78$ | $7$ |
| $n = 4$ | $81$ | $240$ | $15$ |
| $n = 5$ | $243$ | $726$ | $31$ |

- **API Endpoint:** `GET /api/v1/game/state-space/{disk_count}` returns the constructed state-space counts, initial/goal states, optimal path cost, and sample transitions.
- **State-Space Search:** `shortest_path_bfs(start_towers, disk_count)` in `server/app/game/state_space.py` searches the state graph from **any** current board configuration (used by `HanoiSolver.get_next_move_from_state()` and `GET /api/v1/game/{session_id}/hint`).

---

## 2. Goal Test Function & Path Cost

### Goal Test Function
A state $s = (T_0, T_1, T_2)$ satisfies the goal test if and only if all $n$ disks are validly stacked on $\text{Tower C}$ (peg index `2`) and pegs `0` and `1` are empty:

$$\text{GoalTest}(s) \iff T_0 = [] \;\land\; T_1 = [] \;\land\; T_2 = [n, n-1, \dots, 1]$$

- **Implementation:**
  - `goal_test(towers, disk_count)` in `server/app/game/state_space.py`
  - `GameEngine.is_completed()` in `server/app/game/engine.py`

### Path Cost
- **Step Cost:** Every legal move operator has uniform cost $c(s, \text{Move}(i \to j), s') = 1$ (`step_cost()` in `server/app/game/state_space.py`).
- **Path Cost:** For a sequence of $k$ moves $P = [a_1, a_2, \dots, a_k]$, the total path cost is:
  $$g(P) = \sum_{m=1}^{k} c(s_{m-1}, a_m, s_m) = k$$
  Implemented by `path_cost(moves)` in `server/app/game/state_space.py` and exposed via `GameEngine.get_statistics()` and `shortest_path_bfs()`.
- **Optimal Path Cost ($g^*$):** The minimum number of moves required to transition from $s_0$ to the goal state is:
  $$g^*(n) = 2^n - 1$$
- **Efficiency Metric:** Recorded upon completion in `GameScore`:
  $$\text{Efficiency} = \frac{g^*(n)}{g(P)} \times 100\%$$
