import { useEffect, useRef } from "react";
import { type ThemeChoice, useSettings } from "../hooks/useSettings";
import { KEYBOARD_THEMES, type KeyboardTheme } from "../lib/keyboard-themes";
import type { KeyboardStyle } from "../lib/layout";
import { playKey, preloadSounds, SOUND_PROFILES, type SoundProfile } from "../lib/sound";
import { Switch } from "./Switch";

/** Type a short burst so the user hears the profile. */
function preview(sound: SoundProfile, volume: number) {
  preloadSounds(sound);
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
      // The menu's own toggle button lives in the parent; let it handle its clicks.
      const area = ref.current?.parentElement ?? ref.current;
      if (area && !area.contains(e.target as Node)) onClose();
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
            // Pair each style with a matching sound, unless the user picked one deliberately.
            const sound: SoundProfile =
              keyboardStyle === "mac" ? "soft" : s.sound === "soft" ? "thock" : s.sound;
            s.update({ keyboardStyle, sound });
            if (!s.muted) preview(sound, s.volume);
          }}
          options={["mechanical", "mac"]}
          value={s.keyboardStyle}
        />
      </Field>
      <Field label="Keyboard theme">
        <ThemePicker onChange={(keyboardTheme) => s.update({ keyboardTheme })} value={s.keyboardTheme} />
      </Field>
      <Field label="Key sound">
        <Segmented<SoundProfile>
          onChange={(sound) => {
            s.update({ sound, muted: false });
            preview(sound, s.volume);
          }}
          options={SOUND_PROFILES}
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

const STUDIO_SWATCH = { label: "Studio", alpha: "var(--cap-alpha)", mod: "var(--cap-mod)", accent: "var(--accent)", caseTop: "var(--case-top)" };

function ThemePicker({ value, onChange }: { value: KeyboardTheme; onChange: (t: KeyboardTheme) => void }) {
  const themes: [KeyboardTheme, typeof STUDIO_SWATCH][] = [["studio", STUDIO_SWATCH], ...Object.entries(KEYBOARD_THEMES) as [KeyboardTheme, typeof STUDIO_SWATCH][]];
  return (
    <div className="grid grid-cols-3 gap-2">
      {themes.map(([id, c]) => (
        <button
          aria-pressed={value === id}
          className={`flex flex-col items-center gap-1.5 rounded-2xl p-2 font-bold text-[11px] transition-colors ${
            value === id ? "bg-sunken text-ink ring-2 ring-accent" : "text-muted hover:bg-sunken hover:text-ink"
          }`}
          key={id}
          onClick={() => onChange(id)}
          type="button"
        >
          <span className="flex gap-1 rounded-lg p-1.5" style={{ background: c.caseTop }}>
            <span className="size-3.5 rounded-[4px]" style={{ background: c.alpha }} />
            <span className="size-3.5 rounded-[4px]" style={{ background: c.mod }} />
            <span className="size-3.5 rounded-[4px]" style={{ background: c.accent }} />
          </span>
          {c.label}
        </button>
      ))}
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
