import { createContext, type ReactNode, useContext, useEffect } from "react";
import type { SoundProfile } from "../lib/sound";
import { usePersistent } from "./usePersistent";

export type ThemeChoice = "system" | "light" | "dark";

export interface Settings {
  theme: ThemeChoice;
  sound: SoundProfile;
  volume: number;
  showKeyboard: boolean;
  /** Color the on-screen keyboard by finger in test mode too. */
  fingerColors: boolean;
  /** The "Learn touch typing" switch. */
  learn: boolean;
}

const DEFAULTS: Settings = {
  theme: "system",
  sound: "thock",
  volume: 0.6,
  showKeyboard: true,
  fingerColors: false,
  learn: false,
};

interface SettingsApi extends Settings {
  update: (patch: Partial<Settings>) => void;
}

const Ctx = createContext<SettingsApi | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = usePersistent<Settings>("settings", DEFAULTS);
  const merged = { ...DEFAULTS, ...settings };

  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      const dark = merged.theme === "dark" || (merged.theme === "system" && media.matches);
      document.documentElement.classList.toggle("dark", dark);
    };
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, [merged.theme]);

  const update = (patch: Partial<Settings>) => setSettings((s) => ({ ...DEFAULTS, ...s, ...patch }));

  return <Ctx.Provider value={{ ...merged, update }}>{children}</Ctx.Provider>;
}

export function useSettings() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useSettings must be used inside SettingsProvider");
  return ctx;
}
