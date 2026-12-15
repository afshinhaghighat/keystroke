/**
 * The intro's timeline. Everything that makes a sound is listed here, so the
 * picture (which keys look pressed) and the soundtrack (scripts/mix_audio.py)
 * come from the same data and can never drift apart.
 */
import { random } from "remotion";
import { strokeFor } from "../../src/lib/layout";
import voiceover from "./voiceover.json";

export const FPS = 30;
export const DURATION = 1080; // 36 s

export type Profile = "thock" | "linear" | "click" | "soft";
export interface KeyEvent {
  frame: number;
  /** Frame the key comes back up. */
  up: number;
  code: string;
  profile: Profile;
  volume: number;
}

/** Scene boundaries, in frames. */
export const SCENES = {
  open: [0, 105],
  silent: [105, 210],
  voice: [210, 390],
  profiles: [390, 510],
  styles: [510, 630],
  themes: [630, 750],
  learn: [750, 870],
  results: [870, 960],
  outro: [960, 1080],
} as const;

/** A human-ish typist: about `cps` characters a second, with natural jitter. */
export function typist(text: string, start: number, cps: number, profile: Profile, volume = 1, seed = text): KeyEvent[] {
  const events: KeyEvent[] = [];
  let t = start;
  [...text].forEach((ch, i) => {
    const stroke = strokeFor(ch);
    const hold = 3 + Math.round(random(`${seed}-h${i}`) * 2);
    if (stroke) {
      if (stroke.shiftKey) events.push({ frame: Math.round(t) - 2, up: Math.round(t) + hold, code: stroke.shiftKey.code, profile, volume: volume * 0.7 });
      events.push({ frame: Math.round(t), up: Math.round(t) + hold, code: stroke.key.code, profile, volume });
    }
    const gap = FPS / cps;
    t += gap * (0.7 + random(`${seed}-g${i}`) * 0.6) + (ch === " " ? gap * 0.25 : 0);
  });
  return events;
}

export const lastFrame = (events: KeyEvent[]) => events.reduce((m, e) => Math.max(m, e.frame), 0);

// ── Scene content ──────────────────────────────────────────────────────────

export const OPEN_TEXT = "typing should feel like something.";
export const OPEN_EVENTS = typist(OPEN_TEXT, 12, 11, "thock", 0.9);

export const VOICE_TEXT = "every key sounds like the real thing";
export const VOICE_EVENTS = typist(VOICE_TEXT, SCENES.voice[0] + 40, 12, "thock");

export const PROFILE_ORDER: Profile[] = ["thock", "linear", "click", "soft"];
/** Each profile gets a quick four-key burst, 30 frames apart. */
export const PROFILE_EVENTS: KeyEvent[] = PROFILE_ORDER.flatMap((profile, i) =>
  typist(["home", "jolt", "fast", "flow"][i], SCENES.profiles[0] + 14 + i * 26, 14, profile, 1, `p${i}`)
);

export const STYLE_SWITCH = SCENES.styles[0] + 60;
export const STYLE_EVENTS = [
  ...typist("mech", SCENES.styles[0] + 16, 10, "thock", 0.9, "s1"),
  ...typist("mac", STYLE_SWITCH + 14, 10, "soft", 1, "s2"),
];

export const THEME_ORDER = ["studio", "retro", "sakura", "matcha", "ocean", "carbon"] as const;
export const THEME_START = SCENES.themes[0] + 8;
export const THEME_STEP = 18;
export const THEME_EVENTS: KeyEvent[] = THEME_ORDER.map((_, i) => ({
  frame: THEME_START + i * THEME_STEP,
  up: THEME_START + i * THEME_STEP + 4,
  code: "Space",
  profile: "linear",
  volume: 0.8,
}));

export const HOME_ROW = "asdf jkl;";
export const LEARN_EVENTS = typist("asdf jkl; fjdksla;", SCENES.learn[0] + 22, 9, "thock", 0.85, "learn");

export const OUTRO_URL = "typecast.afshin.dev";
export const OUTRO_LAND = SCENES.outro[0] + 8;
export const OUTRO_EVENTS: KeyEvent[] = [
  { frame: OUTRO_LAND, up: OUTRO_LAND + 6, code: "Enter", profile: "thock", volume: 1 },
  ...typist(OUTRO_URL, SCENES.outro[0] + 46, 22, "linear", 0.45, "url"),
];

export const ALL_EVENTS: KeyEvent[] = [
  ...OPEN_EVENTS,
  ...VOICE_EVENTS,
  ...PROFILE_EVENTS,
  ...STYLE_EVENTS,
  ...THEME_EVENTS,
  ...LEARN_EVENTS,
  ...OUTRO_EVENTS,
].sort((a, b) => a.frame - b.frame);

/** Codes held down at a frame, from a list of events. */
/** Narration (written by scripts/cut_voiceover.py): subtitles as frame ranges. */
export const CAPTIONS = voiceover.captions.map((c) => ({ text: c.text, from: Math.round(c.start * FPS), to: Math.round(c.end * FPS) }));

/** The frame a narration piece starts on, so on-screen text can appear as it is spoken. */
export function cue(id: string) {
  const clip = voiceover.clips.find((c) => c.id === id);
  if (!clip) throw new Error(`no narration piece "${id}"`);
  return Math.round(clip.start * FPS);
}

export function pressedAt(events: KeyEvent[], frame: number) {
  const set = new Set<string>();
  for (const e of events) if (frame >= e.frame && frame < e.up) set.add(e.code);
  return set;
}
