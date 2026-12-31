import MoveCounter from "./MoveCounter";
import Timer from "./Timer";

export default function GameInfo({ moves, diskCount, time, setTime, paused }) {
  const optimalMoves = 2 ** diskCount - 1;

  return (
    <div className="grid grid-cols-3 gap-3 sm:gap-4">
      <MoveCounter moves={moves} />

      <div className="rounded-2xl border border-indigo-400/15 bg-[#18143a]/90 px-4 py-3 shadow-md">
        <p className="text-xs font-medium uppercase tracking-wider text-indigo-200/65">
          Optimal
        </p>
        <p className="mt-0.5 text-2xl font-bold text-amber-400 tabular-nums">
          {optimalMoves}
        </p>
      </div>

      <Timer time={time} setTime={setTime} paused={paused} />
    </div>
  );
}
