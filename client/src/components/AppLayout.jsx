import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Footer from "./Footer";

const links = [
  { to: "/dashboard", label: "Dashboard", icon: "⌂" },
  { to: "/game", label: "Play Game", icon: "♟" },
  { to: "/leaderboard", label: "Leaderboard", icon: "🏆" },
  { to: "/profile", label: "My Profile", icon: "♙" },
  { to: "/settings", label: "Settings", icon: "⚙" },
];

export default function AppLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <div className="app-layout">
      <aside className={`sidebar ${menuOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <span className="brand-icon">♜</span>
          <span>Tower<span className="brand-accent">Master</span></span>
        </div>

        <p className="nav-heading">MENU</p>

        <nav className="sidebar-nav">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}
            >
              <span className="nav-icon">{link.icon}</span>
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="user-card">
            <div className="avatar">{user?.name?.charAt(0).toUpperCase()}</div>
            <div className="user-info">
              <strong>{user?.name}</strong>
              <small>Player account</small>
            </div>
          </div>

          <button className="logout-button" onClick={handleLogout}>
            ↪ Sign out
          </button>
        </div>
      </aside>

      {menuOpen && (
        <button
          className="sidebar-overlay"
          onClick={() => setMenuOpen(false)}
          aria-label="Close navigation"
        />
      )}

      <div className="main-area">
        <header className="topbar">
          <button
            className="menu-toggle"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle navigation"
          >
            ☰
          </button>
          <span className="topbar-title">Tower of Hanoi</span>
          <div className="topbar-user">
            Welcome, <strong>{user?.name}</strong>
          </div>
        </header>

        <main className="page-content">
          <Outlet />
        </main>

        <Footer />
      </div>
    </div>
  );
}
