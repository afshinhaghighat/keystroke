/**
 * Keyboard sounds from real per-key recordings.
 *
 * Each profile is one sprite (public/sounds/<profile>.mp3) plus a JSON map
 * from KeyboardEvent.code to that key's own press and release recording:
 * { keys: { KeyA: [downStart, downDur, upStart, upDur], ... } } in seconds.
 * So the spacebar sounds like a spacebar, Enter like Enter, and so on.
 * Credits for the recordings are in public/sounds/CREDITS.md.
 */
export type SoundProfile = "thock" | "linear" | "click" | "soft";
export const SOUND_PROFILES: SoundProfile[] = ["thock", "linear", "click", "soft"];

type Phase = "down" | "up";
type Entry = [downStart: number, downDur: number, upStart: number, upDur: number];
interface Bank {
  buffer: AudioBuffer;
  keys: Record<string, Entry>;
  fallback: Entry[];
}

let ctx: AudioContext | null = null;
const loading: Partial<Record<SoundProfile, Promise<void>>> = {};
const banks: Partial<Record<SoundProfile, Bank>> = {};

function audio(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    ctx = new Ctor({ latencyHint: "interactive" });
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

/** Fetch and decode a profile's recordings (about 300 KB). */
export function preloadSounds(profile: SoundProfile) {
  if (loading[profile]) return;
  const ac = audio();
  if (!ac) return;
  const base = `${import.meta.env.BASE_URL}sounds/${profile}`;
  loading[profile] = Promise.all([
    fetch(`${base}.json`).then((r) => r.json() as Promise<{ keys: Record<string, Entry> }>),
    fetch(`${base}.mp3`)
      .then((r) => r.arrayBuffer())
      .then((data) => ac.decodeAudioData(data)),
  ])
    .then(([{ keys }, buffer]) => {
      const letters = Object.entries(keys).filter(([code]) => code.startsWith("Key"));
      banks[profile] = { buffer, keys, fallback: letters.map(([, e]) => e) };
    })
    .catch(() => {
      // Allow a retry on the next keystroke (e.g. after a network hiccup).
      delete loading[profile];
    });
}

/** Play the recording of a physical key going down or coming back up. */
export function playKey(profile: SoundProfile, volume: number, code: string, phase: Phase) {
  if (volume <= 0) return;
  const ac = audio();
  if (!ac) return;
  const bank = banks[profile];
  if (!bank) {
    preloadSounds(profile);
    return;
  }
  // Keys the pack doesn't cover (e.g. fn) borrow a letter key's sound.
  const entry = bank.keys[code] ?? bank.fallback[code.length % bank.fallback.length];
  if (!entry) return;
  const [start, duration] = phase === "down" ? [entry[0], entry[1]] : [entry[2], entry[3]];

  const src = ac.createBufferSource();
  src.buffer = bank.buffer;
  // A hair of random detune so repeated keys don't sound machine-identical.
  src.playbackRate.value = 1 + (Math.random() - 0.5) * 0.03;
  const gain = ac.createGain();
  gain.gain.value = volume;
  src.connect(gain).connect(ac.destination);
  src.start(0, start, duration);
}

/** Soft low "bonk" for a wrong key. */
export function playError(volume: number) {
  if (volume <= 0) return;
  const ac = audio();
  if (!ac) return;
  const t = ac.currentTime;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(200, t);
  osc.frequency.exponentialRampToValueAtTime(110, t + 0.12);
  g.gain.setValueAtTime(0.18 * volume, t + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
  osc.connect(g).connect(ac.destination);
  osc.start(t + 0.02);
  osc.stop(t + 0.18);
}
