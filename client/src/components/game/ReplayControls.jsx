import Button from "../common/Button";

const REPLAY_SPEEDS = [
  { id: "slow", label: "0.5x" },
  { id: "normal", label: "1x" },
  { id: "fast", label: "2x" },
];

export default function ReplayControls({
  currentStep,
  totalSteps,
  isPlaying,
  speed,
  onChangeSpeed,
  onTogglePlay,
  onStepBackward,
  onStepForward,
  onSeek,
  onExit,
}) {
  return (
    <div className="w-full rounded-2xl border border-amber-400/30 bg-[#1c1646] p-4 shadow-xl sm:p-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-400/20 text-base text-amber-300 border border-amber-400/30">
            🎞
          </span>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold text-white">Replay Mode</h2>
              <span className="rounded-full bg-amber-400/20 px-2.5 py-0.5 text-[11px] font-semibold text-amber-300 tabular-nums">
                Step {currentStep} / {totalSteps}
              </span>
            </div>
            <p className="text-xs text-indigo-200/75">
              Watch every recorded move step-by-step or scrub along the timeline.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            variant="secondary"
            onClick={onStepBackward}
            disabled={currentStep <= 0}
            className="px-3 py-2 text-xs sm:text-sm"
          >
            ⏮ Step Back
          </Button>

          <Button
            variant="primary"
            onClick={onTogglePlay}
            className="px-4 py-2 text-xs sm:text-sm"
          >
            {isPlaying
              ? "⏸ Pause"
              : currentStep >= totalSteps
              ? "↻ Replay Again"
              : currentStep > 0
              ? "▶ Resume"
              : "▶ Play"}
          </Button>

          <Button
            variant="secondary"
            onClick={onStepForward}
            disabled={currentStep >= totalSteps}
            className="px-3 py-2 text-xs sm:text-sm"
          >
            Step Forward ⏭
          </Button>

          <div
            className="flex items-center rounded-xl border border-indigo-300/15 bg-[#120e30] p-1"
            role="group"
            aria-label="Replay Speed"
          >
            {REPLAY_SPEEDS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onChangeSpeed(item.id)}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition cursor-pointer ${
                  speed === item.id
                    ? "bg-amber-400 text-slate-950 shadow-xs"
                    : "text-indigo-200/70 hover:text-white"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onExit}
            className="rounded-xl border border-rose-400/30 bg-rose-500/15 px-3.5 py-2 text-xs font-semibold text-rose-200 transition hover:bg-rose-500/25 cursor-pointer sm:text-sm"
          >
            Exit Replay
          </button>
        </div>
      </div>

      <div className="mt-4">
        <input
          type="range"
          min={0}
          max={totalSteps}
          value={currentStep}
          onChange={(e) => onSeek(Number(e.target.value))}
          aria-label="Replay progress"
          className="w-full accent-amber-400 cursor-pointer"
        />
      </div>
    </div>
  );
}
