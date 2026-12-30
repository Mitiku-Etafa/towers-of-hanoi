import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export function Game() {
  return (
    <div className="content-card">
      <p className="eyebrow">PUZZLE CHALLENGE</p>
      <h1>Tower of Hanoi</h1>
      <p>Your interactive game board will be available here.</p>
      <div className="empty-state">♜</div>
      <p>Get ready to test your strategy!</p>
    </div>
  );
}

export function Profile() {
  const { user } = useAuth();

  return (
    <div className="content-card">
      <p className="eyebrow">YOUR ACCOUNT</p>
      <h1>My Profile</h1>
      <div className="profile-avatar">{user?.name?.charAt(0).toUpperCase()}</div>
      <h2>{user?.name}</h2>
      <p>{user?.email}</p>
      <Link to="/settings" className="text-link">Account settings →</Link>
    </div>
  );
}

export function Leaderboard() {
  return (
    <div className="content-card">
      <p className="eyebrow">TOP PLAYERS</p>
      <h1>Leaderboard 🏆</h1>
      <div className="empty-state">🏆</div>
      <p>No player scores yet. Be the first to complete a game!</p>
    </div>
  );
}

export function Settings() {
  return (
    <div className="content-card">
      <p className="eyebrow">PREFERENCES</p>
      <h1>Settings</h1>
      <p>Manage your account preferences here.</p>
      <Link to="/profile" className="text-link">View your profile →</Link>
    </div>
  );
}
