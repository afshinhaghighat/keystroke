import type { RunResult } from "../lib/stats";
import { WpmChart } from "./WpmChart";

function Stat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-2xl bg-surface px-4 py-3 ring-1 ring-line">
      <div className="font-semibold text-[11px] text-muted uppercase tracking-wider">{label}</div>
      <div className="mt-0.5 font-bold text-2xl tabular-nums">{value}</div>
      {sub && <div className="text-faint text-xs">{sub}</div>}
    </div>
  );
}

export function Results({
  result,
  label,
  best,
  onNext,
  onRetry,
}: {
  result: RunResult;
  label: string;
  best: number | null;
  onNext: () => void;
  onRetry: () => void;
}) {
  const isBest = best === null || result.wpm > best;
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="font-semibold text-muted text-sm">{label}</div>
          <div className="flex items-baseline gap-3">
            <span className="font-extrabold text-7xl text-accent tabular-nums tracking-tight">{Math.round(result.wpm)}</span>
            <span className="font-bold text-muted text-xl">wpm</span>
            {isBest && result.wpm > 0 && (
              <span className="rounded-full bg-accent-soft px-2.5 py-1 font-bold text-accent text-xs">new best</span>
            )}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Stat label="accuracy" value={`${Math.round(result.accuracy)}%`} />
          <Stat label="raw" value={`${Math.round(result.raw)}`} />
          <Stat label="consistency" value={`${result.consistency}%`} />
          <Stat
            label="characters"
            sub={`${result.correctChars} right · ${result.incorrectChars} wrong`}
            value={`${result.correctChars + result.incorrectChars}`}
          />
        </div>
      </div>
      <div className="rounded-3xl bg-surface p-4 ring-1 ring-line">
        <WpmChart samples={result.samples} />
      </div>
      <div className="flex items-center justify-center gap-2">
        <button className="rounded-full bg-accent px-5 py-2.5 font-bold text-accent-ink text-sm" onClick={onNext} type="button">
          Next test
        </button>
        <button className="rounded-full bg-surface px-5 py-2.5 font-bold text-ink text-sm ring-1 ring-line hover:bg-sunken" onClick={onRetry} type="button">
          Retry same text
        </button>
        <span className="ml-2 text-faint text-xs">
          or press <kbd className="rounded bg-sunken px-1.5 py-0.5 font-mono">tab</kbd>
        </span>
      </div>
    </div>
  );
}
