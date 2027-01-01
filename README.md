# Towers of Hanoi v2.0 — AI State-Space Search & Full-Stack Web App

A full-stack **Towers of Hanoi** AI problem-solving web application built with **React 19 + Vite + Tailwind CSS v4 + dnd-kit** and **FastAPI + SQLAlchemy + PostgreSQL**. It formally models the puzzle as an AI state-space search problem and delivers drag-and-drop gameplay, an AI solver player, save/resume sessions, move history & replay mode, achievements, leaderboards, and dark/light/high-contrast themes.

---

## AI Problem Formulation (Course Requirements)

Implemented in [`server/app/game/state_space.py`](server/app/game/state_space.py) and formally documented in [`docs/AI_FORMULATION.md`](docs/AI_FORMULATION.md):

### 1. States, Operators & State-Space Construction

- **Set of States ($S$):** Ordered peg stacks $s = (T_0, T_1, T_2)$ of $n$ disks ($1 \dots n$), strictly decreasing bottom-to-top, with $|S| = 3^n$ valid states and initial state `[[n, ..., 1], [], []]`.
- **Operators ($A$):** Six directed actions $\text{Move}(\text{source} \to \text{destination})$ validated by `MoveValidator.validate()` and `get_operators()`.
- **State-Space Graph (`construct_state_space(n)`):** Builds the complete reachable graph $G = (V, E)$ with $|V| = 3^n$ vertices and $|E| = 3(3^n - 1)$ directed transitions, exposed via `GET /api/v1/game/state-space/{disk_count}`:

| Difficulty | Disks ($n$) | Total States ($3^n$) | Directed Edges ($3(3^n - 1)$) | Optimal Path Cost ($2^n - 1$) |
| :--- | :---: | :---: | :---: | :---: |
| Easy | $3$ | $27$ | $78$ | $7$ |
| Medium | $4$ | $81$ | $240$ | $15$ |
| Hard | $5$ | $243$ | $726$ | $31$ |
| Expert | $6$ | $729$ | $2,184$ | $63$ |
| Custom | $3\text{–}10$ | $3^n$ | $3(3^n - 1)$ | $2^n - 1$ (up to $1,023$) |

### 2. Goal Test Function & Path Cost

- **Goal Test (`goal_test` / `GameEngine.is_completed`):** Returns `True` iff $T_0 = [] \;\land\; T_1 = [] \;\land\; T_2 = [n, n-1, \dots, 1]$.
- **Path Cost (`step_cost` / `path_cost`):** Uniform step cost $1$ per move, total path cost $g(P) = k$, optimal path cost $g^*(n) = 2^n - 1$, and efficiency $\frac{2^n - 1}{g(P)} \times 100\%$.
- **Optimal Solver (`shortest_path_bfs` & $O(n)$ `optimal_hint_from_state`):** Powers both visual hints and the AI Auto-Solver from **any** reachable board configuration.

---

## Architecture

```mermaid
flowchart LR
  User["Browser (React + Vite + dnd-kit)"] -->|HTTPS / JSON + JWT| API["FastAPI Backend (/api/v1)"]
  API -->|Auth & Sessions| Auth["auth_service + JWT/bcrypt"]
  API -->|Move, Undo/Redo, Jump, Stats| Engine["GameEngine + MoveValidator"]
  API -->|Hints, Solve, State Space| AI["state_space.py + HanoiSolver (BFS / O(n))"]
  Engine --> DB[("PostgreSQL + Alembic")]
  Auth --> DB
```

---

## Features Implemented

- **Drag & Drop + Click-to-Move:** `@dnd-kit/core` mouse & touch drag-and-drop (top disk only, valid/invalid drop highlights, invalid-drop shake animation) with click-to-move and keyboard (`1/2/3`, `A/B/C`, `Z`, `Y`, `H`) controls.
- **AI Solver Player:** Play Next Move, Auto Solve, Pause AI, Resume AI, Slow/Normal/Fast speeds, and moving-disk highlighting.
- **Visual Hints:** Highlights source tower, destination tower, and moving disk with an explicit explanation (`"Move Disk 1 from Tower A to Tower C."`) and remaining path cost.
- **Save & Resume + Move History + Replay Mode:** Auto-saves every move in PostgreSQL, lists unfinished sessions on the Dashboard, lets you jump to or replay from any move (`1. A → C`), and includes a post-win Replay Mode (`0.5x / 1x / 2x`, Play/Pause, Step Back/Forward, timeline scrubber).
- **Statistics, Achievements & Leaderboards:** Live 6-metric game bar, personal stats (`Games Played`, `Games Won`, `Best Time`, `Best Score`), 6 unlockable achievement badges, and Global / Personal / Daily / Weekly / Monthly / Difficulty-filtered leaderboards.
- **Win Celebration, Themes & Sound:** Confetti burst + animated trophy + share score, Web Audio sound effects with mute toggle, Light/Dark/High-Contrast themes, `ErrorBoundary`, lazy-loaded routes, and `@gmail.com` auth validation.

> See [docs/MULTIPLAYER_ARCHITECTURE.md](docs/MULTIPLAYER_ARCHITECTURE.md) for the planned WebSocket multiplayer & spectator architecture.

---

## Technologies Used

- **Frontend:** React 19, Vite 8, Tailwind CSS v4, `@dnd-kit/core`, `react-router-dom`, `axios`, `canvas-confetti`, `react-hot-toast`
- **Backend:** FastAPI, SQLAlchemy 2, Alembic, Pydantic v2, `python-jose` (JWT), `passlib`/`bcrypt`, `psycopg`
- **Database:** PostgreSQL

---

## Running Locally

### Backend (`server/`)
```powershell
cd server
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env   # update DATABASE_URL & SECRET_KEY
alembic upgrade head
uvicorn app.main:app --reload
```
API docs run at `http://127.0.0.1:8000/docs`.

### Frontend (`client/`)
```powershell
cd client
npm install
copy .env.example .env
npm run dev
```
App runs at `http://localhost:5173`.

---

## Deployment Guide

- **Database:** Provision PostgreSQL on **Neon** or **Supabase** and copy the connection string as `DATABASE_URL`.
- **Backend (Render):** Deploy using [`server/render.yaml`](server/render.yaml) (`rootDir: server`, `alembic upgrade head && uvicorn app.main:app --host 0.0.0.0 --port $PORT`, health check `/api/v1/health`). Set `CORS_ORIGINS` to your Vercel URL.
- **Frontend (Vercel):** Deploy `client/` with [`client/vercel.json`](client/vercel.json) SPA rewrites and set `VITE_API_URL=https://<your-api-domain>/api/v1`.

---

## License

Licensed under the [MIT License](LICENSE).
