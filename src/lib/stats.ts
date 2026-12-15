export interface Sample {
  /** Seconds since start. */
  t: number;
  /** Net WPM up to this second. */
  wpm: number;
  /** Raw WPM within this second. */
  raw: number;
  /** Mistakes within this second. */
  errors: number;
}

export interface RunResult {
  wpm: number;
  raw: number;
  accuracy: number;
  consistency: number;
  seconds: number;
  correctChars: number;
  incorrectChars: number;
  strokes: number;
  mistakes: number;
  samples: Sample[];
}

export const wpmOf = (chars: number, ms: number) =>
  ms <= 0 ? 0 : chars / 5 / (ms / 60000);

/** 100 = perfectly even pace; lower = bursty. Based on coefficient of variation. */
export function consistencyOf(values: number[]): number {
  const xs = values.filter((v) => v > 0);
  if (xs.length < 2) return 100;
  const mean = xs.reduce((a, b) => a + b, 0) / xs.length;
  const sd = Math.sqrt(xs.reduce((a, b) => a + (b - mean) ** 2, 0) / xs.length);
  return Math.max(0, Math.round(100 * (1 - sd / mean)));
}

export const round = (n: number) => Math.round(n);
