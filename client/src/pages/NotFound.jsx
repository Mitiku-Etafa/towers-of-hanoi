import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-[#0d0a24] via-[#120e33] to-[#0b091e] p-4">
      <div className="w-full max-w-md rounded-3xl border border-indigo-400/20 bg-[#18143a]/95 p-8 text-center shadow-2xl">
        <p className="text-sm font-bold uppercase tracking-widest text-amber-400">
          404
        </p>
        <h1 className="mt-1.5 text-2xl font-bold text-white">
          Page not found
        </h1>
        <p className="mt-2 text-sm text-indigo-200/75">
          The page you are looking for does not exist or has been moved.
        </p>
        <Link
          to="/dashboard"
          className="mt-6 inline-block rounded-xl bg-amber-400 px-5 py-2.5 text-sm font-bold text-slate-950 shadow-md transition hover:bg-amber-300"
        >
          Back to Dashboard
        </Link>
      </div>
    </div>
  );
}
