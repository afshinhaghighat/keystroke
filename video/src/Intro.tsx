import "@fontsource-variable/manrope";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/500.css";
import { type CSSProperties, type ReactNode, useEffect, useState } from "react";
import {
  AbsoluteFill,
  Audio,
  continueRender,
  delayRender,
  Easing,
  interpolate,
  interpolateColors,
  random,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { KEYBOARD_THEMES } from "../../src/lib/keyboard-themes";
import { Keyboard, paletteFor } from "./Keyboard";
import {
  CAPTIONS,
  cue,
  type KeyEvent,
  LEARN_EVENTS,
  OPEN_EVENTS,
  OPEN_TEXT,
  OUTRO_EVENTS,
  OUTRO_LAND,
  OUTRO_URL,
  PROFILE_EVENTS,
  PROFILE_ORDER,
  pressedAt,
  SCENES,
  STYLE_EVENTS,
  STYLE_SWITCH,
  THEME_EVENTS,
  THEME_ORDER,
  THEME_START,
  THEME_STEP,
  VOICE_EVENTS,
  VOICE_TEXT,
} from "./script";

const SANS = "Manrope Variable";
const MONO = "IBM Plex Mono";
const INK_DARK = "#e9ebf1";
const INK_LIGHT = "#12151c";
const FAINT_DARK = "#3c4150";
const FAINT_LIGHT = "#aab0bc";
const ACCENT = "#629200";
const ACCENT_DARK = "#c0f447";
const BRAND = "#9dcb52";
const GRAPHITE = "#16191f";
const out = Easing.bezier(0.22, 1, 0.36, 1);

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// ── Shared pieces ────────────────────────────────────────────────────────────

function useFonts() {
  const [handle] = useState(() => delayRender("fonts"));
  useEffect(() => {
    Promise.all([
      document.fonts.load(`800 80px "${SANS}"`),
      document.fonts.load(`500 80px "${SANS}"`),
      document.fonts.load(`400 40px "${MONO}"`),
      document.fonts.load(`500 40px "${MONO}"`),
    ]).then(() => continueRender(handle));
  }, [handle]);
}

/** Show children only inside [start, end), fading in and out. */
function Scene({ range, children, fadeIn = 8, fadeOut = 8 }: { range: readonly [number, number]; children: ReactNode; fadeIn?: number; fadeOut?: number }) {
  const frame = useCurrentFrame();
  const [s, e] = range;
  if (frame < s - 1 || frame >= e + fadeOut) return null;
  const opacity = Math.min(
    fadeIn ? interpolate(frame, [s, s + fadeIn], [0, 1], clamp) : 1,
    fadeOut ? interpolate(frame, [e - fadeOut, e], [1, 0], clamp) : 1
  );
  return <AbsoluteFill style={{ opacity }}>{children}</AbsoluteFill>;
}

/** Headline whose words rise into place one after another. */
function Words({ text, at, size, color, accent, accentColor, weight = 800, style }: {
  text: string;
  at: number;
  size: number;
  color: string;
  accent?: string[];
  accentColor?: string;
  weight?: number;
  style?: CSSProperties;
}) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div style={{ fontFamily: SANS, fontWeight: weight, fontSize: size, letterSpacing: "-0.035em", lineHeight: 1.05, color, ...style }}>
      {text.split(" ").map((w, i) => {
        const p = spring({ frame: frame - at - i * 3, fps, config: { damping: 200, mass: 0.6 } });
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              marginRight: "0.24em",
              opacity: p,
              transform: `translateY(${(1 - p) * 0.45}em)`,
              filter: `blur(${(1 - p) * 10}px)`,
              color: accent?.includes(w) ? accentColor : undefined,
            }}
          >
            {w}
          </span>
        );
      })}
    </div>
  );
}

function Caret({ color, height, blink }: { color: string; height: number; blink: boolean }) {
  const frame = useCurrentFrame();
  const on = !blink || Math.floor(frame / 15) % 2 === 0;
  return <span style={{ display: "inline-block", width: Math.max(3, height * 0.07), height, background: color, opacity: on ? 1 : 0, verticalAlign: "middle", marginLeft: 2, borderRadius: 2 }} />;
}

/** Text revealed in step with key events (one event per character, shift excluded). */
function Typed({ text, events, size, color, faint, caret, showRest = true }: { text: string; events: KeyEvent[]; size: number; color: string; faint: string; caret: string; showRest?: boolean }) {
  const frame = useCurrentFrame();
  const strokes = events.filter((e) => !e.code.startsWith("Shift"));
  const n = strokes.filter((e) => e.frame <= frame).length;
  const idle = n === strokes.length || (strokes[n] && strokes[n].frame - frame > 6);
  return (
    <div style={{ fontFamily: MONO, fontSize: size, letterSpacing: "-0.01em", whiteSpace: "pre", color }}>
      <span>{text.slice(0, n)}</span>
      <Caret blink={!!idle} color={caret} height={size * 1.05} />
      {showRest && <span style={{ color: faint }}>{text.slice(n)}</span>}
    </div>
  );
}

function Centered({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", ...style }}>{children}</AbsoluteFill>;
}

function Pill({ children, dark, style }: { children: ReactNode; dark?: boolean; style?: CSSProperties }) {
  return (
    <div
      style={{
        fontFamily: MONO,
        fontSize: 24,
        padding: "8px 22px",
        borderRadius: 999,
        color: dark ? "#c9cdd8" : "#4b5162",
        background: dark ? "rgb(255 255 255 / 0.06)" : "rgb(255 255 255 / 0.75)",
        boxShadow: dark ? "inset 0 0 0 1px rgb(255 255 255 / 0.08)" : "inset 0 0 0 1px #dbe0e8",
        ...style,
      }}
    >
      {children}
    </div>
  );
}

// ── Background ───────────────────────────────────────────────────────────────

function Background() {
  const frame = useCurrentFrame();
  const bg = interpolateColors(frame, [0, 500, 535, 948, 966], ["#07080b", "#0c0e13", "#eef1f5", "#eef1f5", GRAPHITE]);
  const themeIdx = Math.max(0, Math.min(5, Math.floor((frame - THEME_START) / THEME_STEP)));
  const inThemes = frame >= SCENES.themes[0] && frame < SCENES.themes[1];
  const theme = THEME_ORDER[themeIdx];
  const glow = frame < 520 ? "rgb(192 244 71 / 0.10)" : inThemes && theme !== "studio" ? `${KEYBOARD_THEMES[theme].accent}33` : frame >= 960 ? "rgb(157 203 82 / 0.22)" : "rgb(98 146 0 / 0.10)";
  const x = 50 + Math.sin(frame / 90) * 18;
  const y = 70 + Math.cos(frame / 110) * 10;
  return (
    <AbsoluteFill style={{ background: bg }}>
      <AbsoluteFill style={{ background: `radial-gradient(60% 55% at ${x}% ${y}%, ${glow}, transparent 70%)` }} />
    </AbsoluteFill>
  );
}

// ── Scenes ───────────────────────────────────────────────────────────────────

function Open() {
  return (
    <Scene fadeIn={0} range={SCENES.open}>
      <Centered>
        <Typed caret={ACCENT_DARK} color={INK_DARK} events={OPEN_EVENTS} faint={FAINT_DARK} size={64} text={OPEN_TEXT} />
      </Centered>
    </Scene>
  );
}

function Silent() {
  const frame = useCurrentFrame();
  const [s] = SCENES.silent;
  const drift = interpolate(frame, [s, s + 105], [30, 0], { ...clamp, easing: out });
  return (
    <Scene range={SCENES.silent}>
      <Centered style={{ top: 360, opacity: 0.16, filter: "blur(1.5px)", transform: `translateY(${drift}px) scale(1.7)` }}>
        <Keyboard palette={paletteFor("studio", true)} />
      </Centered>
      <Centered style={{ textAlign: "center" }}>
        <Words at={cue("silent-1")} color={INK_DARK} size={120} text="Most typing tests" />
        <Words accent={["nothing."]} accentColor={FAINT_DARK} at={cue("silent-2")} color={INK_DARK} size={120} text="sound like nothing." />
      </Centered>
    </Scene>
  );
}

function Voice() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const [s] = SCENES.voice;
  const rise = spring({ frame: frame - s - 6, fps, config: { damping: 18, mass: 0.9 } });
  const pressed = pressedAt(VOICE_EVENTS, frame);
  const lit = new Map([...pressed].map((c) => [c, ACCENT_DARK]));
  const chip = spring({ frame: frame - s - 110, fps, config: { damping: 200 } });
  return (
    <Scene range={SCENES.voice}>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 110 }}>
        <Words accent={["own", "voice."]} accentColor={ACCENT_DARK} at={s + 2} color={INK_DARK} size={92} text="Every key has its own voice." />
        <div style={{ marginTop: 44 }}>
          <Typed caret={ACCENT_DARK} color={INK_DARK} events={VOICE_EVENTS} faint={FAINT_DARK} size={38} text={VOICE_TEXT} />
        </div>
      </AbsoluteFill>
      <Centered style={{ top: 260, transform: `translateY(${(1 - rise) * 380}px) scale(1.42)`, opacity: rise }}>
        <Keyboard lit={lit} palette={paletteFor("studio", true)} pressed={pressed} />
      </Centered>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-end", paddingBottom: 56 }}>
        <Pill dark style={{ opacity: chip, transform: `translateY(${(1 - chip) * 20}px)` }}>
          104 keys · every one recorded on its own
        </Pill>
      </AbsoluteFill>
    </Scene>
  );
}

function Profiles() {
  const frame = useCurrentFrame();
  const [s] = SCENES.profiles;
  const starts = PROFILE_ORDER.map((p) => Math.min(...PROFILE_EVENTS.filter((e) => e.profile === p).map((e) => e.frame)));
  const active = starts.filter((st) => frame >= st - 3).length - 1;
  return (
    <Scene range={SCENES.profiles}>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 200 }}>
        <Words at={s + 2} color="#8a91a2" size={56} text="Four real switches." weight={700} />
      </AbsoluteFill>
      <Centered style={{ flexDirection: "row", gap: 90, top: 40 }}>
        {PROFILE_ORDER.map((p, i) => {
          const on = i === active;
          const evs = PROFILE_EVENTS.filter((e) => e.profile === p && e.frame <= frame);
          const level = evs.reduce((sum, e) => sum + Math.exp(-(frame - e.frame) / 4), 0);
          return (
            <div key={p} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 34 }}>
              <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 116, letterSpacing: "-0.04em", color: on ? INK_DARK : FAINT_DARK, transform: `scale(${on ? 1.04 : 1})` }}>
                {p[0].toUpperCase() + p.slice(1)}
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 5, height: 90 }}>
                {Array.from({ length: 22 }, (_, j) => {
                  const shape = 0.35 + random(`${p}-${j}`) * 0.65;
                  const center = 1 - Math.abs(j - 10.5) / 13;
                  const h = 6 + Math.min(84, level * 70 * shape * center);
                  return <div key={j} style={{ width: 7, height: h, borderRadius: 4, background: on ? ACCENT_DARK : "#262a35" }} />;
                })}
              </div>
            </div>
          );
        })}
      </Centered>
    </Scene>
  );
}

function Styles() {
  const frame = useCurrentFrame();
  const [s] = SCENES.styles;
  const t = interpolate(frame, [STYLE_SWITCH - 6, STYLE_SWITCH + 8], [0, 1], { ...clamp, easing: out });
  const pressed = pressedAt(STYLE_EVENTS, frame);
  const lit = new Map([...pressed].map((c) => [c, ACCENT]));
  const ink = interpolateColors(frame, [s, s + 25], [INK_DARK, INK_LIGHT]);
  return (
    <Scene range={SCENES.styles}>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 130 }}>
        <Words accent={["Mac."]} accentColor={ACCENT} at={s + 4} color={ink} size={100} text="Mechanical or Mac." />
      </AbsoluteFill>
      <Centered style={{ top: 150, opacity: 1 - t, transform: `scale(${1.45 - t * 0.12})` }}>
        <Keyboard lit={lit} palette={paletteFor("studio", false)} pressed={pressed} />
      </Centered>
      <Centered style={{ top: 150, opacity: t, transform: `scale(${1.62 + (1 - t) * 0.12})` }}>
        <Keyboard lit={lit} palette={paletteFor("studio", false, "mac")} pressed={pressed} style="mac" />
      </Centered>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-end", paddingBottom: 56 }}>
        <Pill>{t < 0.5 ? "mechanical · 75% · sculpted caps" : "mac · low profile · scissor keys"}</Pill>
      </AbsoluteFill>
    </Scene>
  );
}

function Themes() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const [s] = SCENES.themes;
  const idx = Math.max(0, Math.min(5, Math.floor((frame - THEME_START) / THEME_STEP)));
  const theme = THEME_ORDER[idx];
  const pop = spring({ frame: frame - (THEME_START + idx * THEME_STEP), fps, config: { damping: 12, mass: 0.5 } });
  const name = theme === "studio" ? "Studio" : KEYBOARD_THEMES[theme].label;
  return (
    <Scene range={SCENES.themes}>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 130 }}>
        <Words accent={["colorways."]} accentColor={ACCENT} at={s + 2} color={INK_LIGHT} size={100} text="Six colorways." />
      </AbsoluteFill>
      <Centered style={{ top: 150, transform: `scale(${1.42 + (1 - pop) * 0.03})` }}>
        <Keyboard palette={paletteFor(theme, false)} pressed={pressedAt(THEME_EVENTS, frame)} />
      </Centered>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-end", paddingBottom: 56 }}>
        <Pill>
          {String(idx + 1).padStart(2, "0")} / 06 · {name}
        </Pill>
      </AbsoluteFill>
    </Scene>
  );
}

const HOME_CODES = new Set(["KeyA", "KeyS", "KeyD", "KeyF", "KeyJ", "KeyK", "KeyL", "Semicolon", "Space"]);
const LESSONS = ["f j", "d k", "s l", "a ;", "g h", "e i"];

function Learn() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const [s] = SCENES.learn;
  const pressed = pressedAt(LEARN_EVENTS, frame);
  return (
    <Scene range={SCENES.learn}>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 96 }}>
        <Words accent={["ten", "fingers."]} accentColor={ACCENT} at={cue("learn")} color={INK_LIGHT} size={92} text="Learn all ten fingers." />
        <div style={{ display: "flex", gap: 16, marginTop: 36 }}>
          {LESSONS.map((l, i) => {
            const p = spring({ frame: frame - s - 14 - i * 4, fps, config: { damping: 200 } });
            const stars = Math.max(0, Math.min(3, Math.floor((frame - s - 30 - i * 10) / 6)));
            const locked = i >= 4;
            return (
              <div
                key={l}
                style={{
                  opacity: p,
                  transform: `translateY(${(1 - p) * 16}px)`,
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  padding: "12px 20px",
                  borderRadius: 18,
                  background: locked ? "transparent" : "#ffffff",
                  boxShadow: "inset 0 0 0 1px #dbe0e8",
                  fontFamily: MONO,
                  fontSize: 26,
                  color: locked ? FAINT_LIGHT : INK_LIGHT,
                }}
              >
                {l}
                <span style={{ fontFamily: SANS, fontSize: 18, letterSpacing: 2, color: locked ? "#c9ced8" : "#f5a524" }}>
                  {locked ? "locked" : "★".repeat(stars) + "☆".repeat(3 - stars)}
                </span>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
      <Centered style={{ top: 170, transform: "scale(1.36)" }}>
        <Keyboard fingerColors focus={HOME_CODES} palette={paletteFor("studio", false)} pressed={pressed} />
      </Centered>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-end", paddingBottom: 48 }}>
        <Pill>22 lessons · home row to full speed</Pill>
      </AbsoluteFill>
    </Scene>
  );
}

function Results() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const [s] = SCENES.results;
  const t = interpolate(frame, [s + 6, s + 46], [0, 1], { ...clamp, easing: out });
  const wpm = Math.round(96 * t);
  const acc = Math.round(99 * t);
  const pts = Array.from({ length: 30 }, (_, i) => 40 + i * 1.6 + random(`w${i}`) * 26 + (i > 20 ? 8 : 0));
  const W = 1000;
  const H = 150;
  const path = pts.map((v, i) => `${i === 0 ? "M" : "L"} ${(i / (pts.length - 1)) * W} ${H - ((v - 30) / 70) * H}`).join(" ");
  const draw = interpolate(frame, [s + 10, s + 60], [0, 1], { ...clamp, easing: out });
  const badge = spring({ frame: frame - s - 50, fps, config: { damping: 11, mass: 0.6 } });
  const label: CSSProperties = { fontFamily: MONO, fontSize: 24, letterSpacing: 4, color: "#8a91a2", textTransform: "uppercase" };
  return (
    <Scene range={SCENES.results}>
      <Centered style={{ gap: 30 }}>
        <div style={{ display: "flex", gap: 160, alignItems: "flex-end" }}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 250, letterSpacing: "-0.05em", lineHeight: 1, color: ACCENT, fontVariantNumeric: "tabular-nums" }}>{wpm}</div>
            <div style={label}>wpm</div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 250, letterSpacing: "-0.05em", lineHeight: 1, color: INK_LIGHT, fontVariantNumeric: "tabular-nums" }}>
              {acc}
              <span style={{ color: FAINT_LIGHT }}>%</span>
            </div>
            <div style={label}>accuracy</div>
          </div>
        </div>
        <Pill style={{ opacity: badge, transform: `scale(${0.8 + badge * 0.2})`, color: ACCENT, fontWeight: 500 }}>new personal best</Pill>
        <svg height={H + 10} style={{ overflow: "visible", marginTop: 10 }} width={W}>
          <path d={path} fill="none" pathLength={1} stroke={ACCENT} strokeDasharray="1 1" strokeDashoffset={1 - draw} strokeLinecap="round" strokeLinejoin="round" strokeWidth={5} />
        </svg>
      </Centered>
    </Scene>
  );
}

function Outro() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const [s] = SCENES.outro;
  const land = spring({ frame: frame - OUTRO_LAND + 6, fps, config: { damping: 10, mass: 0.7 } });
  const press = frame >= OUTRO_LAND && frame < OUTRO_LAND + 6 ? 3 : 0;
  const tag = spring({ frame: frame - cue("tagline"), fps, config: { damping: 200 } });
  const urlEvents = OUTRO_EVENTS.slice(1);
  return (
    <Scene fadeOut={0} range={[s, 1081]}>
      <Centered style={{ gap: 28 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 34, transform: `scale(${0.6 + land * 0.4})`, opacity: Math.min(1, land * 1.5) }}>
          <svg height={150} style={{ transform: `translateY(${press}px)` }} viewBox="0 0 32 32" width={150}>
            <rect fill="#3a414e" height="26" rx="6" width="28" x="2" y="4" />
            <rect fill={BRAND} height="19" rx="4.5" width="22" x="5" y="3" />
            <path d="M15.2 6.4v9.6a2.2 2.2 0 0 0 2.2 2.2h1.8M12.2 10.4h7" fill="none" stroke="#11150a" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.6" />
          </svg>
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 170, letterSpacing: "-0.05em", color: "#ffffff" }}>typecast</div>
        </div>
        <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 46, color: ACCENT_DARK, opacity: tag, transform: `translateY(${(1 - tag) * 18}px)` }}>
          Type like you mean it.
        </div>
        <div style={{ marginTop: 30 }}>
          <Typed caret={ACCENT_DARK} color="rgb(255 255 255 / 0.7)" events={urlEvents} faint="transparent" showRest={false} size={28} text={OUTRO_URL} />
        </div>
      </Centered>
    </Scene>
  );
}

/** Subtitles for narration lines that are not already written on screen, so the video works muted. */
function Captions() {
  const frame = useCurrentFrame();
  const line = CAPTIONS.find((c) => frame >= c.from - 4 && frame < c.to + 10);
  if (!line) return null;
  const fade = Math.min(interpolate(frame, [line.from - 4, line.from + 4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }), interpolate(frame, [line.to + 2, line.to + 10], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 14, pointerEvents: "none" }}>
      <div
        style={{
          fontFamily: SANS,
          fontWeight: 600,
          fontSize: 29,
          color: "#ffffff",
          background: "rgb(22 25 31 / 0.82)",
          borderRadius: 14,
          padding: "8px 22px",
          opacity: fade,
          transform: `translateY(${(1 - fade) * 10}px)`,
        }}
      >
        {line.text}
      </div>
    </AbsoluteFill>
  );
}

export function Intro() {
  useFonts();
  return (
    <AbsoluteFill>
      <Background />
      <Open />
      <Silent />
      <Voice />
      <Profiles />
      <Styles />
      <Themes />
      <Learn />
      <Results />
      <Outro />
      <Captions />
      <Audio src={staticFile("soundtrack.wav")} />
    </AbsoluteFill>
  );
}
