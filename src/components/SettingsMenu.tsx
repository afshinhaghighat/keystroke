import { useEffect, useRef } from "react";
import { type ThemeChoice, useSettings } from "../hooks/useSettings";
import type { KeyboardStyle } from "../lib/layout";
import { playKey, preloadSounds, type SoundProfile } from "../lib/sound";
import { Switch } from "./Switch";

/** Type a short burst so the user hears the profile. */
function preview(sound: SoundProfile, volume: number) {
  ["KeyJ", "KeyK", "Space", "KeyL"].forEach((code, i) => {
    setTimeout(() => playKey(sound, volume, code, "down"), i * 110 + 20);
    setTimeout(() => playKey(sound, volume, code, "up"), i * 110 + 85);
  });
}

function Segmented<T extends string>({ value, options, onChange }: { value: T; options: T[]; onChange: (v: T) => void }) {
  return (
    <div className="flex rounded-full bg-sunken p-1">
      {options.map((o) => (
        <button
          className={`flex-1 rounded-full px-3 py-1.5 font-bold text-xs capitalize transition-colors ${value === o ? "bg-surface text-ink shadow-sm" : "text-muted hover:text-ink"}`}
          key={o}
          onClick={() => onChange(o)}
          type="button"
        >
          {o}
        </button>
      ))}
    </div>
  );
}

export function SettingsMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const s = useSettings();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("mousedown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="absolute top-full right-0 z-50 mt-2 flex w-80 flex-col gap-5 rounded-3xl bg-surface p-5 shadow-[0_24px_60px_-20px_rgb(15_20_40/0.35)] ring-1 ring-line"
      ref={ref}
      role="dialog"
      aria-label="Settings"
    >
      <Field label="Theme">
        <Segmented<ThemeChoice> onChange={(theme) => s.update({ theme })} options={["system", "light", "dark"]} value={s.theme} />
      </Field>
      <Field label="Keyboard">
        <Segmented<KeyboardStyle>
          onChange={(keyboardStyle) => {
            const sound: SoundProfile = s.sound === "off" ? "off" : keyboardStyle === "mac" ? "soft" : "thock";
            s.update({ keyboardStyle, sound });
            preloadSounds(sound);
            preview(sound, s.volume);
          }}
          options={["mechanical", "mac"]}
          value={s.keyboardStyle}
        />
      </Field>
      <Field label="Key sound">
        <Segmented<SoundProfile>
          onChange={(sound) => {
            s.update({ sound });
            preloadSounds(sound);
            preview(sound, s.volume);
          }}
          options={["thock", "click", "soft", "off"]}
          value={s.sound}
        />
      </Field>
      <Field label={`Volume · ${Math.round(s.volume * 100)}%`}>
        <input
          className="w-full accent-[var(--accent)]"
          max={1}
          min={0}
          onChange={(e) => s.update({ volume: Number(e.target.value) })}
          onMouseUp={() => preview(s.sound, s.volume)}
          step={0.05}
          type="range"
          value={s.volume}
        />
      </Field>
      <div className="flex flex-col gap-1 border-line border-t pt-3">
        <Switch checked={s.showKeyboard} label="Show keyboard in tests" onChange={(showKeyboard) => s.update({ showKeyboard })} />
        <Switch checked={s.fingerColors} label="Finger colors in tests" onChange={(fingerColors) => s.update({ fingerColors })} />
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <span className="font-bold text-muted text-xs uppercase tracking-wider">{label}</span>
      {children}
    </div>
  );
}
