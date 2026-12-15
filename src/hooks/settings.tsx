import { type ReactNode, useEffect } from "react";
import { Ctx, type Settings } from "./useSettings";
import { usePersistent } from "./usePersistent";

const DEFAULTS: Settings = {
  theme: "system",
  sound: "thock",
  muted: false,
  keyboardTheme: "studio",
  keyboardStyle: "mechanical",
  volume: 0.6,
  showKeyboard: true,
  fingerColors: false,
  learn: false,
};

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = usePersistent<Settings>("settings", DEFAULTS);
  const merged = { ...DEFAULTS, ...settings };
  // Older versions stored sound: "off" instead of a separate mute switch.
  if ((merged.sound as string) === "off") Object.assign(merged, { sound: "thock", muted: true });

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
