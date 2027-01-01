import { useEffect } from "react";
import confetti from "canvas-confetti";
import toast from "react-hot-toast";
import { Link } from "react-router-dom";
import { playVictorySound } from "../../utils/sound";
import Button from "../common/Button";

export default function WinModal({
  moves,
  optimalMoves,
  diskCount,
  time,
  onRestart,
  onReplay,
}) {
  const efficiency =
    moves > 0 ? Math.min(100, Math.round((optimalMoves / moves) * 100)) : 100;

  useEffect(() => {
    playVictorySound();
    try {
      confetti({
        particleCount: 90,
        spread: 70,
        origin: { y: 0.6 },
      });
    } catch {
      // ignore confetti errors in non-canvas environments
    }
  }, []);

  async function handleShare() {
    const text = `I solved Towers of Hanoi (${diskCount} disks) in ${moves} moves (${efficiency}% efficiency, ${time}s)!`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: "Towers of Hanoi Score",
          text,
        });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(text);
        toast.success("Score copied to clipboard!");
      }
    } catch {
      toast.error("Could not share score.");
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="win-modal-title"
    >
      <div className="animate-pop-in theme-card w-full max-w-md rounded-3xl border border-indigo-400/25 bg-[#18143a] p-7 text-center shadow-2xl">
        <div className="animate-trophy mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-amber-400/20 text-3xl shadow-inner">
          🏆
        </div>

        <h2 id="win-modal-title" className="text-2xl font-bold text-white theme-text-primary">
          Puzzle Solved!
        </h2>
        <p className="mt-1 text-sm text-indigo-200/75 theme-text-secondary">
          All {diskCount} disks moved to Tower C.
        </p>

        <div className="theme-card-muted mt-5 grid grid-cols-3 gap-3 rounded-2xl border border-indigo-300/10 bg-[#221c4d]/80 p-4">
          <div>
            <p className="text-xs font-medium text-indigo-200/65 theme-text-secondary">
              Moves
            </p>
            <p className="mt-0.5 text-lg font-bold text-white theme-text-primary">
              {moves}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-indigo-200/65 theme-text-secondary">
              Optimal
            </p>
            <p className="mt-0.5 text-lg font-bold text-amber-400">
              {optimalMoves}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-indigo-200/65 theme-text-secondary">
              Efficiency
            </p>
            <p className="mt-0.5 text-lg font-bold text-teal-300">
              {efficiency}%
            </p>
          </div>
        </div>

        <p className="mt-4 text-sm text-indigo-200/75 theme-text-secondary">
          Completed in{" "}
          <span className="font-semibold text-white theme-text-primary">
            {time}s
          </span>
        </p>

        <div className="mt-6 flex flex-col gap-2.5">
          <div className="flex flex-col gap-2.5 sm:flex-row">
            <Button onClick={onRestart} className="flex-1">
              Play Again
            </Button>
            {onReplay && (
              <Button variant="accent" onClick={onReplay} className="flex-1">
                🎞 Replay Moves
              </Button>
            )}
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row">
            <Button
              variant="secondary"
              onClick={handleShare}
              className="flex-1 text-sm"
            >
              📤 Share Score
            </Button>
            <Link
              to="/dashboard"
              className="flex-1 rounded-xl border border-indigo-300/20 bg-[#221c4d] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#2c2563]"
            >
              Dashboard
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
