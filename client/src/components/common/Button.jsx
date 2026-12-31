const VARIANTS = {
  primary: "bg-amber-400 hover:bg-amber-300 text-slate-950",
  secondary:
    "bg-[#221c4d] hover:bg-[#2c2563] text-white border border-indigo-300/20",
  accent: "bg-indigo-600 hover:bg-indigo-500 text-white",
};

export default function Button({
    children,
    type = "button",
    variant = "primary",
    className = "",
    ...props
}) {
  return (
    <button
      type={type}
      className={`px-5 py-2.5 rounded-xl font-semibold shadow-md active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed transition-all duration-200 cursor-pointer ${
        VARIANTS[variant] ?? VARIANTS.primary
      } ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

