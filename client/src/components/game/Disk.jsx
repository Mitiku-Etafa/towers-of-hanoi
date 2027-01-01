import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";

const DISK_COLORS = {
  1: "bg-rose-400",
  2: "bg-orange-400",
  3: "bg-yellow-400",
  4: "bg-emerald-400",
  5: "bg-sky-400",
  6: "bg-indigo-400",
  7: "bg-violet-400",
  8: "bg-fuchsia-400",
  9: "bg-pink-400",
  10: "bg-teal-400",
};

export function DiskVisual({
  size,
  maxDisks = 5,
  isTopSelected = false,
  isAiHighlighted = false,
  isDragging = false,
  isDraggable = false,
  isOverlay = false,
}) {
  const colorClass = DISK_COLORS[size] || "bg-sky-400";
  const widthPct = Math.min(
    94,
    Math.max(26, 20 + (size / Math.max(maxDisks, 3)) * 72)
  );
  const heightClass = maxDisks > 7 ? "h-4.5 text-[11px]" : "h-6 text-xs";

  return (
    <div
      className={`relative z-10 flex items-center justify-center rounded-full font-extrabold text-slate-950 shadow-md select-none transition-all duration-200 ${heightClass} ${colorClass} ${
        isTopSelected ? "-translate-y-1.5 ring-4 ring-amber-300/80" : ""
      } ${
        isAiHighlighted
          ? "-translate-y-2 ring-4 ring-cyan-300 shadow-lg shadow-cyan-500/30"
          : ""
      } ${isDragging ? "opacity-25 scale-95" : ""} ${
        isOverlay ? "scale-105 shadow-2xl ring-2 ring-white/50 cursor-grabbing" : ""
      } ${
        !isOverlay && isDraggable ? "cursor-grab active:cursor-grabbing touch-none" : ""
      }`}
      style={{
        width: isOverlay ? `${Math.min(240, 56 + size * 18)}px` : `${widthPct}%`,
      }}
    >
      {size}
    </div>
  );
}

export default function Disk({
  size,
  towerIndex,
  maxDisks = 5,
  isTop = false,
  canDrag = false,
  isTopSelected = false,
  isAiHighlighted = false,
}) {
  const draggableEnabled = isTop && canDrag;
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({
      id: `disk-${size}`,
      data: {
        disk: size,
        towerIndex,
      },
      disabled: !draggableEnabled,
    });

  const style = transform
    ? {
        transform: CSS.Translate.toString(transform),
      }
    : undefined;

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...(draggableEnabled ? listeners : {})}
      {...(draggableEnabled ? attributes : {})}
      className="flex w-full justify-center"
    >
      <DiskVisual
        size={size}
        maxDisks={maxDisks}
        isTopSelected={isTopSelected}
        isAiHighlighted={isAiHighlighted}
        isDragging={isDragging}
        isDraggable={draggableEnabled}
      />
    </div>
  );
}
