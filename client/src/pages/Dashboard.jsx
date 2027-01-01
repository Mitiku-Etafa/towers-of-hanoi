import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getAchievements } from "../api/authApi";
import {
  deleteGameSession,
  getUserStats,
  listSavedSessions,
} from "../api/gameApi";
import { getLeaderboard } from "../api/leaderboardApi";
import {
  HeroTowersGraphic,
  LevelTowerGraphic,
} from "../components/game/MiniTowerGraphic";
import { useAuth } from "../context/AuthContext";

const LEVELS = [
  {
    disks: 3,
    title: "Easy",
    stars: 1,
    maxStars: 4,
    optimal: 7,
    description: "Warm up and learn the winning pattern.",
    buttonText: "Play Easy",
    buttonClass:
      "from-emerald-400 to-teal-500 text-slate-950 hover:from-emerald-300 hover:to-teal-400",
  },
  {
    disks: 4,
    title: "Medium",
    stars: 2,
    maxStars: 4,
    optimal: 15,
    description: "Plan ahead. Every move starts to matter.",
    buttonText: "Play Medium",
    buttonClass:
      "from-sky-400 to-blue-600 text-white hover:from-sky-300 hover:to-blue-500",
  },
  {
    disks: 5,
    title: "Hard",
    stars: 3,
    maxStars: 4,
    optimal: 31,
    description: "Full strategy. One slip costs you.",
    buttonText: "Play Hard",
    buttonClass:
      "from-fuchsia-500 to-purple-600 text-white hover:from-fuchsia-400 hover:to-purple-500",
  },
  {
    disks: 6,
    title: "Expert",
    stars: 4,
    maxStars: 4,
    optimal: 63,
    description: "Deep recursion mastery under pressure.",
    buttonText: "Play Expert",
    buttonClass:
      "from-amber-400 to-orange-500 text-slate-950 hover:from-amber-300 hover:to-orange-400",
  },
];

const HOW_TO_PLAY = [
  "Drag the top disk onto a tower or click source then destination tower.",
  "Move one disk at a time. Never put a larger disk on a smaller one.",
  "Move the whole stack from Tower A to Tower C. A perfect game takes 2ⁿ − 1 moves.",
];

const RANK_STYLE = {
  0: "bg-amber-400 text-slate-950",
  1: "bg-slate-200 text-slate-900",
  2: "bg-orange-400 text-slate-950",
};

function formatTime(seconds) {
  if (seconds === null || seconds === undefined) return "—";
  if (seconds < 60) return `${seconds}s`;
  const mins = Math.floor(seconds / 60);
  const secs = String(seconds % 60).padStart(2, "0");
  return `${mins}:${secs}`;
}

export default function Dashboard() {
  const { user } = useAuth();
  const [topScores, setTopScores] = useState([]);
  const [scoresLoading, setScoresLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [savedSessions, setSavedSessions] = useState([]);
  const [recentGames, setRecentGames] = useState([]);
  const [achievements, setAchievements] = useState([]);
  const [customDisks, setCustomDisks] = useState(7);

  useEffect(() => {
    async function loadDashboardData() {
      const [scoresRes, statsRes, inProgressRes, recentRes, achRes] =
        await Promise.allSettled([
          getLeaderboard(),
          getUserStats(),
          listSavedSessions("IN_PROGRESS"),
          listSavedSessions("COMPLETED"),
          getAchievements(),
        ]);

      if (scoresRes.status === "fulfilled") {
        const data = scoresRes.value;
        setTopScores(Array.isArray(data) ? data.slice(0, 5) : []);
      } else {
        setTopScores([]);
      }

      if (statsRes.status === "fulfilled") setStats(statsRes.value);
      if (inProgressRes.status === "fulfilled") {
        setSavedSessions(
          Array.isArray(inProgressRes.value) ? inProgressRes.value : []
        );
      }
      if (recentRes.status === "fulfilled") {
        setRecentGames(
          Array.isArray(recentRes.value) ? recentRes.value.slice(0, 5) : []
        );
      }
      if (achRes.status === "fulfilled") {
        setAchievements(Array.isArray(achRes.value) ? achRes.value : []);
      }

      setScoresLoading(false);
    }

    loadDashboardData();
  }, []);

  async function handleDiscardSaved(sessionId) {
    try {
      await deleteGameSession(sessionId);
      setSavedSessions((prev) => prev.filter((item) => item.id !== sessionId));
    } catch {
      // keep state unchanged if delete fails
    }
  }

  const displayName = user?.username || "Player";
  const customOptimal = 2 ** customDisks - 1;
  const unlockedCount = achievements.filter((a) => a.unlocked).length;

  return (
    <div className="flex flex-col gap-8">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-r from-[#4f46e5] via-[#5b21b6] to-[#6d28d9] p-7 shadow-2xl sm:p-10">
        <div className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
          <div className="max-w-lg">
            <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-5xl sm:leading-tight">
              Ready to play,
              <br />
              {displayName}?
            </h1>
            <p className="mt-3 text-sm text-indigo-100/85 sm:text-base">
              Move the tower, beat the optimal count and climb the leaderboard.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              {savedSessions.length > 0 && (
                <Link
                  to={`/game?sessionId=${savedSessions[0].id}&disks=${savedSessions[0].disk_count}`}
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-400 px-5 py-2.5 text-sm font-bold text-slate-950 shadow-lg transition hover:bg-emerald-300"
                >
                  <span>⏯</span>
                  <span>Continue Game (#{savedSessions[0].id})</span>
                </Link>
              )}

              <Link
                to="/game"
                className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-5 py-2.5 text-sm font-bold text-slate-950 shadow-lg transition hover:bg-amber-300"
              >
                <span>▶</span>
                <span>Quick Play</span>
              </Link>

              <Link
                to="/leaderboard"
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-indigo-500/40 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur-xs transition hover:bg-indigo-500/60"
              >
                <span>🏆</span>
                <span>Leaderboard</span>
              </Link>
            </div>
          </div>

          <div className="w-full lg:w-auto">
            <HeroTowersGraphic />
          </div>
        </div>
      </section>

      {/* Continue Unfinished Games */}
      {savedSessions.length > 0 && (
        <section>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl font-bold text-white theme-text-primary">
              Continue saved games
            </h2>
            <span className="text-xs font-medium text-indigo-200/70 theme-text-secondary">
              Auto-saved after every move
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {savedSessions.slice(0, 6).map((session) => (
              <div
                key={session.id}
                className="theme-card flex flex-col justify-between rounded-2xl border border-emerald-400/25 bg-[#18143a]/90 p-5 shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="rounded-full bg-emerald-400/15 px-2.5 py-0.5 text-xs font-semibold text-emerald-400">
                      Session #{session.id}
                    </span>
                    <span className="text-xs font-medium text-indigo-200/65 theme-text-secondary">
                      {session.disk_count} disks
                    </span>
                  </div>

                  <div className="theme-card-muted mt-3 grid grid-cols-3 gap-2 rounded-xl bg-[#221c4d]/80 p-3 text-center text-xs">
                    <div>
                      <p className="text-indigo-200/60 theme-text-secondary">
                        Moves
                      </p>
                      <p className="mt-0.5 font-bold text-white theme-text-primary tabular-nums">
                        {session.move_count}
                      </p>
                    </div>
                    <div>
                      <p className="text-indigo-200/60 theme-text-secondary">
                        Remaining
                      </p>
                      <p className="mt-0.5 font-bold text-cyan-400 tabular-nums">
                        {session.remaining_optimal_moves}
                      </p>
                    </div>
                    <div>
                      <p className="text-indigo-200/60 theme-text-secondary">
                        Time
                      </p>
                      <p className="mt-0.5 font-bold text-white theme-text-primary tabular-nums">
                        {formatTime(session.elapsed_time)}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-2">
                  <Link
                    to={`/game?sessionId=${session.id}&disks=${session.disk_count}`}
                    className="flex-1 rounded-xl bg-emerald-400 px-4 py-2 text-center text-xs font-bold text-slate-950 transition hover:bg-emerald-300"
                  >
                    Resume
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleDiscardSaved(session.id)}
                    className="rounded-xl border border-indigo-300/20 bg-[#221c4d] px-3 py-2 text-xs font-semibold text-indigo-200 transition hover:border-rose-400/40 hover:text-rose-200 cursor-pointer"
                  >
                    Discard
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Player Statistics */}
      <section>
        <h2 className="mb-4 text-xl font-bold text-white theme-text-primary">
          Your statistics
        </h2>

        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="theme-card rounded-2xl border border-indigo-400/15 bg-[#18143a]/90 p-5 shadow-md">
            <p className="text-xs font-medium uppercase tracking-wider text-indigo-200/65 theme-text-secondary">
              Games Played
            </p>
            <p className="mt-1 text-3xl font-bold text-white theme-text-primary tabular-nums">
              {stats ? stats.games_played : "—"}
            </p>
          </div>

          <div className="theme-card rounded-2xl border border-indigo-400/15 bg-[#18143a]/90 p-5 shadow-md">
            <p className="text-xs font-medium uppercase tracking-wider text-indigo-200/65 theme-text-secondary">
              Games Won
            </p>
            <p className="mt-1 text-3xl font-bold text-emerald-400 tabular-nums">
              {stats ? stats.games_won : "—"}
            </p>
          </div>

          <div className="theme-card rounded-2xl border border-indigo-400/15 bg-[#18143a]/90 p-5 shadow-md">
            <p className="text-xs font-medium uppercase tracking-wider text-indigo-200/65 theme-text-secondary">
              Best Time
            </p>
            <p className="mt-1 text-3xl font-bold text-cyan-400 tabular-nums">
              {stats ? formatTime(stats.best_time) : "—"}
            </p>
          </div>

          <div className="theme-card rounded-2xl border border-indigo-400/15 bg-[#18143a]/90 p-5 shadow-md">
            <p className="text-xs font-medium uppercase tracking-wider text-indigo-200/65 theme-text-secondary">
              Best Score
            </p>
            <p className="mt-1 text-3xl font-bold text-amber-400 tabular-nums">
              {stats?.best_score !== null && stats?.best_score !== undefined
                ? `${stats.best_score}%`
                : "—"}
            </p>
          </div>
        </div>
      </section>

      {/* Choose your level */}
      <section>
        <h2 className="mb-4 text-xl font-bold text-white theme-text-primary">
          Choose your level
        </h2>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {LEVELS.map((level) => (
            <div
              key={level.disks}
              className="theme-card flex flex-col justify-between rounded-2xl border border-indigo-400/15 bg-[#18143a]/90 p-6 shadow-lg transition hover:border-indigo-400/35"
            >
              <div>
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-bold text-white theme-text-primary">
                    {level.title}
                  </h3>
                  <div className="flex items-center gap-0.5 text-sm">
                    {Array.from({ length: level.maxStars }).map((_, idx) => (
                      <span
                        key={idx}
                        className={
                          idx + 1 <= level.stars
                            ? "text-amber-400"
                            : "text-indigo-400/30"
                        }
                      >
                        ★
                      </span>
                    ))}
                  </div>
                </div>

                <div className="my-5">
                  <LevelTowerGraphic disks={level.disks} />
                </div>

                <p className="text-sm text-indigo-200/75 theme-text-secondary">
                  {level.description}
                </p>
                <p className="mt-1 text-sm text-indigo-200/75 theme-text-secondary">
                  {level.disks} disks, min is{" "}
                  <strong className="font-semibold text-white theme-text-primary">
                    {level.optimal} moves
                  </strong>
                </p>
              </div>

              <Link
                to={`/game?disks=${level.disks}`}
                className={`mt-5 block w-full rounded-xl bg-gradient-to-r py-2.5 text-center text-sm font-bold shadow-md transition ${level.buttonClass}`}
              >
                {level.buttonText}
              </Link>
            </div>
          ))}
        </div>

        {/* Custom Difficulty (3-10 disks) */}
        <div className="theme-card mt-5 flex flex-col gap-4 rounded-2xl border border-indigo-400/20 bg-[#18143a]/90 p-6 shadow-lg md:flex-row md:items-center md:justify-between">
          <div>
            <span className="inline-block rounded-full border border-indigo-400/30 bg-indigo-500/20 px-3 py-0.5 text-xs font-semibold text-indigo-300">
              Custom Challenge (3–10 Disks)
            </span>
            <h3 className="mt-2 text-lg font-bold text-white theme-text-primary">
              {customDisks} Disks — Estimated minimum:{" "}
              <span className="text-amber-400">
                {customOptimal.toLocaleString()} moves
              </span>
            </h3>
            <p className="mt-0.5 text-xs text-indigo-200/70 theme-text-secondary">
              Formula: 2ⁿ − 1 optimal moves. Pick any stack size up to 10 disks.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <input
              type="range"
              min={3}
              max={10}
              value={customDisks}
              onChange={(e) => setCustomDisks(Number(e.target.value))}
              aria-label="Custom disk count"
              className="w-48 accent-amber-400 cursor-pointer"
            />
            <Link
              to={`/game?disks=${customDisks}`}
              className="rounded-xl bg-indigo-600 px-5 py-2.5 text-center text-sm font-bold text-white shadow-md transition hover:bg-indigo-500 whitespace-nowrap"
            >
              Play {customDisks} Disks
            </Link>
          </div>
        </div>
      </section>

      {/* Recent Games & Achievements */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="theme-card rounded-2xl border border-indigo-400/15 bg-[#18143a]/90 p-6 shadow-lg">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-white theme-text-primary">
              Recent completed games
            </h2>
            <Link
              to="/game"
              className="text-sm font-semibold text-amber-400 transition hover:text-amber-300"
            >
              New game
            </Link>
          </div>

          {recentGames.length === 0 ? (
            <p className="mt-4 text-sm text-indigo-200/70 theme-text-secondary">
              No completed runs yet. Finish a game to review or replay it here!
            </p>
          ) : (
            <div className="mt-4 space-y-2.5">
              {recentGames.map((item) => (
                <div
                  key={item.id}
                  className="theme-card-muted flex items-center justify-between rounded-xl border border-indigo-300/10 bg-[#221c4d]/80 px-4 py-2.5 text-sm"
                >
                  <div>
                    <span className="font-semibold text-white theme-text-primary">
                      {item.disk_count} Disks
                    </span>
                    <span className="ml-2 text-xs text-indigo-200/65 theme-text-secondary">
                      {item.move_count} moves • {formatTime(item.elapsed_time)}
                    </span>
                  </div>
                  <Link
                    to={`/game?sessionId=${item.id}&disks=${item.disk_count}`}
                    className="rounded-lg bg-indigo-500/25 px-3 py-1 text-xs font-semibold text-indigo-200 transition hover:bg-indigo-500/45"
                  >
                    Open / Replay
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="theme-card rounded-2xl border border-indigo-400/15 bg-[#18143a]/90 p-6 shadow-lg">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-white theme-text-primary">
              Achievements ({unlockedCount}/{achievements.length})
            </h2>
            <Link
              to="/profile"
              className="text-sm font-semibold text-amber-400 transition hover:text-amber-300"
            >
              Profile
            </Link>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            {achievements.map((badge) => (
              <div
                key={badge.id}
                className={`rounded-xl border p-3 text-center transition ${
                  badge.unlocked
                    ? "border-amber-400/40 bg-amber-400/10"
                    : "theme-card-muted border-indigo-300/10 bg-[#141033] opacity-55"
                }`}
              >
                <span className="text-xl">{badge.icon}</span>
                <p className="mt-1 text-xs font-bold text-white theme-text-primary">
                  {badge.title}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom grid: How to play + Top scores */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="theme-card rounded-2xl border border-indigo-400/15 bg-[#18143a]/90 p-6 shadow-lg lg:col-span-5">
          <h2 className="text-lg font-bold text-white theme-text-primary">
            How to play
          </h2>

          <ol className="mt-5 space-y-4">
            {HOW_TO_PLAY.map((step, index) => (
              <li key={index} className="flex items-start gap-3.5 text-sm">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-indigo-500/40 text-xs font-bold text-indigo-100">
                  {index + 1}
                </span>
                <span className="leading-relaxed text-indigo-100/80 theme-text-secondary">
                  {step}
                </span>
              </li>
            ))}
          </ol>
        </div>

        <div className="theme-card rounded-2xl border border-indigo-400/15 bg-[#18143a]/90 p-6 shadow-lg lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-white theme-text-primary">
              Top scores
            </h2>
            <Link
              to="/leaderboard"
              className="text-sm font-semibold text-amber-400 transition hover:text-amber-300"
            >
              See all
            </Link>
          </div>

          {scoresLoading ? (
            <p className="mt-5 text-sm text-indigo-200/70 theme-text-secondary">
              Loading scores...
            </p>
          ) : topScores.length === 0 ? (
            <p className="mt-5 text-sm text-indigo-200/70 theme-text-secondary">
              No completed games yet. Finish a run to post the first score!
            </p>
          ) : (
            <div className="mt-4 space-y-2.5">
              {topScores.map((score, index) => {
                const playerName =
                  score.username ||
                  (score.user_id === user?.id
                    ? user.username
                    : `Player #${score.user_id}`);

                return (
                  <div
                    key={score.id}
                    className="theme-card-muted flex items-center justify-between rounded-xl border border-indigo-300/10 bg-[#221c4d]/80 px-4 py-2.5 text-sm"
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${
                          RANK_STYLE[index] || "bg-indigo-500/40 text-indigo-100"
                        }`}
                      >
                        {index + 1}
                      </span>
                      <span className="font-semibold text-white theme-text-primary">
                        {playerName}
                      </span>
                      <span className="text-xs text-indigo-200/60 theme-text-secondary">
                        {score.disk_count} disks
                      </span>
                    </div>

                    <div className="flex items-center gap-3 tabular-nums">
                      <span className="text-indigo-100/80 theme-text-secondary">
                        {score.moves_taken}/{score.optimal_moves}
                      </span>
                      <span className="rounded-full bg-teal-400/20 px-2.5 py-0.5 text-xs font-semibold text-teal-400">
                        {Math.round(score.efficiency)}%
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
