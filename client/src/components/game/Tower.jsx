import Disk from "./Disk";

const TOWER_LABELS = ["Tower A", "Tower B", "Tower C"];

export default function Tower({ tower, index, selected, onSelect }) {
  return (
    <button
      type="button"
      onClick={() => onSelect(index)}
      className={`group relative flex h-72 w-full flex-col items-center justify-end rounded-2xl border-2 p-4 transition-all duration-200 cursor-pointer ${
        selected
          ? "border-amber-400 bg-[#251f54] ring-4 ring-amber-400/20 shadow-lg"
          : "border-indigo-400/15 bg-[#151136] hover:border-indigo-400/45 hover:bg-[#1b1644]"
      }`}
    >
      <div className="relative flex w-full flex-1 flex-col-reverse items-center justify-start gap-1.5 pb-2">
        <div className="absolute bottom-0 h-48 w-2.5 rounded-t-full bg-slate-300/70 transition-colors group-hover:bg-slate-200/80" />
        <div className="absolute bottom-0 h-2.5 w-4/5 rounded-full bg-slate-300/75 transition-colors group-hover:bg-slate-200/85" />

        {tower.map((disk, diskIdx) => (
          <Disk
            key={disk}
            size={disk}
            isTopSelected={selected && diskIdx === tower.length - 1}
          />
        ))}
      </div>

      <span
        className={`mt-3 text-xs font-semibold uppercase tracking-wider ${
          selected ? "text-amber-400" : "text-indigo-200/70"
        }`}
      >
        {TOWER_LABELS[index] || `Tower ${index + 1}`}
      </span>
    </button>
  );
}
