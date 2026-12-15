/** Keystroke mark: a keycap mid-press, with a motion line under it. */
export function LogoMark({ size = 28 }: { size?: number }) {
  return (
    <svg aria-hidden fill="none" height={size} viewBox="0 0 32 32" width={size}>
      <rect fill="var(--accent)" height="24" rx="7" width="26" x="3" y="5" />
      <rect fill="var(--surface)" height="16" rx="5" width="18" x="7" y="8" />
      <path d="M12 11v10M12 16.5l5.5-5.5M14 15l4.5 6" stroke="var(--accent)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.4" />
    </svg>
  );
}

export function Logo() {
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark />
      <span className="font-extrabold text-[21px] tracking-[-0.03em]">keystroke</span>
    </span>
  );
}
