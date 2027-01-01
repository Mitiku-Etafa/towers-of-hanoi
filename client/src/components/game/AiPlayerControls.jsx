import Button from "../common/Button";

const SPEEDS = [
  { id: "slow", label: "Slow" },
  { id: "normal", label: "Normal" },
  { id: "fast", label: "Fast" },
];

export default function AiPlayerControls({
  aiStatus,
  speed,
  onChangeSpeed,
  onNextMove,
  onAutoSolve,
  onPause,
  onResume,
  disabled = false,
  aiMessage = "",
}) {
  const isRunning = aiStatus === "running";
  const isPaused = aiStatus === "paused";

  return (
    <div className="w-full rounded-2xl border border-indigo-400/15 bg-[#18143a]/90 p-4 shadow-lg sm:p-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-500/15 text-lg text-cyan-300 border border-cyan-400/25">
            🤖
          </span>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold text-white">AI Solver Player</h2>
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                  isRunning
                    ? "bg-cyan-400/20 text-cyan-300"
                    : isPaused
                    ? "bg-amber-400/20 text-amber-300"
                    : "bg-indigo-400/15 text-indigo-200/75"
                }`}
              >
                {isRunning ? "Solving..." : isPaused ? "Paused" : "Ready"}
              </span>
            </div>
            <p className="text-xs text-indigo-200/70">
              {aiMessage ||
                "Step through or auto-solve from any board position."}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            variant="secondary"
            onClick={onNextMove}
            disabled={disabled || isRunning}
            className="px-3.5 py-2 text-xs sm:text-sm"
          >
            Play Next Move
          </Button>

          {aiStatus === "idle" && (
            <Button
              variant="accent"
              onClick={onAutoSolve}
              disabled={disabled}
              className="px-3.5 py-2 text-xs sm:text-sm"
            >
              Auto Solve
            </Button>
          )}

          {isRunning && (
            <Button
              variant="primary"
              onClick={onPause}
              className="px-3.5 py-2 text-xs sm:text-sm"
            >
              Pause AI
            </Button>
          )}

          {isPaused && (
            <Button
              variant="accent"
              onClick={onResume}
              disabled={disabled}
              className="px-3.5 py-2 text-xs sm:text-sm"
            >
              Resume AI
            </Button>
          )}

          <div
            className="flex items-center rounded-xl border border-indigo-300/15 bg-[#120e30] p-1"
            role="group"
            aria-label="AI Speed"
          >
            {SPEEDS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onChangeSpeed(item.id)}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition cursor-pointer ${
                  speed === item.id
                    ? "bg-indigo-500 text-white shadow-xs"
                    : "text-indigo-200/70 hover:text-white"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
