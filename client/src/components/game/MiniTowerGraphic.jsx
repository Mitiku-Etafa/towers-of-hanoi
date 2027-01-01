const STACK_COLORS = [
  "bg-sky-400",
  "bg-emerald-400",
  "bg-yellow-400",
  "bg-orange-400",
  "bg-rose-400",
  "bg-indigo-400",
  "bg-violet-400",
  "bg-fuchsia-400",
  "bg-pink-400",
  "bg-teal-400",
];

function SingleTower({ disks = 0, heightClass = "h-24", baseWidth = "w-36" }) {
  const step = disks > 6 ? 9 : 14;
  const barHeight = disks > 6 ? "h-2" : "h-3.5";

  return (
    <div
      className={`relative flex ${heightClass} ${baseWidth} flex-col-reverse items-center`}
    >
      <div className="h-1.5 w-full rounded-full bg-slate-300/75" />
      <div className="absolute bottom-1.5 h-full w-1.5 rounded-t-full bg-slate-300/65" />

      <div className="relative z-10 mb-1 flex flex-col-reverse items-center gap-0.5">
        {Array.from({ length: disks }).map((_, index) => {
          const widthPx = Math.max(24, 118 - index * step);
          const color = STACK_COLORS[index % STACK_COLORS.length];
          return (
            <div
              key={index}
              className={`${barHeight} rounded-full shadow-sm ${color}`}
              style={{ width: `${widthPx}px` }}
            />
          );
        })}
      </div>
    </div>
  );
}

export function HeroTowersGraphic() {
  return (
    <div className="flex items-end justify-center gap-4 sm:gap-5">
      <SingleTower disks={5} heightClass="h-28" baseWidth="w-32 sm:w-36" />
      <SingleTower disks={0} heightClass="h-28" baseWidth="w-28 sm:w-32" />
      <SingleTower disks={0} heightClass="h-28" baseWidth="w-28 sm:w-32" />
    </div>
  );
}

export function LevelTowerGraphic({ disks }) {
  return (
    <div className="flex items-end justify-center py-2">
      <SingleTower disks={disks} heightClass="h-24" baseWidth="w-40" />
    </div>
  );
}
