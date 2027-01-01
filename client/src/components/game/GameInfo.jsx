import MoveCounter from "./MoveCounter";
import Timer from "./Timer";

export default function GameInfo({
  moves,
  diskCount,
  remainingOptimalMoves,
  time,
  setTime,
  paused,
}) {
  const optimalMoves = 2 ** diskCount - 1;
  const efficiency =
    moves > 0 ? Math.min(100, Math.round((optimalMoves / moves) * 100)) : 100;
  const avgSpeed =
    moves > 0 && time > 0 ? `${(moves / time).toFixed(2)}/s` : "—";

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
      <MoveCounter moves={moves} />

      <div className="rounded-2xl border border-indigo-400/15 bg-[#18143a]/90 px-4 py-3 shadow-md">
        <p className="text-xs font-medium uppercase tracking-wider text-indigo-200/65">
          Optimal
        </p>
        <p className="mt-0.5 text-2xl font-bold text-amber-400 tabular-nums">
          {optimalMoves}
        </p>
      </div>

      <div className="rounded-2xl border border-indigo-400/15 bg-[#18143a]/90 px-4 py-3 shadow-md">
        <p className="text-xs font-medium uppercase tracking-wider text-indigo-200/65">
          Efficiency
        </p>
        <p className="mt-0.5 text-2xl font-bold text-teal-300 tabular-nums">
          {efficiency}%
        </p>
      </div>

      <Timer time={time} setTime={setTime} paused={paused} />

      <div className="rounded-2xl border border-indigo-400/15 bg-[#18143a]/90 px-4 py-3 shadow-md">
        <p className="text-xs font-medium uppercase tracking-wider text-indigo-200/65">
          Remaining
        </p>
        <p className="mt-0.5 text-2xl font-bold text-cyan-300 tabular-nums">
          {remainingOptimalMoves ?? optimalMoves}
        </p>
      </div>

      <div className="rounded-2xl border border-indigo-400/15 bg-[#18143a]/90 px-4 py-3 shadow-md">
        <p className="text-xs font-medium uppercase tracking-wider text-indigo-200/65">
          Avg Speed
        </p>
        <p className="mt-0.5 text-2xl font-bold text-indigo-100 tabular-nums">
          {avgSpeed}
        </p>
      </div>
    </div>
  );
}
