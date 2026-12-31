import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Profile() {
  const { user } = useAuth();

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
      <div className="rounded-2xl border border-indigo-400/15 bg-[#18143a]/90 p-6 shadow-xl sm:p-8">
        <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-2xl font-extrabold uppercase text-slate-950 shadow-lg">
            {user?.username?.charAt(0) || "U"}
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-amber-400">
              Player Profile
            </p>
            <h1 className="mt-1 text-2xl font-bold text-white">
              {user?.username || "Player"}
            </h1>
            <p className="mt-0.5 text-sm text-indigo-200/75">{user?.email}</p>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 border-t border-indigo-400/15 pt-6 sm:grid-cols-2">
          <div className="rounded-xl border border-indigo-300/10 bg-[#221c4d]/80 p-4">
            <p className="text-xs font-medium uppercase tracking-wider text-indigo-200/60">
              Username
            </p>
            <p className="mt-1 font-semibold text-white">{user?.username}</p>
          </div>

          <div className="rounded-xl border border-indigo-300/10 bg-[#221c4d]/80 p-4">
            <p className="text-xs font-medium uppercase tracking-wider text-indigo-200/60">
              Player ID
            </p>
            <p className="mt-1 font-semibold text-white">#{user?.id}</p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            to="/game"
            className="rounded-xl bg-amber-400 px-5 py-2.5 text-sm font-bold text-slate-950 shadow-md transition hover:bg-amber-300"
          >
            Play a Match
          </Link>
          <Link
            to="/leaderboard"
            className="rounded-xl border border-indigo-400/25 bg-white/5 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
          >
            View Leaderboard
          </Link>
        </div>
      </div>
    </div>
  );
}
