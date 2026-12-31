const DISK_COLORS = {
  1: "bg-rose-400",
  2: "bg-orange-400",
  3: "bg-yellow-400",
  4: "bg-emerald-400",
  5: "bg-sky-400",
  6: "bg-indigo-400",
  7: "bg-violet-400",
  8: "bg-fuchsia-400",
};

export default function Disk({ size, isTopSelected = false }) {
  const colorClass = DISK_COLORS[size] || "bg-sky-400";

  return (
    <div
      className={`relative z-10 flex h-6 items-center justify-center rounded-full text-xs font-extrabold text-slate-950 shadow-md transition-all duration-200 ${colorClass} ${
        isTopSelected ? "-translate-y-1.5 ring-4 ring-amber-300/70" : ""
      }`}
      style={{
        width: `${48 + size * 24}px`,
      }}
    >
      {size}
    </div>
  );
}
