export default function MoveCounter({ moves }) {
  return (
    <div className="rounded-2xl border border-indigo-400/15 bg-[#18143a]/90 px-4 py-3 shadow-md">
      <p className="text-xs font-medium uppercase tracking-wider text-indigo-200/65">
        Moves
      </p>
      <p className="mt-0.5 text-2xl font-bold text-white tabular-nums">
        {moves}
      </p>
    </div>
  );
}
