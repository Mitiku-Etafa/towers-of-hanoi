import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import Sidebar from "./Sidebar";

const navLinkClass = ({ isActive }) =>
  `px-3.5 py-2 rounded-xl text-sm font-medium transition-all ${
    isActive
      ? "bg-indigo-500/30 text-white border border-indigo-400/30 shadow-xs"
      : "text-indigo-200/80 hover:text-white hover:bg-white/10 theme-text-secondary"
  }`;

export default function Navbar() {
  const navigate = useNavigate();
  const { user, setUser } = useAuth();
  const { theme, toggleTheme, highContrast, toggleHighContrast, muted, toggleMute } =
    useTheme();
  const [menuOpen, setMenuOpen] = useState(false);

  const links = user
    ? [
        { to: "/dashboard", label: "Dashboard" },
        { to: "/game", label: "Play Game" },
        { to: "/leaderboard", label: "Leaderboard" },
        { to: "/profile", label: "Profile" },
      ]
    : [
        { to: "/leaderboard", label: "Leaderboard" },
        { to: "/", label: "Login" },
        { to: "/register", label: "Register" },
      ];

  const logout = () => {
    localStorage.removeItem("token");
    setUser(null);
    navigate("/");
  };

  return (
    <>
      <header className="theme-header sticky top-0 z-30 border-b border-indigo-400/15 bg-[#0f0c29]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              className="rounded-lg p-2 text-indigo-200 hover:bg-white/10 hover:text-white md:hidden cursor-pointer"
              aria-label="Open menu"
            >
              ☰
            </button>

            <Link
              to={user ? "/dashboard" : "/"}
              className="flex items-center gap-2.5 text-white theme-text-primary"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 text-sm font-extrabold text-white shadow-md ring-1 ring-white/20">
                TH
              </span>
              <span className="text-lg font-bold tracking-tight">
                Towers of <span className="text-amber-400">Hanoi</span>
              </span>
            </Link>
          </div>

          <nav className="hidden items-center gap-1.5 md:flex" aria-label="Main navigation">
            {links.map((link) => (
              <NavLink key={link.to} to={link.to} className={navLinkClass}>
                {link.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleMute}
              title={muted ? "Unmute sound effects" : "Mute sound effects"}
              aria-label={muted ? "Unmute sound effects" : "Mute sound effects"}
              className="rounded-xl border border-indigo-400/20 bg-white/5 px-2.5 py-2 text-xs font-semibold transition hover:bg-white/15 cursor-pointer"
            >
              {muted ? "🔇" : "🔊"}
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              title={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
              aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
              className="rounded-xl border border-indigo-400/20 bg-white/5 px-2.5 py-2 text-xs font-semibold transition hover:bg-white/15 cursor-pointer"
            >
              {theme === "dark" ? "☀️" : "🌙"}
            </button>

            <button
              type="button"
              onClick={toggleHighContrast}
              title="Toggle high-contrast mode"
              aria-label="Toggle high-contrast mode"
              aria-pressed={highContrast}
              className={`hidden rounded-xl border px-2.5 py-2 text-xs font-semibold transition sm:inline-flex cursor-pointer ${
                highContrast
                  ? "border-amber-400 bg-amber-400/20 text-amber-300"
                  : "border-indigo-400/20 bg-white/5 hover:bg-white/15"
              }`}
            >
              HC
            </button>

            {user && (
              <>
                <Link
                  to="/profile"
                  className="hidden items-center gap-2 rounded-xl border border-indigo-400/20 bg-white/5 px-3 py-1.5 transition hover:bg-white/10 lg:flex"
                >
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-400 text-xs font-bold uppercase text-slate-950">
                    {user.username?.charAt(0) || "U"}
                  </span>
                  <span className="text-sm font-medium text-white theme-text-primary">
                    {user.username}
                  </span>
                </Link>

                <button
                  type="button"
                  onClick={logout}
                  className="rounded-xl border border-indigo-400/25 bg-white/5 px-3.5 py-2 text-sm font-semibold text-indigo-100 theme-text-primary transition hover:bg-white/15 cursor-pointer"
                >
                  Logout
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      <Sidebar
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        links={links}
        user={user}
        onLogout={logout}
      />
    </>
  );
}
