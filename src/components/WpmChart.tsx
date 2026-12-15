import type { Sample } from "../lib/stats";

/** Net WPM (line) and raw WPM (dashed) per second, with mistake markers. */
export function WpmChart({ samples }: { samples: Sample[] }) {
  if (samples.length < 2) return null;
  const W = 640;
  const H = 160;
  const pad = { l: 34, r: 10, t: 10, b: 22 };
  const max = Math.max(10, ...samples.map((s) => Math.max(s.wpm, s.raw))) * 1.1;
  const x = (i: number) => pad.l + (i / (samples.length - 1)) * (W - pad.l - pad.r);
  const y = (v: number) => pad.t + (1 - v / max) * (H - pad.t - pad.b);
  const line = (key: "wpm" | "raw") => samples.map((s, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(s[key]).toFixed(1)}`).join(" ");
  const ticks = [0, max / 2, max].map((v) => Math.round(v));

  return (
    <svg className="h-auto w-full" role="img" viewBox={`0 0 ${W} ${H}`}>
      <title>Words per minute over time</title>
      {ticks.map((t) => (
        <g key={t}>
          <line stroke="var(--line)" x1={pad.l} x2={W - pad.r} y1={y(t)} y2={y(t)} />
          <text fill="var(--faint)" fontSize="10" textAnchor="end" x={pad.l - 6} y={y(t) + 3}>
            {t}
          </text>
        </g>
      ))}
      <path d={`${line("wpm")} L${x(samples.length - 1)},${y(0)} L${x(0)},${y(0)} Z`} fill="var(--accent)" opacity="0.08" />
      <path d={line("raw")} fill="none" stroke="var(--faint)" strokeDasharray="4 4" strokeWidth="1.5" />
      <path d={line("wpm")} fill="none" stroke="var(--accent)" strokeLinejoin="round" strokeWidth="2.5" />
      {samples.map((s, i) =>
        s.errors ? <circle cx={x(i)} cy={y(s.wpm)} fill="var(--bad)" key={s.t} r={2 + Math.min(3, s.errors)} /> : null
      )}
      <text fill="var(--faint)" fontSize="10" x={pad.l} y={H - 6}>
        1s
      </text>
      <text fill="var(--faint)" fontSize="10" textAnchor="end" x={W - pad.r} y={H - 6}>
        {samples.length}s
      </text>
    </svg>
  );
}
