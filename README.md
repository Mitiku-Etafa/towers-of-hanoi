# Towers of Hanoi

A full-stack **Towers of Hanoi** puzzle web application built with **React + Vite + Tailwind CSS** on the frontend and **FastAPI + SQLAlchemy + PostgreSQL** on the backend. Players create accounts, play persistent game sessions across difficulty levels, undo/redo moves, and compete on a move-efficiency leaderboard.

---

## What It Does

- **User Authentication:** Register, sign in with OAuth2/JWT bearer tokens, and persist sessions across reloads.
- **Interactive Towers of Hanoi Gameplay:**
  - Click a source tower to pick up its top disk and click a destination tower to place it.
  - Enforces classic Towers of Hanoi rules on the server (only one top disk moved at a time; a larger disk can never be placed on a smaller disk).
  - Supports **Undo** and **Redo** backed by persisted move history and redo stacks.
  - Supports selectable difficulties (**Easy:** 3 disks / 7 optimal moves, **Medium:** 4 disks / 15 optimal moves, **Hard:** 5 disks / 31 optimal moves; backend supports 3–8 disks).
- **Automatic Scoring & Leaderboard:**
  - Automatically detects puzzle completion (all disks stacked on Tower C), marks the session `COMPLETED`, calculates efficiency (`(optimal_moves / moves_taken) * 100`), and records a `GameScore`.
  - Ranks the top 10 runs on the **Leaderboard** and previews the top 5 on the **Dashboard**.
- **Dashboard & Profile:**
  - Level selection cards, "How to play" guide, live top scores preview, responsive desktop/mobile navigation, and a player profile view.

---

## How It Works

### 1. Architecture

- **Frontend (`client/`):**
  - React 19 + Vite 8 + Tailwind CSS v4 (`@tailwindcss/vite`).
  - React Router v7 handles public routes (`/`, `/register`), shared layout routes (`/leaderboard`), and protected routes (`/dashboard`, `/game`, `/profile`).
  - `AuthContext` loads `/api/v1/users/me` on startup when a JWT token exists in `localStorage`.
  - `api/axios.js` attaches `Authorization: Bearer <token>` to all backend requests (`http://127.0.0.1:8000/api/v1`).
- **Backend (`server/`):**
  - FastAPI application with CORS configured for `http://localhost:5173` and `http://127.0.0.1:5173`.
  - SQLAlchemy 2 ORM models (`User`, `GameSession`, `GameScore`) backed by PostgreSQL (`psycopg`) and versioned with **Alembic** migrations.
  - Server-authoritative game engine (`app/game/`):
    - `GameState` (`models.py`): Holds `disk_count`, `towers`, `move_count`, `history`, and `redo_stack`, deep-copying JSON state loaded from PostgreSQL.
    - `MoveValidator` (`validator.py`): Validates tower indices (`0..2`), non-empty source, and disk-size ordering (operators & preconditions).
    - `state_space.py`: Defines `initial_state`, `goal_test`, `step_cost`, `path_cost`, `get_operators`, `apply_operator`, `construct_state_space` (full $3^n$ state-space graph), and `shortest_path_bfs`.
    - `GameEngine` (`engine.py`): Executes `move_disk`, `undo_move`, `redo_move`, `is_completed` (`goal_test`), `get_available_moves`, and path-cost statistics.
    - `HanoiSolver` (`solver.py`): Provides recursive optimal solutions and BFS state-space hints (`get_next_move_from_state`) from any board state.

> See [docs/AI_FORMULATION.md](docs/AI_FORMULATION.md) for the formal AI problem formulation (set of states, operators, state-space graph counts, goal test function, and path cost).

### 2. Gameplay & Data Flow

1. **Start Game (`POST /api/v1/game/start`):** Creates a `GameSession` row in PostgreSQL with `towers = [[n, ..., 1], [], []]`, `move_count = 0`, and `status = "IN_PROGRESS"`.
2. **Make Move (`POST /api/v1/game/{session_id}/move`):** Loads the session into `GameEngine`, validates and applies the move, updates `towers`, `move_count`, `history`, and clears `redo_stack`. Invalid moves return HTTP `400` with the validation reason.
3. **Undo / Redo (`POST /api/v1/game/{session_id}/undo`, `/redo`):** Pops from `history` or `redo_stack`, reverses or reapplies the move, and persists updated JSON state.
4. **Win & Scoring:** When `len(towers[2]) == disk_count`, `status` becomes `"COMPLETED"` and a `GameScore` row is saved with `optimal_moves = (2 ** disk_count) - 1` and `efficiency`.
5. **Leaderboard (`GET /api/v1/scores/leaderboard`):** Returns the top 10 `GameScore` records ordered by `efficiency DESC`.

### 3. API Endpoints

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/` | No | API welcome message |
| `POST` | `/api/v1/auth/register` | No | Register a new user |
| `POST` | `/api/v1/auth/login` | No | OAuth2 password login (send email as `username`) |
| `GET` | `/api/v1/users/me` | Yes | Get current authenticated user |
| `POST` | `/api/v1/game/start` | Yes | Start a new game session (`disk_count`: 3–8) |
| `POST` | `/api/v1/game/{session_id}/move` | Yes | Move top disk from `source` to `destination` |
| `POST` | `/api/v1/game/{session_id}/undo` | Yes | Undo last move |
| `POST` | `/api/v1/game/{session_id}/redo` | Yes | Redo last undone move |
| `GET` | `/api/v1/game/{session_id}/hint` | Yes | Get BFS optimal next move & remaining path cost |
| `GET` | `/api/v1/game/state-space/{disk_count}` | No | Construct state space & return counts/sample transitions (`disk_count`: 3–6) |
| `GET` | `/api/v1/scores/leaderboard` | No | Fetch top 10 scores by efficiency |

---

## Project Structure

```text
towers-of-hanoi/
├── client/                         # React + Vite + Tailwind CSS v4 frontend
│   └── src/
│       ├── api/                    # Axios client & auth/game/leaderboard API modules
│       ├── components/
│       │   ├── common/             # Button, Input, Loading
│       │   ├── game/               # GameBoard, Tower, Disk, GameInfo, Controls, WinModal
│       │   └── layout/             # Navbar, Sidebar, Footer, AppLayout
│       ├── context/                # AuthContext
│       ├── pages/                  # Login, Register, Dashboard, Game, Leaderboard, Profile, NotFound
│       └── routes/                 # AppRoutes, ProtectedRoute
└── server/                         # FastAPI + SQLAlchemy + Alembic backend
    ├── alembic/                    # Database migrations
    ├── app/
    │   ├── api/v1/                 # Route handlers (auth, users, game, scores, health)
    │   ├── core/                   # Config settings & JWT/bcrypt security helpers
    │   ├── db/                     # SQLAlchemy engine, SessionLocal, Base, get_db
    │   ├── game/                   # GameEngine, GameState, MoveValidator, HanoiSolver, state_space
    │   ├── models/                 # User, GameSession, GameScore
    │   ├── schemas/                # Pydantic request/response schemas
    │   └── services/               # auth_service, game_service
    └── prisma/                     # Prisma schema & config (not used at runtime)
```

---

## Running Locally

### Backend (`server/`)

1. Create and activate the virtual environment, then install dependencies:
   ```powershell
   cd server
   .\.venv\Scripts\Activate.ps1
   pip install -r requirements.txt
   ```
2. Configure `server/.env`:
   ```env
   DATABASE_URL="postgresql://postgres:<password>@localhost:5432/towers_of_hanoi"
   SECRET_KEY="your-secret-key"
   ALGORITHM="HS256"
   ACCESS_TOKEN_EXPIRE_MINUTES=60
   ```
3. Run database migrations and start FastAPI:
   ```powershell
   alembic upgrade head
   uvicorn app.main:app --reload
   ```
   API docs will be available at `http://127.0.0.1:8000/docs`.

### Frontend (`client/`)

```powershell
cd client
npm install
npm run dev
```
The app runs at `http://localhost:5173`.

---

## Current Project Level (Status)

**Current Stage:** **Working Full-Stack MVP (End-to-End Playable & Styled)**

### Completed
- Formal AI formulation in [docs/AI_FORMULATION.md](docs/AI_FORMULATION.md) and `state_space.py` (states, operators, BFS state-space construction, `goal_test`, `step_cost`, `path_cost`, and `/api/v1/game/state-space/{disk_count}`).
- User registration, bcrypt password hashing, JWT login, and protected routes.
- PostgreSQL database schema and Alembic migrations (`users`, `game_sessions`, `game_scores`).
- Full playable game loop (`/game`) with server-side move validation, undo/redo persistence, BFS optimal Hint button, difficulty selection (3, 4, 5 disks), live move/time/optimal tracking, and win modal.
- Automatic `GameScore` recording on completion and live `/leaderboard` + Dashboard top-5 score preview.
- Unified dark cosmic UI across `Login`, `Register`, `Dashboard`, `Game`, `Leaderboard`, `Profile`, `NotFound`, `Navbar`, `Sidebar`, and `Footer`.

### Next / Remaining Enhancements
- **Elapsed Time Persistence:** Send or compute elapsed game duration on the backend when saving `GameScore` (currently `elapsed_time` defaults to `0` in `GameSession`).
- **Session Ownership Check:** Enforce `session.user_id == current_user.id` in `game_service` on move/undo/redo/hint requests.
- **Leaderboard Usernames:** Join `User.username` in `GET /api/v1/scores/leaderboard` so all players display usernames rather than `Player #<id>`.
- **Mount Health Check & Cleanup:** Include `app/api/v1/health.py` in `app/main.py`, ensure `python-multipart` is listed in `server/requirements.txt`, and add automated backend/frontend tests.
