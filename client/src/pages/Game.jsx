import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";

import {
  getHint,
  moveDisk,
  redoMove,
  startGame,
  undoMove,
} from "../api/gameApi";

import Loading from "../components/common/Loading";
import Controls from "../components/game/Controls";
import GameBoard from "../components/game/GameBoard";
import GameInfo from "../components/game/GameInfo";
import WinModal from "../components/game/WinModal";

const TOWER_NAMES = ["Tower A", "Tower B", "Tower C"];

const DIFFICULTIES = [
  { value: 3, label: "Easy (3 disks)" },
  { value: 4, label: "Medium (4 disks)" },
  { value: 5, label: "Hard (5 disks)" },
];

export default function Game() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialDisks = Number(searchParams.get("disks"));
  const defaultDifficulty = [3, 4, 5].includes(initialDisks) ? initialDisks : 3;

  const [game, setGame] = useState(null);
  const [selectedTower, setSelectedTower] = useState(null);
  const [error, setError] = useState(null);
  const [hint, setHint] = useState(null);
  const [won, setWon] = useState(false);
  const [difficulty, setDifficulty] = useState(defaultDifficulty);
  const [time, setTime] = useState(0);

  const createGame = useCallback(async (diskCount = difficulty) => {
    try {
      setError(null);
      setHint(null);
      setWon(false);
      setSelectedTower(null);
      setTime(0);

      const data = await startGame(diskCount);
      setGame(data);
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to start game.");
    }
  }, [difficulty]);

  useEffect(() => {
    createGame(difficulty);
  }, [difficulty, createGame]);

  const handleDifficultyChange = (e) => {
    const nextDifficulty = Number(e.target.value);
    setDifficulty(nextDifficulty);
    setSearchParams({ disks: String(nextDifficulty) });
  };

  async function handleTowerClick(index) {
    if (won) return;

    if (selectedTower === null) {
      if (!game.towers[index]?.length) {
        return;
      }
      setError(null);
      setSelectedTower(index);
      return;
    }

    if (selectedTower === index) {
      setSelectedTower(null);
      return;
    }

    try {
      setError(null);
      setHint(null);
      const updated = await moveDisk(game.id, selectedTower, index);
      setGame(updated);

      if (updated.status === "COMPLETED") {
        setWon(true);
      }
    } catch (err) {
      setError(err.response?.data?.detail || "Invalid move.");
    } finally {
      setSelectedTower(null);
    }
  }

  async function handleUndo() {
    try {
      setError(null);
      setHint(null);
      const updated = await undoMove(game.id);
      setGame(updated);
      setWon(updated.status === "COMPLETED");
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to undo move.");
    }
  }

  async function handleRedo() {
    try {
      setError(null);
      setHint(null);
      const updated = await redoMove(game.id);
      setGame(updated);
      setWon(updated.status === "COMPLETED");
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to redo move.");
    }
  }

  async function handleHint() {
    if (won) return;
    try {
      setError(null);
      const data = await getHint(game.id);
      setHint(data);
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to get hint.");
    }
  }

  if (!game) {
    return <Loading />;
  }

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white sm:text-3xl">
            Towers of Hanoi
          </h1>
          <p className="mt-1 text-sm text-indigo-200/75">
            Move all disks from Tower A to Tower C without placing a larger disk
            on a smaller one.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <label
            htmlFor="difficulty"
            className="text-sm font-medium text-indigo-200/80"
          >
            Difficulty
          </label>
          <select
            id="difficulty"
            value={difficulty}
            onChange={handleDifficultyChange}
            className="rounded-xl border border-indigo-300/20 bg-[#18143a] px-3 py-2 text-sm font-medium text-white shadow-xs focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-400/40"
          >
            {DIFFICULTIES.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <GameInfo
        moves={game.move_count}
        diskCount={game.disk_count}
        time={time}
        setTime={setTime}
        paused={won}
      />

      {error && (
        <div className="rounded-xl border border-rose-400/30 bg-rose-500/15 px-4 py-3 text-sm font-medium text-rose-200">
          {error}
        </div>
      )}

      {hint?.next_move && (
        <div className="rounded-xl border border-indigo-400/30 bg-indigo-500/15 px-4 py-3 text-sm font-medium text-indigo-100">
          💡 Optimal next move:{" "}
          <strong className="text-amber-300">
            {TOWER_NAMES[hint.next_move[0]]} → {TOWER_NAMES[hint.next_move[1]]}
          </strong>{" "}
          (remaining path cost:{" "}
          <strong className="text-white">{hint.remaining_path_cost}</strong>{" "}
          {hint.remaining_path_cost === 1 ? "move" : "moves"})
        </div>
      )}

      <GameBoard
        towers={game.towers}
        selectedTower={selectedTower}
        onTowerClick={handleTowerClick}
      />

      <Controls
        undo={handleUndo}
        redo={handleRedo}
        onHint={handleHint}
        onRestart={() => createGame(difficulty)}
      />

      {won && (
        <WinModal
          moves={game.move_count}
          optimalMoves={2 ** game.disk_count - 1}
          time={time}
          onRestart={() => createGame(difficulty)}
        />
      )}
    </div>
  );
}
