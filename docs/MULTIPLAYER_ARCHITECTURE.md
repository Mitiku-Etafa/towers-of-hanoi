# Future Multiplayer & Spectator Mode Architecture

This document outlines the architecture for adding real-time multiplayer, friend invitations, and spectator mode on top of the existing FastAPI + PostgreSQL game engine.

## 1. Real-Time Room Model

- **`GameRoom` (Database + Redis/In-Memory PubSub):**
  - `room_code`: 6-character invite code (e.g., `HANOI7`)
  - `host_user_id`, `guest_user_id` (nullable until joined)
  - `mode`: `"RACE"` (two players solve identical disk counts simultaneously) | `"COOP"` (shared turn-based board)
  - `disk_count`: `3..10`
  - `spectators`: list of connected read-only WebSocket clients

## 2. WebSocket Protocol (`/api/v1/ws/rooms/{room_code}?token=<jwt>`)

- **Client → Server Events:**
  - `join_room`: `{ role: "player" | "spectator" }`
  - `make_move`: `{ source, destination }` (validated on server via `MoveValidator.validate`)
  - `rematch_request`: `{}`
- **Server → Client Broadcasts:**
  - `room_state`: Full snapshot of all player boards, move counts, elapsed times, and spectator count
  - `move_applied`: `{ user_id, source, destination, towers, move_count }`
  - `player_won`: `{ winner_id, moves_taken, efficiency, duration }`

## 3. Friend Invitations

- Generate a shareable invite link (`/game?room=HANOI7`) from the Dashboard or Game header.
- Unauthenticated recipients are routed through `/login?redirect=/game?room=HANOI7` before connecting to the WebSocket room.
