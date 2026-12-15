export type TestMode = "time" | "words" | "quote";

export interface TestConfig {
  mode: TestMode;
  time: 15 | 30 | 60 | 120;
  words: 10 | 25 | 50 | 100;
  punctuation: boolean;
  numbers: boolean;
}

export const DEFAULT_CONFIG: TestConfig = {
  mode: "time",
  time: 30,
  words: 25,
  punctuation: false,
  numbers: false,
};

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      className={`rounded-full px-3.5 py-1.5 font-semibold text-[13px] transition-colors ${
        on ? "bg-accent text-accent-ink" : "text-muted hover:bg-sunken hover:text-ink"
      }`}
      onClick={onClick}
      type="button"
    >
      {children}
    </button>
  );
}

export function ModeBar({ config, onChange }: { config: TestConfig; onChange: (c: TestConfig) => void }) {
  const set = (patch: Partial<TestConfig>) => onChange({ ...config, ...patch });
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <div className="flex items-center gap-1 rounded-full bg-surface p-1 shadow-sm ring-1 ring-line">
        {(["time", "words", "quote"] as const).map((m) => (
          <Chip key={m} on={config.mode === m} onClick={() => set({ mode: m })}>
            {m}
          </Chip>
        ))}
      </div>
      {config.mode !== "quote" && (
        <div className="flex items-center gap-1 rounded-full bg-surface p-1 shadow-sm ring-1 ring-line">
          {config.mode === "time"
            ? ([15, 30, 60, 120] as const).map((t) => (
                <Chip key={t} on={config.time === t} onClick={() => set({ time: t })}>
                  {t}s
                </Chip>
              ))
            : ([10, 25, 50, 100] as const).map((w) => (
                <Chip key={w} on={config.words === w} onClick={() => set({ words: w })}>
                  {w}
                </Chip>
              ))}
        </div>
      )}
      {config.mode !== "quote" && (
        <div className="flex items-center gap-1 rounded-full bg-surface p-1 shadow-sm ring-1 ring-line">
          <Chip on={config.punctuation} onClick={() => set({ punctuation: !config.punctuation })}>
            punctuation
          </Chip>
          <Chip on={config.numbers} onClick={() => set({ numbers: !config.numbers })}>
            numbers
          </Chip>
        </div>
      )}
    </div>
  );
}
