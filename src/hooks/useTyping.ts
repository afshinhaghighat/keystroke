import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { consistencyOf, type RunResult, type Sample, wpmOf } from "../lib/stats";

export interface StrokeInfo {
  expected: string;
  typed: string;
  correct: boolean;
}

export interface TypingOptions {
  text: string;
  /** Strict: wrong keys don't advance and must be corrected (lessons). */
  strict?: boolean;
  /** Seconds; when set, the run ends on time instead of at the end of the text. */
  timeLimit?: number;
  /** Called to get more text when a timed run is about to run out. */
  extend?: () => string;
  /** Pause key handling (e.g. while a dialog is open). */
  paused?: boolean;
  onStroke?: (info: StrokeInfo) => void;
  onFinish?: (result: RunResult) => void;
}

export interface TypingState {
  target: string;
  typed: string;
  started: boolean;
  finished: boolean;
  elapsed: number;
  liveWpm: number;
  /** Index that just received a wrong key (strict mode), for a shake/flash. */
  errorAt: number | null;
  result: RunResult | null;
}

const IGNORED = new Set(["Tab", "Escape", "Enter"]);

/** Placeholder stored for letters skipped by jumping to the next word. */
export const SKIPPED = "\u0000";

export function useTyping(opts: TypingOptions) {
  const optsRef = useRef(opts);
  useLayoutEffect(() => {
    optsRef.current = opts;
  });

  const [state, setState] = useState<TypingState>(() => initial(opts.text));
  const live = useRef({
    target: opts.text,
    typed: "",
    startedAt: 0,
    strokes: 0,
    mistakes: 0,
    secondStrokes: 0,
    secondMistakes: 0,
    samples: [] as Sample[],
    finished: false,
  });

  const reset = useCallback((text: string) => {
    live.current = {
      target: text,
      typed: "",
      startedAt: 0,
      strokes: 0,
      mistakes: 0,
      secondStrokes: 0,
      secondMistakes: 0,
      samples: [],
      finished: false,
    };
    setState(initial(text));
  }, []);

  useEffect(() => reset(opts.text), [opts.text, reset]);

  const correctCount = () => {
    const { target, typed } = live.current;
    let n = 0;
    for (let i = 0; i < typed.length; i++) if (typed[i] === target[i]) n++;
    return n;
  };

  const finish = useCallback(() => {
    const l = live.current;
    if (l.finished) return;
    l.finished = true;
    const ms = Math.max(1, performance.now() - l.startedAt);
    const correct = correctCount();
    // Plot the final partial second too.
    const tail = ms / 1000 - l.samples.length;
    if (tail > 0.2 && l.secondStrokes) {
      l.samples.push({
        t: Math.round((ms / 1000) * 10) / 10,
        wpm: wpmOf(correct, ms),
        raw: (l.secondStrokes / 5) * (60 / tail),
        errors: l.secondMistakes,
      });
    }
    const result: RunResult = {
      wpm: wpmOf(correct, ms),
      raw: wpmOf(l.strokes, ms),
      accuracy: l.strokes ? ((l.strokes - l.mistakes) / l.strokes) * 100 : 100,
      consistency: consistencyOf(l.samples.map((s) => s.raw)),
      seconds: ms / 1000,
      correctChars: correct,
      incorrectChars: l.typed.length - correct,
      strokes: l.strokes,
      mistakes: l.mistakes,
      samples: l.samples,
    };
    setState((s) => ({ ...s, finished: true, result }));
    optsRef.current.onFinish?.(result);
  }, []);

  // Clock: elapsed time, per-second samples, time limit, live WPM.
  useEffect(() => {
    if (!state.started || state.finished) return;
    const id = window.setInterval(() => {
      const l = live.current;
      const ms = performance.now() - l.startedAt;
      const second = Math.floor(ms / 1000);
      while (l.samples.length < second) {
        l.samples.push({
          t: l.samples.length + 1,
          wpm: wpmOf(correctCount(), (l.samples.length + 1) * 1000),
          raw: l.secondStrokes / 5 * 60,
          errors: l.secondMistakes,
        });
        l.secondStrokes = 0;
        l.secondMistakes = 0;
      }
      const limit = optsRef.current.timeLimit;
      if (limit && ms >= limit * 1000) {
        finish();
        return;
      }
      setState((s) => ({ ...s, elapsed: ms / 1000, liveWpm: wpmOf(correctCount(), ms) }));
    }, 100);
    return () => window.clearInterval(id);
  }, [state.started, state.finished, finish]);

  // Keyboard input.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const o = optsRef.current;
      const l = live.current;
      if (o.paused || l.finished || e.metaKey || e.ctrlKey && e.key !== "Backspace") return;
      if (IGNORED.has(e.key)) return;

      if (e.key === "Backspace") {
        e.preventDefault();
        if (o.strict || !l.typed.length) return;
        if (e.altKey || e.ctrlKey) {
          const trimmed = l.typed.replace(/[^ ]+ ?$/, "");
          l.typed = trimmed === l.typed ? l.typed.slice(0, -1) : trimmed;
        } else {
          l.typed = l.typed.slice(0, -1);
        }
        // Step back over letters that were skipped, to where the user left the word.
        while (l.typed.endsWith(SKIPPED)) l.typed = l.typed.slice(0, -1);
        setState((s) => ({ ...s, typed: l.typed, errorAt: null }));
        return;
      }

      if (e.key.length !== 1) return;
      e.preventDefault();

      if (!l.startedAt) {
        l.startedAt = performance.now();
        setState((s) => ({ ...s, started: true }));
      }

      const pos = l.typed.length;
      const expected = l.target[pos] ?? "";
      const correct = e.key === expected;
      l.strokes++;
      l.secondStrokes++;
      if (!correct) {
        l.mistakes++;
        l.secondMistakes++;
      }
      o.onStroke?.({ expected, typed: e.key, correct });

      if (o.strict && !correct) {
        setState((s) => ({ ...s, errorAt: pos }));
        return;
      }

      if (!o.strict) {
        // Extra letters past the end of a word: count the mistake, don't shift the text.
        if (expected === " " && e.key !== " ") {
          setState((s) => ({ ...s, errorAt: pos }));
          return;
        }
        // Space mid-word: jump to the next word, marking the rest of this one as skipped.
        if (e.key === " " && expected !== " ") {
          const nextSpace = l.target.indexOf(" ", pos);
          const end = nextSpace === -1 ? l.target.length : nextSpace;
          l.typed += SKIPPED.repeat(end - pos);
          if (nextSpace !== -1) l.typed += " ";
          setState((s) => ({ ...s, typed: l.typed, errorAt: null }));
          if (!o.timeLimit && l.typed.length >= l.target.length) finish();
          return;
        }
      }

      l.typed += e.key;

      if (o.timeLimit && o.extend && l.target.length - l.typed.length < 60) {
        l.target = `${l.target} ${o.extend()}`;
      }

      setState((s) => ({ ...s, typed: l.typed, target: l.target, errorAt: null }));

      if (!o.timeLimit && l.typed.length >= l.target.length) finish();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [finish]);

  return { ...state, reset };
}

function initial(text: string): TypingState {
  return {
    target: text,
    typed: "",
    started: false,
    finished: false,
    elapsed: 0,
    liveWpm: 0,
    errorAt: null,
    result: null,
  };
}
