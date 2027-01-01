import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getLeaderboard } from "../api/leaderboardApi";
import { TableSkeleton } from "../components/common/Skeleton";
import { useAuth } from "../context/AuthContext";

const RANK_BADGE = {
  0: "bg-amber-400 text-slate-950",
  1: "bg-slate-200 text-slate-900",
  2: "bg-orange-400 text-slate-950",
};

const PERIODS = [
  { id: "all", label: "All Time" },
  { id: "daily", label: "Daily" },
  { id: "weekly", label: "Weekly" },
  { id: "monthly", label: "Monthly" },
];

export default function Leaderboard() {
  const { user } = useAuth();
  const [scope, setScope] = useState("global");
  const [period, setPeriod] = useState("all");
  const [diskFilter, setDiskFilter] = useState("");
  const [scores, setScores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadLeaderboard() {
      setLoading(true);
      try {
        setError("");
        const data = await getLeaderboard({
          scope,
          period,
          diskCount: diskFilter ? Number(diskFilter) : null,
          limit: 20,
        });
        setScores(Array.isArray(data) ? data : []);
      } catch (err) {
        setError(
          err.response?.data?.detail || "Failed to load leaderboard scores."
        );
        setScores([]);
      } finally {
        setLoading(false);
      }
    }

    loadLeaderboard();
  }, [scope, period, diskFilter]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white theme-text-primary sm:text-3xl">
            Leaderboard
          </h1>
          <p className="mt-1 text-sm text-indigo-200/75 theme-text-secondary">
            Rankings ordered by move efficiency and completion time.
          </p>
        </div>

        <Link
          to="/game"
          className="inline-flex items-center justify-center rounded-xl bg-amber-400 px-5 py-2.5 text-sm font-bold text-slate-950 shadow-md transition hover:bg-amber-300"
        >
          ▶ Play Game
        </Link>
      </div>

      {/* Filters */}
      <div className="theme-card flex flex-col gap-3 rounded-2xl border border-indigo-400/15 bg-[#18143a]/90 p-4 shadow-md md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setScope("global")}
            className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition cursor-pointer ${
              scope === "global"
                ? "bg-amber-400 text-slate-950"
                : "border border-indigo-300/20 bg-[#221c4d]/80 text-indigo-100 hover:bg-[#2c2563]"
            }`}
          >
            🌍 Global
          </button>

          {user && (
            <button
              type="button"
              onClick={() => setScope("personal")}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition cursor-pointer ${
                scope === "personal"
                  ? "bg-amber-400 text-slate-950"
                  : "border border-indigo-300/20 bg-[#221c4d]/80 text-indigo-100 hover:bg-[#2c2563]"
              }`}
            >
              👤 Personal Best
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {PERIODS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setPeriod(p.id)}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                period === p.id
                  ? "bg-indigo-500 text-white"
                  : "border border-indigo-300/20 bg-[#221c4d]/80 text-indigo-200 hover:text-white"
              }`}
            >
              {p.label}
            </button>
          ))}

          <select
            value={diskFilter}
            onChange={(e) => setDiskFilter(e.target.value)}
            aria-label="Filter by difficulty"
            className="rounded-xl border border-indigo-300/20 bg-[#221c4d] px-3 py-1.5 text-xs font-semibold text-white focus:border-amber-400 focus:outline-none"
          >
            <option value="">All Difficulties</option>
            {[3, 4, 5, 6, 7, 8, 9, 10].map((d) => (
              <option key={d} value={d}>
                {d} Disks
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-400/30 bg-rose-500/15 px-4 py-3 text-sm font-medium text-rose-200">
          {error}
        </div>
      )}

      <div className="theme-card overflow-hidden rounded-2xl border border-indigo-400/15 bg-[#18143a]/90 shadow-xl">
        {loading ? (
          <TableSkeleton rows={6} />
        ) : scores.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-base font-semibold text-white theme-text-primary">
              No scores match these filters
            </p>
            <p className="mt-1 text-sm text-indigo-200/70 theme-text-secondary">
              Complete a puzzle to appear on this leaderboard.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="theme-card-muted border-b border-indigo-400/15 bg-[#221c4d]/70 text-xs font-semibold uppercase tracking-wider text-indigo-200/70 theme-text-secondary">
                <tr>
                  <th className="px-6 py-3.5">Rank</th>
                  <th className="px-6 py-3.5">Player</th>
                  <th className="px-6 py-3.5">Disks</th>
                  <th className="px-6 py-3.5">Moves</th>
                  <th className="px-6 py-3.5">Optimal</th>
                  <th className="px-6 py-3.5">Time</th>
                  <th className="px-6 py-3.5">Efficiency</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-indigo-400/10">
                {scores.map((score, index) => {
                  const playerName =
                    score.username ||
                    (score.user_id === user?.id
                      ? user.username
                      : `Player #${score.user_id}`);

                  return (
                    <tr
                      key={score.id}
                      className="transition-colors hover:bg-[#221c4d]/60"
                    >
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${
                            RANK_BADGE[index] ||
                            "bg-indigo-500/40 text-indigo-100"
                          }`}
                        >
                          {index + 1}
                        </span>
                      </td>
                      <td className="px-6 py-4 font-semibold text-white theme-text-primary">
                        {playerName}
                      </td>
                      <td className="px-6 py-4 text-indigo-200/75 theme-text-secondary">
                        {score.disk_count} disks
                      </td>
                      <td className="px-6 py-4 font-medium text-white theme-text-primary tabular-nums">
                        {score.moves_taken}
                      </td>
                      <td className="px-6 py-4 text-indigo-200/70 theme-text-secondary tabular-nums">
                        {score.optimal_moves}
                      </td>
                      <td className="px-6 py-4 text-indigo-200/75 theme-text-secondary tabular-nums">
                        {score.duration}s
                      </td>
                      <td className="px-6 py-4">
                        <span className="inline-flex rounded-full bg-teal-400/20 px-2.5 py-1 text-xs font-semibold text-teal-300 tabular-nums">
                          {Number(score.efficiency).toFixed(1)}%
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
