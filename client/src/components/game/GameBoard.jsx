import Tower from "./Tower";

export default function GameBoard({ towers, selectedTower, onTowerClick }) {
  return (
    <div className="w-full rounded-2xl border border-indigo-400/15 bg-[#18143a]/90 p-5 shadow-xl sm:p-8">
      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {towers.map((tower, index) => (
          <Tower
            key={index}
            tower={tower}
            index={index}
            selected={selectedTower === index}
            onSelect={onTowerClick}
          />
        ))}
      </div>
    </div>
  );
}
