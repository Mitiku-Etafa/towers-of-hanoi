import { useState } from "react";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { DiskVisual } from "./Disk";
import Tower from "./Tower";

export default function GameBoard({
  towers,
  diskCount = 3,
  selectedTower,
  disabled = false,
  aiHighlight = null,
  hintHighlight = null,
  onTowerClick,
  onMoveDisk,
  onInvalidDrop,
}) {
  const [activeDrag, setActiveDrag] = useState(null);
  const [invalidTower, setInvalidTower] = useState(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 6 },
    }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 120, tolerance: 8 },
    })
  );

  const triggerInvalidShake = (towerIndex, message) => {
    setInvalidTower(towerIndex);
    if (onInvalidDrop) {
      onInvalidDrop(message);
    }
    setTimeout(() => {
      setInvalidTower((prev) => (prev === towerIndex ? null : prev));
    }, 420);
  };

  const handleDragStart = (event) => {
    if (disabled) return;
    const data = event.active.data.current;
    if (data) {
      setActiveDrag(data);
    }
  };

  const handleDragEnd = (event) => {
    const { active, over } = event;
    const sourceData = active.data.current;
    setActiveDrag(null);

    if (!over || !sourceData || disabled) return;

    const sourceIndex = sourceData.towerIndex;
    const destIndex = over.data.current?.towerIndex;

    if (destIndex === undefined || destIndex === sourceIndex) {
      return;
    }

    const destTower = towers[destIndex] || [];
    const destTop = destTower[destTower.length - 1];

    if (destTop !== undefined && sourceData.disk > destTop) {
      triggerInvalidShake(
        destIndex,
        "Cannot place a larger disk on a smaller disk."
      );
      return;
    }

    if (onMoveDisk) {
      onMoveDisk(sourceIndex, destIndex);
    }
  };

  const handleDragCancel = () => {
    setActiveDrag(null);
  };

  return (
    <DndContext
      sensors={sensors}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragCancel={handleDragCancel}
    >
      <div className="theme-card w-full rounded-2xl border border-indigo-400/15 bg-[#18143a]/90 p-3 shadow-xl sm:p-6 md:p-8">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-5">
          {towers.map((tower, index) => (
            <Tower
              key={index}
              tower={tower}
              index={index}
              maxDisks={diskCount}
              selected={selectedTower === index}
              canDrag={!disabled}
              activeDrag={activeDrag}
              invalidShake={invalidTower === index}
              aiHighlight={aiHighlight}
              hintHighlight={hintHighlight}
              onSelect={onTowerClick}
            />
          ))}
        </div>
      </div>

      <DragOverlay
        dropAnimation={{
          duration: 220,
          easing: "cubic-bezier(0.2, 0.8, 0.2, 1)",
        }}
      >
        {activeDrag ? (
          <DiskVisual
            size={activeDrag.disk}
            maxDisks={diskCount}
            isOverlay
          />
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
