const PEG_LETTERS = ["A", "B", "C"];

export default function MoveHistory({
  history = [],
  redoStack = [],
  currentMoveIndex,
  onJumpToMove,
  onReplayFromMove,
  disabled = false,
}) {
  const futureMoves = [...redoStack].reverse();
  const fullMoves = [...history, ...futureMoves];
  const activeCount =
    currentMoveIndex !== undefined ? currentMoveIndex : history.length;

  return (
    <div className="w-full rounded-2xl border border-indigo-400/15 bg-[#18143a]/90 p-5 shadow-lg">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-bold text-white">Move History</h2>
          <p className="text-xs text-indigo-200/65">
            Click any move to jump there, or click ▶ to replay from that step.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="rounded-full bg-indigo-500/20 px-2.5 py-0.5 text-xs font-semibold text-indigo-200 tabular-nums">
            {activeCount} / {fullMoves.length} moves
          </span>

          {fullMoves.length > 0 && (
            <button
              type="button"
              onClick={() => onJumpToMove(0)}
              disabled={disabled || activeCount === 0}
              className="rounded-lg border border-indigo-300/20 bg-[#221c4d] px-2.5 py-1 text-xs font-semibold text-indigo-100 transition hover:bg-[#2c2563] disabled:opacity-45 cursor-pointer"
            >
              Reset to Start
            </button>
          )}
        </div>
      </div>

      {fullMoves.length === 0 ? (
        <p className="mt-4 text-xs text-indigo-200/60">
          No moves recorded yet. Drag or click a disk to make your first move.
        </p>
      ) : (
        <div className="mt-4 grid max-h-56 grid-cols-1 gap-2 overflow-y-auto pr-1 sm:grid-cols-2 lg:grid-cols-3">
          {fullMoves.map(([src, dst], idx) => {
            const stepNumber = idx + 1;
            const isCurrent = stepNumber === activeCount;
            const isFuture = stepNumber > activeCount;

            return (
              <div
                key={`${stepNumber}-${src}-${dst}`}
                className={`flex items-center justify-between rounded-xl border px-3 py-2 text-xs transition ${
                  isCurrent
                    ? "border-amber-400/60 bg-amber-400/15 text-white"
                    : isFuture
                    ? "border-indigo-300/10 bg-[#130f2e] text-indigo-200/45"
                    : "border-indigo-300/15 bg-[#221c4d]/80 text-indigo-100"
                }`}
              >
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => onJumpToMove(stepNumber)}
                  className="flex flex-1 items-center gap-2 text-left font-medium hover:text-amber-300 disabled:cursor-not-allowed cursor-pointer"
                  title={`Jump to move ${stepNumber}`}
                >
                  <span className="w-6 font-bold text-indigo-300 tabular-nums">
                    {stepNumber}.
                  </span>
                  <span className="font-semibold">
                    {PEG_LETTERS[src]} → {PEG_LETTERS[dst]}
                  </span>
                </button>

                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => onReplayFromMove(stepNumber - 1)}
                  className="ml-2 rounded-md bg-indigo-500/25 px-2 py-1 text-[11px] font-semibold text-indigo-100 transition hover:bg-indigo-500/50 disabled:opacity-45 cursor-pointer"
                  title={`Replay starting from move ${stepNumber}`}
                >
                  ▶ Replay
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
