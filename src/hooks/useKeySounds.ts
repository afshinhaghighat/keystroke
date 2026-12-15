import { useEffect } from "react";
import { playKey, preloadSounds } from "../lib/sound";
import { useSettings } from "./useSettings";

/** Every physical key makes a sound on press and on release, like a real board. */
export function useKeySounds() {
  const { sound, volume } = useSettings();

  useEffect(() => preloadSounds(sound), [sound]);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.repeat) return;
      if ((e.target as HTMLElement | null)?.closest("input, textarea, select")) return;
      playKey(sound, volume, e.code, "down");
    };
    const up = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement | null)?.closest("input, textarea, select")) return;
      playKey(sound, volume, e.code, "up");
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, [sound, volume]);
}
