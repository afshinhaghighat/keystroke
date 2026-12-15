import { createContext, useContext } from "react";
import type { KeyboardTheme } from "../lib/keyboard-themes";
import type { KeyboardStyle } from "../lib/layout";
import type { SoundProfile } from "../lib/sound";

export type ThemeChoice = "system" | "light" | "dark";

export interface Settings {
  theme: ThemeChoice;
  sound: SoundProfile;
  /** The Audio button: silences every sound without forgetting the profile. */
  muted: boolean;
  /** Colorway of the on-screen keyboard. */
  keyboardTheme: KeyboardTheme;
  /** Look of the on-screen keyboard. */
  keyboardStyle: KeyboardStyle;
  volume: number;
  showKeyboard: boolean;
  /** Color the on-screen keyboard by finger in test mode too. */
  fingerColors: boolean;
  /** The "Learn touch typing" switch. */
  learn: boolean;
}

export interface SettingsApi extends Settings {
  update: (patch: Partial<Settings>) => void;
}

export const Ctx = createContext<SettingsApi | null>(null);

export function useSettings() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useSettings must be used inside SettingsProvider");
  return ctx;
}
