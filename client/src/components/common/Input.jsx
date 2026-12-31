export default function Input({ label, id, className = "", ...props }) {
  const inputId = id || props.name;

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label
          htmlFor={inputId}
          className="text-sm font-medium text-indigo-100/90"
        >
          {label}
        </label>
      )}
      <input
        id={inputId}
        className={`w-full rounded-xl border border-indigo-300/20 bg-[#221c4d]/80 px-3.5 py-2.5 text-white placeholder:text-indigo-200/40 focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-400/40 transition ${className}`}
        {...props}
      />
    </div>
  );
}
