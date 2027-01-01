import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Link } from "react-router-dom";
import { getAchievements, updateProfile } from "../api/authApi";
import { getUserStats } from "../api/gameApi";
import Button from "../components/common/Button";
import Input from "../components/common/Input";
import { useAuth } from "../context/AuthContext";

function formatTime(seconds) {
  if (seconds === null || seconds === undefined) return "—";
  if (seconds < 60) return `${seconds}s`;
  const mins = Math.floor(seconds / 60);
  const secs = String(seconds % 60).padStart(2, "0");
  return `${mins}:${secs}`;
}

export default function Profile() {
  const { user, setUser } = useAuth();
  const [stats, setStats] = useState(null);
  const [achievements, setAchievements] = useState([]);
  const [username, setUsername] = useState(user?.username || "");
  const [password, setPassword] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setUsername(user?.username || "");
  }, [user?.username]);

  useEffect(() => {
    async function loadProfileExtras() {
      const [statsRes, achRes] = await Promise.allSettled([
        getUserStats(),
        getAchievements(),
      ]);

      if (statsRes.status === "fulfilled") {
        setStats(statsRes.value);
      }
      if (achRes.status === "fulfilled") {
        setAchievements(Array.isArray(achRes.value) ? achRes.value : []);
      }
    }

    loadProfileExtras();
  }, []);

  async function handleSaveSettings(e) {
    e.preventDefault();
    const payload = {};
    if (username.trim() && username.trim() !== user?.username) {
      payload.username = username.trim();
    }
    if (password.trim()) {
      payload.password = password;
    }

    if (Object.keys(payload).length === 0) {
      toast("No changes to save.");
      return;
    }

    setSaving(true);
    try {
      const updated = await updateProfile(payload);
      setUser(updated);
      setPassword("");
      toast.success("Profile settings updated!");
    } catch (err) {
      toast.error(err.response?.data?.detail || "Could not update profile.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6">
      {/* Header Card */}
      <div className="theme-card rounded-2xl border border-indigo-400/15 bg-[#18143a]/90 p-6 shadow-xl sm:p-8">
        <div className="flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
          <div className="flex items-center gap-5">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-2xl font-extrabold uppercase text-slate-950 shadow-lg">
              {user?.username?.charAt(0) || "U"}
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-amber-400">
                Player Profile
              </p>
              <h1 className="mt-1 text-2xl font-bold text-white theme-text-primary">
                {user?.username || "Player"}
              </h1>
              <p className="mt-0.5 text-sm text-indigo-200/75 theme-text-secondary">
                {user?.email}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              to="/game"
              className="rounded-xl bg-amber-400 px-5 py-2.5 text-sm font-bold text-slate-950 shadow-md transition hover:bg-amber-300"
            >
              Play a Match
            </Link>
            <Link
              to="/leaderboard"
              className="rounded-xl border border-indigo-400/25 bg-white/5 px-5 py-2.5 text-sm font-semibold text-white theme-text-primary transition hover:bg-white/10"
            >
              Leaderboard
            </Link>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-4 border-t border-indigo-400/15 pt-6 sm:grid-cols-4">
          <div className="theme-card-muted rounded-xl border border-indigo-300/10 bg-[#221c4d]/80 p-4">
            <p className="text-xs font-medium uppercase tracking-wider text-indigo-200/60 theme-text-secondary">
              Total Games
            </p>
            <p className="mt-1 text-2xl font-bold text-white theme-text-primary">
              {stats ? stats.games_played : "—"}
            </p>
          </div>

          <div className="theme-card-muted rounded-xl border border-indigo-300/10 bg-[#221c4d]/80 p-4">
            <p className="text-xs font-medium uppercase tracking-wider text-indigo-200/60 theme-text-secondary">
              Games Won
            </p>
            <p className="mt-1 text-2xl font-bold text-emerald-400">
              {stats ? stats.games_won : "—"}
            </p>
          </div>

          <div className="theme-card-muted rounded-xl border border-indigo-300/10 bg-[#221c4d]/80 p-4">
            <p className="text-xs font-medium uppercase tracking-wider text-indigo-200/60 theme-text-secondary">
              Best Score
            </p>
            <p className="mt-1 text-2xl font-bold text-amber-400">
              {stats?.best_score !== null && stats?.best_score !== undefined
                ? `${stats.best_score}%`
                : "—"}
            </p>
          </div>

          <div className="theme-card-muted rounded-xl border border-indigo-300/10 bg-[#221c4d]/80 p-4">
            <p className="text-xs font-medium uppercase tracking-wider text-indigo-200/60 theme-text-secondary">
              Best Time
            </p>
            <p className="mt-1 text-2xl font-bold text-cyan-300">
              {stats ? formatTime(stats.best_time) : "—"}
            </p>
          </div>
        </div>
      </div>

      {/* Achievements */}
      <div className="theme-card rounded-2xl border border-indigo-400/15 bg-[#18143a]/90 p-6 shadow-xl">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-white theme-text-primary">
            Achievements
          </h2>
          <span className="text-xs font-semibold text-amber-400">
            {achievements.filter((a) => a.unlocked).length} /{" "}
            {achievements.length} unlocked
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {achievements.map((badge) => (
            <div
              key={badge.id}
              className={`rounded-xl border p-4 transition ${
                badge.unlocked
                  ? "border-amber-400/40 bg-amber-400/10"
                  : "theme-card-muted border-indigo-300/10 bg-[#141033] opacity-60"
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="text-2xl">{badge.icon}</span>
                <div>
                  <p className="text-sm font-bold text-white theme-text-primary">
                    {badge.title}
                  </p>
                  <p className="text-xs text-indigo-200/70 theme-text-secondary">
                    {badge.description}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Account Settings */}
      <div className="theme-card rounded-2xl border border-indigo-400/15 bg-[#18143a]/90 p-6 shadow-xl">
        <h2 className="text-lg font-bold text-white theme-text-primary">
          Account Settings
        </h2>
        <p className="mt-1 text-xs text-indigo-200/70 theme-text-secondary">
          Update your display username or password.
        </p>

        <form
          onSubmit={handleSaveSettings}
          className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2"
        >
          <Input
            label="Username"
            name="username"
            minLength={3}
            maxLength={50}
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />

          <Input
            label="New Password (optional)"
            name="password"
            type="password"
            minLength={8}
            maxLength={128}
            placeholder="Leave blank to keep current"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <div className="sm:col-span-2">
            <Button type="submit" disabled={saving}>
              {saving ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
