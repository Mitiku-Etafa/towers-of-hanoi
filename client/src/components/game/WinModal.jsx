import { Link } from "react-router-dom";
import Button from "../common/Button";

export default function WinModal({ moves, optimalMoves, time, onRestart }) {
  const efficiency =
    moves > 0 ? Math.min(100, Math.round((optimalMoves / moves) * 100)) : 100;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-3xl border border-indigo-400/25 bg-[#18143a] p-8 text-center shadow-2xl">
        <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-amber-400/20 text-2xl">
          🏆
        </div>

        <h2 className="text-2xl font-bold text-white">Puzzle Solved!</h2>
        <p className="mt-1 text-sm text-indigo-200/75">
          All disks moved to Tower C.
        </p>

        <div className="mt-6 grid grid-cols-3 gap-3 rounded-2xl border border-indigo-300/10 bg-[#221c4d]/80 p-4">
          <div>
            <p className="text-xs font-medium text-indigo-200/65">Moves</p>
            <p className="mt-0.5 text-lg font-bold text-white">{moves}</p>
          </div>
          <div>
            <p className="text-xs font-medium text-indigo-200/65">Optimal</p>
            <p className="mt-0.5 text-lg font-bold text-amber-400">
              {optimalMoves}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-indigo-200/65">Efficiency</p>
            <p className="mt-0.5 text-lg font-bold text-teal-300">
              {efficiency}%
            </p>
          </div>
        </div>

        <p className="mt-4 text-sm text-indigo-200/75">
          Completed in <span className="font-semibold text-white">{time}s</span>
        </p>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Button onClick={onRestart} className="flex-1">
            Play Again
          </Button>
          <Link
            to="/leaderboard"
            className="flex-1 rounded-xl border border-indigo-300/20 bg-[#221c4d] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#2c2563]"
          >
            Leaderboard
          </Link>
        </div>
      </div>
    </div>
  );
}
