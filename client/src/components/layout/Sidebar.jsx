import { NavLink } from "react-router-dom";
import Button from "../common/Button";

export default function Sidebar({ open, onClose, links, user, onLogout }) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 md:hidden">
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-xs"
        onClick={onClose}
      />

      <aside className="relative z-10 flex h-full w-72 flex-col justify-between border-r border-indigo-400/15 bg-[#141036] p-6 shadow-2xl">
        <div>
          <div className="flex items-center justify-between">
            <span className="text-lg font-bold text-white">
              Towers of <span className="text-amber-400">Hanoi</span>
            </span>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-indigo-200 hover:bg-white/10 hover:text-white cursor-pointer"
              aria-label="Close menu"
            >
              ✕
            </button>
          </div>

          <nav className="mt-6 flex flex-col gap-1.5">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                onClick={onClose}
                className={({ isActive }) =>
                  `rounded-xl px-4 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-indigo-500/30 text-white border border-indigo-400/30"
                      : "text-indigo-200/80 hover:bg-white/5 hover:text-white"
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>
        </div>

        {user && (
          <div className="border-t border-indigo-400/15 pt-4">
            <div className="mb-3 flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-500/30 text-sm font-bold uppercase text-amber-300">
                {user.username?.charAt(0) || "U"}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-white">
                  {user.username}
                </p>
                <p className="truncate text-xs text-indigo-200/60">
                  {user.email}
                </p>
              </div>
            </div>

            <Button
              variant="secondary"
              onClick={() => {
                onClose();
                onLogout();
              }}
              className="w-full"
            >
              Logout
            </Button>
          </div>
        )}
      </aside>
    </div>
  );
}
