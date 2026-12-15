export function Switch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
}) {
  return (
    <button
      aria-checked={checked}
      className="group flex items-center gap-2.5 rounded-full py-1 pr-1 pl-3 font-bold text-sm"
      onClick={() => onChange(!checked)}
      role="switch"
      type="button"
    >
      <span className={checked ? "text-ink" : "text-muted group-hover:text-ink"}>{label}</span>
      <span className={`relative h-6 w-11 rounded-full transition-colors ${checked ? "bg-accent" : "bg-line"}`}>
        <span
          className={`absolute top-0.5 left-0.5 size-5 rounded-full bg-surface shadow transition-transform ${checked ? "translate-x-5" : ""}`}
        />
      </span>
    </button>
  );
}
