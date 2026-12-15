/**
 * Keyboard sounds, synthesized — no audio files.
 *
 * A real keystroke is almost all noise: plastic hitting plastic, colored by the
 * keycap and case. So every part here is a noise burst shaped by resonant
 * filters — no sine tones, which is what makes synthesized keys sound like drums.
 *
 *  - tick:  the stem starting to move (tiny, bright)
 *  - clack: the keycap bottoming out, through a few resonant "body" filters
 *  - bounce: a much smaller contact rebound right after the clack
 *  - release: on key-up, a quieter and brighter top-out clack
 *  - spacebar: lower, longer, plus faint stabilizer-wire rattle
 *
 * Several variants per key type are pre-rendered with an OfflineAudioContext
 * and played back with small pitch and stereo variation.
 */
import { ROWS } from "./layout";

export type SoundProfile = "thock" | "click" | "soft" | "off";
type Kind = "key" | "big" | "space";
type Phase = "down" | "up";

const VARIANTS = 8;
const LENGTH = 0.12;

interface Band {
  freq: number;
  q: number;
  gain: number;
}

interface Voice {
  /** Resonances of keycap + case that color the clack. */
  body: Band[];
  /** Length of the clack's noise excitation, seconds. */
  decay: number;
  tick: number;
  /** Clicky switches: a sharp double click before bottom-out. */
  click: number;
  highpass: number;
  lowpass: number;
  level: number;
}

export const VOICES: Record<Exclude<SoundProfile, "off">, Voice> = {
  // Deep, muted "thock": linear switches, thick caps, dampened case.
  thock: {
    body: [
      { freq: 620, q: 2.2, gain: 1.0 },
      { freq: 1150, q: 3, gain: 0.75 },
      { freq: 2100, q: 3.5, gain: 0.4 },
      { freq: 3800, q: 3, gain: 0.18 },
    ],
    decay: 0.009,
    tick: 0.12,
    click: 0,
    highpass: 220,
    lowpass: 5200,
    level: 1.6,
  },
  // Crisp clicky switch: bright clack plus the click jacket snapping.
  click: {
    body: [
      { freq: 1700, q: 2.5, gain: 0.8 },
      { freq: 3200, q: 3.5, gain: 0.7 },
      { freq: 5600, q: 3, gain: 0.35 },
    ],
    decay: 0.005,
    tick: 0.25,
    click: 0.9,
    highpass: 600,
    lowpass: 12000,
    level: 1.3,
  },
  // Low-profile scissor keys: short, soft, papery tap.
  soft: {
    body: [
      { freq: 1900, q: 1.4, gain: 0.7 },
      { freq: 3600, q: 2, gain: 0.45 },
    ],
    decay: 0.0035,
    tick: 0.05,
    click: 0,
    highpass: 450,
    lowpass: 8000,
    level: 0.9,
  },
};

const jitter = (v: number, amount: number) => v * (1 + (Math.random() * 2 - 1) * amount);

function noiseSource(ctx: OfflineAudioContext, seconds: number) {
  const buf = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * seconds), ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  src.buffer = buf;
  return src;
}

/** Noise burst with a fast attack and exponential decay. */
function excite(ctx: OfflineAudioContext, out: AudioNode, at: number, decay: number, gain: number) {
  const src = noiseSource(ctx, decay * 6 + 0.005);
  const env = ctx.createGain();
  env.gain.setValueAtTime(0, at);
  env.gain.linearRampToValueAtTime(gain, at + 0.0004);
  env.gain.setTargetAtTime(0, at + 0.0004, decay);
  src.connect(env).connect(out);
  src.start(at);
}

/** Bright, very short transient (stem tick, click jacket, stabilizer wire). */
function tick(ctx: OfflineAudioContext, out: AudioNode, at: number, freq: number, gain: number, decay = 0.0008) {
  const f = ctx.createBiquadFilter();
  f.type = "bandpass";
  f.frequency.value = freq;
  f.Q.value = 1.2;
  f.connect(out);
  excite(ctx, f, at, decay, gain);
}

export async function renderVariant(sampleRate: number, voice: Voice, kind: Kind, phase: Phase): Promise<AudioBuffer> {
  const ctx = new OfflineAudioContext(1, Math.ceil(sampleRate * LENGTH), sampleRate);

  // Output chain: cut the boom (no drum!), soften the top.
  const hp = ctx.createBiquadFilter();
  hp.type = "highpass";
  hp.frequency.value = voice.highpass;
  hp.Q.value = 0.7;
  const lp = ctx.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = voice.lowpass;
  const master = ctx.createGain();
  master.gain.value = voice.level;
  hp.connect(lp).connect(master).connect(ctx.destination);

  // Keycap + case body: parallel resonant bands.
  const up = phase === "up";
  const scale = (kind === "space" ? 0.72 : kind === "big" ? 0.86 : 1) * (up ? 1.25 : 1);
  const body = ctx.createGain();
  for (const b of voice.body) {
    const f = ctx.createBiquadFilter();
    f.type = "bandpass";
    f.frequency.value = jitter(b.freq * scale, 0.07);
    f.Q.value = b.q;
    const g = ctx.createGain();
    g.gain.value = jitter(b.gain, 0.15);
    body.connect(f).connect(g).connect(hp);
  }

  const decay = voice.decay * (kind === "space" ? 1.7 : kind === "big" ? 1.3 : 1) * (up ? 0.7 : 1);
  const level = up ? 0.42 : 1;
  const t0 = 0.001;

  if (!up) {
    tick(ctx, hp, t0, jitter(6000, 0.1), voice.tick);
    if (voice.click) {
      const at = t0 + jitter(0.003, 0.2);
      tick(ctx, hp, at, jitter(4800, 0.06), voice.click, 0.0006);
      tick(ctx, hp, at + 0.0012, jitter(5600, 0.06), voice.click * 0.5, 0.0005);
    }
  }

  // Bottom-out (down) or top-out (up) clack, then a small contact bounce.
  const hit = t0 + (up ? 0 : jitter(0.006, 0.3));
  excite(ctx, body, hit, decay, jitter(level, 0.1));
  excite(ctx, body, hit + jitter(0.0022, 0.3), decay * 0.5, level * jitter(0.22, 0.3));

  // Spacebar: stabilizer wire rattling in its housings.
  if (kind === "space") {
    for (const d of [0.011, 0.017, 0.024]) {
      tick(ctx, hp, hit + jitter(d, 0.15), jitter(2800, 0.15), (up ? 0.08 : 0.14) * Math.random() + 0.04, 0.0012);
    }
  }

  return ctx.startRendering();
}

type Bank = Record<Kind, Record<Phase, AudioBuffer[]>>;

let ctx: AudioContext | null = null;
const banks: Partial<Record<Exclude<SoundProfile, "off">, Promise<Bank>>> = {};
const ready: Partial<Record<Exclude<SoundProfile, "off">, Bank>> = {};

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

/** Pre-render a profile's sounds (a few milliseconds of work). */
export function preloadSounds(profile: SoundProfile) {
  if (profile === "off" || banks[profile]) return;
  const sampleRate = audio()?.sampleRate ?? 44100;
  const voice = VOICES[profile];
  const kinds: Kind[] = ["key", "big", "space"];
  const phases: Phase[] = ["down", "up"];
  banks[profile] = (async () => {
    const bank = {} as Bank;
    for (const kind of kinds) {
      bank[kind] = { down: [], up: [] };
      for (const phase of phases) {
        bank[kind][phase] = await Promise.all(
          Array.from({ length: VARIANTS }, () => renderVariant(sampleRate, voice, kind, phase))
        );
      }
    }
    ready[profile] = bank;
    return bank;
  })();
}

const BIG = new Set(["Enter", "Backspace", "ShiftLeft", "ShiftRight", "CapsLock", "Tab"]);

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

/** Play the sound of a physical key going down or coming back up. */
export function playKey(profile: SoundProfile, volume: number, code: string, phase: Phase) {
  if (profile === "off" || volume <= 0) return;
  const ac = audio();
  if (!ac) return;
  const bank = ready[profile];
  if (!bank) {
    preloadSounds(profile);
    return;
  }
  const kind: Kind = code === "Space" ? "space" : BIG.has(code) ? "big" : "key";
  const variants = bank[kind][phase];
  const src = ac.createBufferSource();
  src.buffer = variants[Math.floor(Math.random() * variants.length)];
  src.playbackRate.value = jitter(1, 0.03);
  const gain = ac.createGain();
  gain.gain.value = volume;
  const pan = ac.createStereoPanner();
  pan.pan.value = ((POSITION.get(code) ?? 0.5) - 0.5) * 0.6;
  src.connect(gain).connect(pan).connect(ac.destination);
  src.start();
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
