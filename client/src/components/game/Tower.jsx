import { useDroppable } from "@dnd-kit/core";
import Disk from "./Disk";

const TOWER_LABELS = ["Tower A", "Tower B", "Tower C"];

export default function Tower({
  tower,
  index,
  maxDisks = 5,
  selected = false,
  canDrag = true,
  activeDrag = null,
  invalidShake = false,
  aiHighlight = null,
  hintHighlight = null,
  onSelect,
}) {
  const { isOver, setNodeRef } = useDroppable({
    id: `tower-${index}`,
    data: { towerIndex: index },
  });

  const isSourceOfDrag = activeDrag?.towerIndex === index;
  const topDisk = tower[tower.length - 1];
  const canAcceptDrop =
    activeDrag !== null &&
    !isSourceOfDrag &&
    (tower.length === 0 || activeDrag.disk < topDisk);
  const isInvalidHover =
    isOver && activeDrag !== null && !isSourceOfDrag && !canAcceptDrop;

  const isAiSource = aiHighlight?.source === index;
  const isAiDestination = aiHighlight?.destination === index;

  const isHintSource = hintHighlight?.source === index;
  const isHintDestination = hintHighlight?.destination === index;

  let containerStateClass =
    "border-indigo-400/15 bg-[#151136] hover:border-indigo-400/45 hover:bg-[#1b1644]";

  if (invalidShake || isInvalidHover) {
    containerStateClass =
      "border-rose-400 bg-rose-500/15 ring-4 ring-rose-400/20";
  } else if (isOver && canAcceptDrop) {
    containerStateClass =
      "border-emerald-400 bg-emerald-500/15 ring-4 ring-emerald-400/20 shadow-lg";
  } else if (isAiDestination || isHintDestination) {
    containerStateClass =
      "border-cyan-400 bg-cyan-500/15 ring-4 ring-cyan-400/25 shadow-lg";
  } else if (selected || isAiSource || isHintSource) {
    containerStateClass =
      "border-amber-400 bg-[#251f54] ring-4 ring-amber-400/25 shadow-lg";
  }

  return (
    <div
      ref={setNodeRef}
      role="button"
      tabIndex={0}
      onClick={() => onSelect(index)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect(index);
        }
      }}
      aria-label={`${TOWER_LABELS[index] || `Tower ${index + 1}`} (${tower.length} disks)`}
      className={`group relative flex h-56 w-full flex-col items-center justify-end rounded-2xl border-2 p-3 transition-all duration-200 cursor-pointer focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-400 sm:h-64 sm:p-4 md:h-72 ${containerStateClass} ${
        invalidShake ? "animate-shake" : ""
      }`}
    >
      {(isHintSource || isHintDestination) && (
        <span
          className={`absolute top-3 right-3 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider shadow-sm ${
            isHintSource
              ? "bg-amber-400 text-slate-950"
              : "bg-cyan-400 text-slate-950"
          }`}
        >
          {isHintSource ? "Source" : "Target"}
        </span>
      )}

      <div className="relative flex w-full flex-1 flex-col-reverse items-center justify-start gap-1 pb-2">
        <div className="absolute bottom-0 h-48 w-2.5 rounded-t-full bg-slate-300/70 transition-colors group-hover:bg-slate-200/80" />
        <div className="absolute bottom-0 h-2.5 w-4/5 rounded-full bg-slate-300/75 transition-colors group-hover:bg-slate-200/85" />

        {tower.map((disk, diskIdx) => {
          const isTop = diskIdx === tower.length - 1;
          return (
            <Disk
              key={disk}
              size={disk}
              towerIndex={index}
              maxDisks={maxDisks}
              isTop={isTop}
              canDrag={canDrag}
              isTopSelected={selected && isTop}
              isAiHighlighted={(isAiSource || isHintSource) && isTop}
            />
          );
        })}
      </div>

      <span
        className={`mt-3 text-xs font-semibold uppercase tracking-wider ${
          isInvalidHover
            ? "text-rose-300"
            : isOver && canAcceptDrop
            ? "text-emerald-300"
            : isAiDestination || isHintDestination
            ? "text-cyan-300"
            : selected || isAiSource || isHintSource
            ? "text-amber-400"
            : "text-indigo-200/70"
        }`}
      >
        {TOWER_LABELS[index] || `Tower ${index + 1}`}
      </span>
    </div>
  );
}
