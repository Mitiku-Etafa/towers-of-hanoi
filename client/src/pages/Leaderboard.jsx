import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getLeaderboard } from "../api/leaderboardApi";
import Loading from "../components/common/Loading";
import { useAuth } from "../context/AuthContext";

const RANK_BADGE = {
  0: "bg-amber-400 text-slate-950",
  1: "bg-slate-200 text-slate-900",
  2: "bg-orange-400 text-slate-950",
};

export default function Leaderboard() {
  const { user } = useAuth();
  const [scores, setScores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadLeaderboard() {
      try {
        setError("");
        const data = await getLeaderboard();
        setScores(Array.isArray(data) ? data : []);
      } catch (err) {
        setError(
          err.response?.data?.detail || "Failed to load leaderboard scores."
        );
      } finally {
        setLoading(false);
      }
    }

    loadLeaderboard();
  }, []);

  if (loading) {
    return <Loading />;
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white sm:text-3xl">
            Leaderboard
          </h1>
          <p className="mt-1 text-sm text-indigo-200/75">
            Top 10 runs ranked by move efficiency.
          </p>
        </div>

        <Link
          to="/game"
          className="inline-flex items-center justify-center rounded-xl bg-amber-400 px-5 py-2.5 text-sm font-bold text-slate-950 shadow-md transition hover:bg-amber-300"
        >
          ▶ Play Game
        </Link>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-400/30 bg-rose-500/15 px-4 py-3 text-sm font-medium text-rose-200">
          {error}
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-indigo-400/15 bg-[#18143a]/90 shadow-xl">
        {scores.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-base font-semibold text-white">No scores yet</p>
            <p className="mt-1 text-sm text-indigo-200/70">
              Complete a game to appear on the leaderboard.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-indigo-400/15 bg-[#221c4d]/70 text-xs font-semibold uppercase tracking-wider text-indigo-200/70">
                <tr>
                  <th className="px-6 py-3.5">Rank</th>
                  <th className="px-6 py-3.5">Player</th>
                  <th className="px-6 py-3.5">Disks</th>
                  <th className="px-6 py-3.5">Moves</th>
                  <th className="px-6 py-3.5">Optimal</th>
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
                      <td className="px-6 py-4 font-semibold text-white">
                        {playerName}
                      </td>
                      <td className="px-6 py-4 text-indigo-200/75">
                        {score.disk_count} disks
                      </td>
                      <td className="px-6 py-4 font-medium text-white tabular-nums">
                        {score.moves_taken}
                      </td>
                      <td className="px-6 py-4 text-indigo-200/70 tabular-nums">
                        {score.optimal_moves}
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
