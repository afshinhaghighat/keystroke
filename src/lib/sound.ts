/**
 * Keyboard sounds from real recordings.
 *
 * Each profile is one small sprite (public/sounds/<profile>.mp3) holding many
 * individual keystrokes, cut from typing on a real keyboard, plus a JSON map of
 * where each clip sits: key presses, key releases, and low, heavy presses used
 * for the spacebar and other big keys. A random clip is picked on every stroke
 * and played with a touch of pitch, volume and stereo variation, so fast typing
 * never sounds like one sample on repeat.
 */
import { ROWS } from "./layout";

export type SoundProfile = "thock" | "click" | "soft" | "off";
type Profile = Exclude<SoundProfile, "off">;
type Phase = "down" | "up";
type Clip = [start: number, duration: number];
interface Manifest {
  down: Clip[];
  up: Clip[];
  space: Clip[];
}
interface Bank {
  buffer: AudioBuffer;
  clips: Manifest;
}

const BIG = new Set(["Space", "Enter", "Backspace", "ShiftLeft", "ShiftRight", "CapsLock", "Tab"]);

let ctx: AudioContext | null = null;
const loading: Partial<Record<Profile, Promise<void>>> = {};
const banks: Partial<Record<Profile, Bank>> = {};
const lastPick = new Map<Clip[], number>();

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

/** Fetch and decode a profile's recordings (about 50–90 KB each). */
export function preloadSounds(profile: SoundProfile) {
  if (profile === "off" || loading[profile]) return;
  const ac = audio();
  if (!ac) return;
  const base = `${import.meta.env.BASE_URL}sounds/${profile}`;
  loading[profile] = Promise.all([
    fetch(`${base}.json`).then((r) => r.json() as Promise<Manifest>),
    fetch(`${base}.mp3`)
      .then((r) => r.arrayBuffer())
      .then((data) => ac.decodeAudioData(data)),
  ])
    .then(([clips, buffer]) => {
      banks[profile] = { buffer, clips };
    })
    .catch(() => {
      // Allow a retry on the next keystroke (e.g. after a network hiccup).
      delete loading[profile];
    });
}

/** Random clip, never the same one twice in a row. */
function pick(clips: Clip[]): Clip {
  if (clips.length === 1) return clips[0];
  let i = Math.floor(Math.random() * clips.length);
  if (i === lastPick.get(clips)) i = (i + 1) % clips.length;
  lastPick.set(clips, i);
  return clips[i];
}

// Horizontal position of each key (0 = far left, 1 = far right), for subtle stereo panning.
const POSITION = new Map<string, number>();
for (const row of ROWS) {
  const total = row.reduce((sum, k) => sum + k.width, 0);
  let x = 0;
  for (const key of row) {
    POSITION.set(key.code, (x + key.width / 2) / total);
    x += key.width;
  }
}

const vary = (v: number, amount: number) => v * (1 + (Math.random() * 2 - 1) * amount);

/** Play the sound of a physical key going down or coming back up. */
export function playKey(profile: SoundProfile, volume: number, code: string, phase: Phase) {
  if (profile === "off" || volume <= 0) return;
  const ac = audio();
  if (!ac) return;
  const bank = banks[profile];
  if (!bank) {
    preloadSounds(profile);
    return;
  }
  const big = BIG.has(code);
  const clips = phase === "up" ? bank.clips.up : big ? bank.clips.space : bank.clips.down;
  if (!clips.length) return;
  const [start, duration] = pick(clips);

  const src = ac.createBufferSource();
  src.buffer = bank.buffer;
  // Big keys sit a little lower; everything gets a slight random detune.
  src.playbackRate.value = vary(code === "Space" ? 0.94 : 1, 0.025);
  const gain = ac.createGain();
  gain.gain.value = vary(volume, 0.08);
  const pan = ac.createStereoPanner();
  pan.pan.value = ((POSITION.get(code) ?? 0.5) - 0.5) * 0.5;
  src.connect(gain).connect(pan).connect(ac.destination);
  src.start(0, start, duration);
}

/** Soft low "bonk" for a wrong key. */
export function playError(profile: SoundProfile, volume: number) {
  if (profile === "off" || volume <= 0) return;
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
