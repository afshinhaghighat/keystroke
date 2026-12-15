/**
 * Key sounds synthesized with the Web Audio API — no audio files.
 * Each stroke is a short filtered noise burst (the click of the switch)
 * layered with a pitched body (the cap bottoming out on the plate).
 */

export type SoundProfile = "thock" | "click" | "off";

let ctx: AudioContext | null = null;
let noise: AudioBuffer | null = null;

function audio(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    ctx = new Ctor();
    noise = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.2), ctx.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

const jitter = (value: number, amount = 0.06) =>
  value * (1 + (Math.random() * 2 - 1) * amount);

interface Voice {
  filterType: BiquadFilterType;
  filterFreq: number;
  noiseGain: number;
  noiseDecay: number;
  bodyFreq: number;
  bodyEnd: number;
  bodyGain: number;
  bodyDecay: number;
  bodyType: OscillatorType;
}

const VOICES: Record<Exclude<SoundProfile, "off">, Voice> = {
  thock: {
    filterType: "lowpass",
    filterFreq: 1900,
    noiseGain: 0.55,
    noiseDecay: 0.045,
    bodyFreq: 190,
    bodyEnd: 95,
    bodyGain: 0.5,
    bodyDecay: 0.07,
    bodyType: "sine",
  },
  click: {
    filterType: "highpass",
    filterFreq: 2600,
    noiseGain: 0.45,
    noiseDecay: 0.025,
    bodyFreq: 2400,
    bodyEnd: 1800,
    bodyGain: 0.08,
    bodyDecay: 0.012,
    bodyType: "square",
  },
};

export type StrokeKind = "key" | "space" | "error";

export function playStroke(profile: SoundProfile, volume: number, kind: StrokeKind = "key") {
  if (profile === "off" || volume <= 0) return;
  const ac = audio();
  if (!ac || !noise) return;
  const t = ac.currentTime;
  const out = ac.createGain();
  out.gain.value = volume;
  out.connect(ac.destination);

  if (kind === "error") {
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(220, t);
    osc.frequency.exponentialRampToValueAtTime(110, t + 0.14);
    g.gain.setValueAtTime(0.35, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
    osc.connect(g).connect(out);
    osc.start(t);
    osc.stop(t + 0.17);
    return;
  }

  const v = VOICES[profile];
  const big = kind === "space";

  const src = ac.createBufferSource();
  src.buffer = noise;
  const filter = ac.createBiquadFilter();
  filter.type = v.filterType;
  filter.frequency.value = jitter(big ? v.filterFreq * 0.7 : v.filterFreq);
  const ng = ac.createGain();
  ng.gain.setValueAtTime(jitter(v.noiseGain), t);
  ng.gain.exponentialRampToValueAtTime(0.0001, t + v.noiseDecay * (big ? 1.5 : 1));
  src.connect(filter).connect(ng).connect(out);
  src.start(t, Math.random() * 0.1);
  src.stop(t + 0.12);

  const osc = ac.createOscillator();
  osc.type = v.bodyType;
  const f0 = jitter(big ? v.bodyFreq * 0.75 : v.bodyFreq);
  osc.frequency.setValueAtTime(f0, t);
  osc.frequency.exponentialRampToValueAtTime(jitter(v.bodyEnd), t + v.bodyDecay);
  const bg = ac.createGain();
  bg.gain.setValueAtTime(v.bodyGain, t);
  bg.gain.exponentialRampToValueAtTime(0.0001, t + v.bodyDecay * (big ? 1.4 : 1));
  osc.connect(bg).connect(out);
  osc.start(t);
  osc.stop(t + 0.15);
}
