export default function Footer() {
  return (
    <footer className="theme-footer border-t border-indigo-400/15 bg-[#0f0c29]/80">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-4 text-xs text-indigo-200/60 theme-text-secondary sm:flex-row sm:px-6">
        <span>Towers of Hanoi</span>
        <span>Solve in minimum moves (2ⁿ − 1)</span>
      </div>
    </footer>
  );
}
