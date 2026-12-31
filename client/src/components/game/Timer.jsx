import { useEffect } from "react";

export default function Timer({ time, setTime, paused = false }) {
  useEffect(() => {
    if (paused) return;

    const timer = setInterval(() => {
      setTime((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [paused, setTime]);

  const mins = Math.floor(time / 60);
  const secs = String(time % 60).padStart(2, "0");

  return (
    <div className="rounded-2xl border border-indigo-400/15 bg-[#18143a]/90 px-4 py-3 shadow-md">
      <p className="text-xs font-medium uppercase tracking-wider text-indigo-200/65">
        Time
      </p>
      <p className="mt-0.5 text-2xl font-bold text-white tabular-nums">
        {mins > 0 ? `${mins}:${secs}` : `${time}s`}
      </p>
    </div>
  );
}
