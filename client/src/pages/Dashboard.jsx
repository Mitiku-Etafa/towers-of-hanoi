import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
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
    optimal: 31,
    description: "Full strategy. One slip costs you.",
    buttonText: "Play Hard",
    buttonClass:
      "from-fuchsia-500 to-purple-600 text-white hover:from-fuchsia-400 hover:to-purple-500",
  },
];

const HOW_TO_PLAY = [
  "Click a tower to pick up its top disk, then click where to drop it.",
  "Move one disk at a time. Never put a larger disk on a smaller one.",
  "Move the whole stack from Tower A to Tower C. A perfect game takes 2ⁿ − 1 moves.",
];

const RANK_STYLE = {
  0: "bg-amber-400 text-slate-950",
  1: "bg-slate-200 text-slate-900",
  2: "bg-orange-400 text-slate-950",
};

export default function Dashboard() {
  const { user } = useAuth();
  const [topScores, setTopScores] = useState([]);
  const [scoresLoading, setScoresLoading] = useState(true);

  useEffect(() => {
    async function loadScores() {
      try {
        const data = await getLeaderboard();
        setTopScores(Array.isArray(data) ? data.slice(0, 5) : []);
      } catch {
        setTopScores([]);
      } finally {
        setScoresLoading(false);
      }
    }

    loadScores();
  }, []);

  const displayName = user?.username || "Player";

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

      {/* Choose your level */}
      <section>
        <h2 className="mb-4 text-xl font-bold text-white">Choose your level</h2>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {LEVELS.map((level) => (
            <div
              key={level.disks}
              className="flex flex-col justify-between rounded-2xl border border-indigo-400/15 bg-[#18143a]/90 p-6 shadow-lg transition hover:border-indigo-400/35"
            >
              <div>
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-bold text-white">
                    {level.title}
                  </h3>
                  <div className="flex items-center gap-1 text-sm">
                    {[1, 2, 3].map((star) => (
                      <span
                        key={star}
                        className={
                          star <= level.stars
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

                <p className="text-sm text-indigo-200/75">
                  {level.description}
                </p>
                <p className="mt-1 text-sm text-indigo-200/75">
                  {level.disks} disks, best is{" "}
                  <strong className="font-semibold text-white">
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
      </section>

      {/* Bottom grid: How to play + Top scores */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-indigo-400/15 bg-[#18143a]/90 p-6 shadow-lg lg:col-span-5">
          <h2 className="text-lg font-bold text-white">How to play</h2>

          <ol className="mt-5 space-y-4">
            {HOW_TO_PLAY.map((step, index) => (
              <li key={index} className="flex items-start gap-3.5 text-sm">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-indigo-500/40 text-xs font-bold text-indigo-100">
                  {index + 1}
                </span>
                <span className="leading-relaxed text-indigo-100/80">
                  {step}
                </span>
              </li>
            ))}
          </ol>
        </div>

        <div className="rounded-2xl border border-indigo-400/15 bg-[#18143a]/90 p-6 shadow-lg lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-white">Top scores</h2>
            <Link
              to="/leaderboard"
              className="text-sm font-semibold text-amber-400 transition hover:text-amber-300"
            >
              See all
            </Link>
          </div>

          {scoresLoading ? (
            <p className="mt-5 text-sm text-indigo-200/70">
              Loading scores...
            </p>
          ) : topScores.length === 0 ? (
            <p className="mt-5 text-sm text-indigo-200/70">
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
                    className="flex items-center justify-between rounded-xl border border-indigo-300/10 bg-[#221c4d]/80 px-4 py-2.5 text-sm"
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${
                          RANK_STYLE[index] || "bg-indigo-500/40 text-indigo-100"
                        }`}
                      >
                        {index + 1}
                      </span>
                      <span className="font-semibold text-white">
                        {playerName}
                      </span>
                      <span className="text-xs text-indigo-200/60">
                        {score.disk_count} disks
                      </span>
                    </div>

                    <div className="flex items-center gap-3 tabular-nums">
                      <span className="text-indigo-100/80">
                        {score.moves_taken}/{score.optimal_moves}
                      </span>
                      <span className="rounded-full bg-teal-400/20 px-2.5 py-0.5 text-xs font-semibold text-teal-300">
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
