import { Component } from "react";

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: "" };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || "An unexpected error occurred.",
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#0d0a24] p-4 text-white">
          <div className="w-full max-w-md rounded-3xl border border-rose-400/30 bg-[#18143a] p-8 text-center shadow-2xl">
            <p className="text-xs font-bold uppercase tracking-widest text-rose-400">
              Something went wrong
            </p>
            <h1 className="mt-2 text-2xl font-bold">
              Unable to render this view
            </h1>
            <p className="mt-2 text-sm text-indigo-200/75">
              {this.state.errorMessage}
            </p>
            <button
              type="button"
              onClick={() => window.location.assign("/dashboard")}
              className="mt-6 rounded-xl bg-amber-400 px-5 py-2.5 text-sm font-bold text-slate-950 shadow-md transition hover:bg-amber-300 cursor-pointer"
            >
              Reload Dashboard
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
