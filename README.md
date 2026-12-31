# Towers of Hanoi — AI State-Space Search & Web App

A full-stack **Towers of Hanoi** AI problem-solving application built with **React + Tailwind CSS** and **FastAPI + SQLAlchemy + PostgreSQL**. It formally models the puzzle as an AI state-space search problem and provides an interactive playable interface with BFS optimal hints, undo/redo, JWT (`@gmail.com`) authentication, and efficiency leaderboards.

---

## AI Problem Formulation (Assignment Requirements)

This project implements both parts of the course instructions for **Towers of Hanoi** in [`server/app/game/state_space.py`](server/app/game/state_space.py) and [`docs/AI_FORMULATION.md`](docs/AI_FORMULATION.md):

### 1. States, Operators & State-Space Construction

- **Set of States ($S$):**
  - Each state is represented as three ordered peg stacks $s = (T_0, T_1, T_2)$ holding $n$ disks ($1 \dots n$, smallest to largest), where disks on every peg decrease strictly from bottom to top.
  - **Initial State ($s_0$):** `initial_state(n)` $\rightarrow [[n, n-1, \dots, 1],\; [],\; []]$
  - **Total Valid States:** $|S| = 3^n$
- **Operators ($A$):**
  - Six directed actions $\text{Move}(\text{source} \to \text{destination})$ for $\text{source}, \text{destination} \in \{0, 1, 2\}$, $\text{source} \neq \text{destination}$.
  - **Preconditions (`MoveValidator.validate` / `get_operators`):** Source peg is non-empty, and the destination peg is either empty or its top disk is larger than the moving disk.
  - **Transition (`apply_operator`):** Pops the top disk from `source` and pushes it onto `destination`.
- **State-Space Graph (`construct_state_space(n)`):**
  - Performs breadth-first traversal from $s_0$ applying all legal operators to construct the complete graph $G = (V, E)$ with $|V| = 3^n$ states and $|E| = 3(3^n - 1)$ directed transitions:

| Difficulty | Disks ($n$) | Total States ($3^n$) | Directed Edges ($3(3^n - 1)$) | Optimal Path Cost ($2^n - 1$) |
| :--- | :---: | :---: | :---: | :---: |
| Easy | $3$ | $27$ | $78$ | $7$ |
| Medium | $4$ | $81$ | $240$ | $15$ |
| Hard | $5$ | $243$ | $726$ | $31$ |

- Exposed live via `GET /api/v1/game/state-space/{disk_count}` and used by `shortest_path_bfs()` to compute optimal hints from **any** reachable board state.

### 2. Goal Test Function & Path Cost

- **Goal State:** `goal_state(n)` $\rightarrow [[],\; [],\; [n, n-1, \dots, 1]]$ (all disks stacked on Tower C).
- **Goal Test Function (`goal_test` / `GameEngine.is_completed`):**
  $$\text{GoalTest}(s) \iff T_0 = [] \;\land\; T_1 = [] \;\land\; T_2 = [n, n-1, \dots, 1]$$
- **Path Cost (`step_cost` / `path_cost`):**
  - **Step Cost:** Every legal move has uniform cost $1$.
  - **Path Cost:** Total cost of a move sequence $P = [a_1, \dots, a_k]$ is $g(P) = k$.
  - **Optimal Path Cost:** $g^*(n) = 2^n - 1$.
  - **Efficiency Score:** Recorded on win as $\frac{2^n - 1}{g(P)} \times 100\%$.

> Full mathematical definitions and code mappings are in [docs/AI_FORMULATION.md](docs/AI_FORMULATION.md).

---

## Application Features & How It Works

1. **Authentication (`@gmail.com`):** Users register and sign in with JWT bearer tokens (`POST /api/v1/auth/register`, `/login`); emails must end with `@gmail.com`.
2. **Server-Authoritative Gameplay (`/game`):**
   - Select **Easy (3 disks)**, **Medium (4 disks)**, or **Hard (5 disks)**.
   - Click a source tower then a destination tower; `MoveValidator` enforces legal moves on the server.
   - **Undo / Redo** persists move history and redo stacks in PostgreSQL (`GameSession`).
   - **💡 Hint** runs `shortest_path_bfs()` from the current board state to show the next optimal move and remaining path cost.
3. **Win Detection & Leaderboard (`/leaderboard`, `/dashboard`):**
   - When `goal_test()` returns `True`, the session becomes `COMPLETED`, a `GameScore` is saved, and `WinModal` displays moves, optimal cost, efficiency %, and time.

---

## API Endpoints

| Method | Endpoint | Auth | Purpose |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/auth/register` | No | Register user (`@gmail.com` required) |
| `POST` | `/api/v1/auth/login` | No | OAuth2 login (email as `username`, `@gmail.com` required) |
| `GET` | `/api/v1/users/me` | Yes | Current authenticated user |
| `POST` | `/api/v1/game/start` | Yes | Start new session (`disk_count`: 3–8) |
| `POST` | `/api/v1/game/{session_id}/move` | Yes | Apply `Move(source, destination)` operator |
| `POST` | `/api/v1/game/{session_id}/undo` | Yes | Undo last move |
| `POST` | `/api/v1/game/{session_id}/redo` | Yes | Redo undone move |
| `GET` | `/api/v1/game/{session_id}/hint` | Yes | BFS optimal next move & remaining path cost |
| `GET` | `/api/v1/game/state-space/{disk_count}` | No | Construct state-space graph summary (`disk_count`: 3–6) |
| `GET` | `/api/v1/scores/leaderboard` | No | Top 10 scores ranked by efficiency |

---

## Project Structure

```text
towers-of-hanoi/
├── docs/
│   └── AI_FORMULATION.md           # Formal AI formulation (states, operators, state space, goal test, path cost)
├── client/                         # React 19 + Vite 8 + Tailwind CSS v4 frontend
│   └── src/
│       ├── api/                    # Axios, auth, game, leaderboard API clients
│       ├── components/             # common/, game/ (GameBoard, Tower, Disk, Controls, WinModal), layout/
│       ├── context/                # AuthContext
│       ├── pages/                  # Login, Register, Dashboard, Game, Leaderboard, Profile, NotFound
│       └── routes/                 # AppRoutes, ProtectedRoute
└── server/                         # FastAPI + SQLAlchemy + Alembic + PostgreSQL backend
    ├── alembic/                    # Database migrations
    └── app/
        ├── api/v1/                 # auth, users, game, scores endpoints
        ├── core/                   # Settings & JWT/bcrypt helpers
        ├── db/                     # SQLAlchemy engine & session
        ├── game/                   # state_space.py, engine.py, solver.py, validator.py, models.py
        ├── models/                 # User, GameSession, GameScore
        ├── schemas/                # Pydantic schemas & @gmail.com validation
        └── services/               # auth_service, game_service
```

---

## Running Locally

### Backend (`server/`)
```powershell
cd server
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
alembic upgrade head
uvicorn app.main:app --reload
```
Configure `server/.env` with `DATABASE_URL`, `SECRET_KEY`, `ALGORITHM=HS256`, and `ACCESS_TOKEN_EXPIRE_MINUTES=60`. API docs run at `http://127.0.0.1:8000/docs`.

### Frontend (`client/`)
```powershell
cd client
npm install
npm run dev
```
Frontend runs at `http://localhost:5173`.
