import { useCallback, useEffect, useMemo, useState } from "react";
import { useSettings } from "../hooks/useSettings";
import { usePersistent } from "../hooks/usePersistent";
import { type StrokeInfo, useTyping } from "../hooks/useTyping";
import { QUOTES } from "../lib/quotes";
import { playStroke } from "../lib/sound";
import type { RunResult } from "../lib/stats";
import { pick, randomWords } from "../lib/words";
import { Keyboard } from "./Keyboard";
import { DEFAULT_CONFIG, type TestConfig } from "../lib/test-config";
import { ModeBar } from "./ModeBar";
import { Results } from "./Results";
import { TextDisplay } from "./TextDisplay";

function makeText(c: TestConfig): { text: string; source?: string } {
  if (c.mode === "quote") {
    const q = pick(QUOTES);
    return { text: q.text, source: q.source };
  }
  const count = c.mode === "words" ? c.words : 60;
  return { text: randomWords(count, c) };
}

function labelOf(c: TestConfig) {
  if (c.mode === "quote") return "quote";
  const extras = [c.punctuation && "punctuation", c.numbers && "numbers"].filter(Boolean).join(" + ");
  const base = c.mode === "time" ? `${c.time} seconds` : `${c.words} words`;
  return extras ? `${base} · ${extras}` : base;
}

export function TestView({ paused }: { paused: boolean }) {
  const settings = useSettings();
  const [config, setConfig] = usePersistent<TestConfig>("test-config", DEFAULT_CONFIG);
  const [bests, setBests] = usePersistent<Record<string, number>>("bests", {});
  const [round, setRound] = useState(() => makeText(config));
  const [lastResult, setLastResult] = useState<{ result: RunResult; best: number | null } | null>(null);
  const label = labelOf(config);

  const onStroke = useCallback(
    (s: StrokeInfo) => playStroke(settings.sound, settings.volume, s.correct ? (s.expected === " " ? "space" : "key") : "error"),
    [settings.sound, settings.volume]
  );

  const onFinish = useCallback(
    (result: RunResult) => {
      const best = bests[label] ?? null;
      setLastResult({ result, best });
      if (result.accuracy >= 75 && (best === null || result.wpm > best)) {
        setBests((b) => ({ ...b, [label]: Math.round(result.wpm) }));
      }
    },
    [bests, label, setBests]
  );

  const extend = useMemo(() => () => randomWords(30, config), [config]);

  const t = useTyping({
    text: round.text,
    timeLimit: config.mode === "time" ? config.time : undefined,
    extend,
    paused: paused || !!lastResult,
    onStroke,
    onFinish,
  });

  const next = useCallback(() => {
    setLastResult(null);
    setRound(makeText(config));
  }, [config]);

  const changeConfig = useCallback(
    (c: TestConfig) => {
      setConfig(c);
      setLastResult(null);
      setRound(makeText(c));
    },
    [setConfig]
  );

  const { reset } = t;
  const retry = useCallback(() => {
    setLastResult(null);
    reset(round.text);
  }, [round.text, reset]);

  // Tab = new test, Escape = restart the same text.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (paused) return;
      if (e.key === "Tab") {
        e.preventDefault();
        next();
      } else if (e.key === "Escape") {
        retry();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, retry, paused]);

  if (lastResult) {
    return (
      <Results
        best={lastResult.best}
        label={label}
        onNext={next}
        onRetry={retry}
        result={lastResult.result}
      />
    );
  }

  const progress =
    config.mode === "time"
      ? `${Math.max(0, Math.ceil(config.time - t.elapsed))}`
      : `${t.typed.split(" ").length - (t.typed.endsWith(" ") || !t.typed ? 1 : 0)}/${t.target.split(" ").length}`;

  return (
    <div className="flex w-full flex-col items-center gap-10">
      <div className={`transition-opacity duration-300 ${t.started ? "pointer-events-none opacity-0" : ""}`}>
        <ModeBar config={config} onChange={changeConfig} />
      </div>

      <div className="w-full max-w-4xl">
        <div className="mb-3 flex items-baseline gap-5 font-bold">
          <span className="text-3xl text-accent tabular-nums">{t.started ? progress : config.mode === "time" ? config.time : progress}</span>
          {t.started && <span className="text-lg text-muted tabular-nums">{Math.round(t.liveWpm)} wpm</span>}
          {!t.started && <span className="font-semibold text-faint text-sm">Start typing. Tab for new text, Esc to restart.</span>}
        </div>
        <TextDisplay target={t.target} typed={t.typed} typing={t.started} />
        {round.source && <p className="mt-3 text-right text-muted text-sm">— {round.source}</p>}
        {bests[label] && <p className="mt-2 text-faint text-xs">Your best for {label}: {bests[label]} wpm</p>}
      </div>

      {settings.showKeyboard && (
        <div className="hidden lg:block">
          <Keyboard fingerColors={settings.fingerColors} nextChar={t.target[t.typed.length]} />
        </div>
      )}
    </div>
  );
}
