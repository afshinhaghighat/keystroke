/** The app's on-screen keyboard, redrawn with inline styles for frame-exact rendering. */
import type { CSSProperties, ReactNode } from "react";
import { KEYBOARD_THEMES, type KeyboardTheme } from "../../src/lib/keyboard-themes";
import { type Finger, type KeyboardStyle, type KeyDef, rowsFor } from "../../src/lib/layout";

export interface Palette {
  caseTop: string;
  caseBottom: string;
  plate: string;
  alpha: string;
  mod: string;
  accent: string;
  legendAlpha: string;
  legendMod: string;
  legendAccent: string;
}

const STUDIO_DARK: Palette = {
  caseTop: "#23262e",
  caseBottom: "#15171c",
  plate: "#0b0c10",
  alpha: "#4a505d",
  mod: "#2a2e36",
  accent: "#c0f447",
  legendAlpha: "#e3e6ec",
  legendMod: "#a2a9b6",
  legendAccent: "#131809",
};
const STUDIO_LIGHT: Palette = {
  caseTop: "#e4e7ec",
  caseBottom: "#c6cbd4",
  plate: "#2b2f38",
  alpha: "#f3f4f6",
  mod: "#a9b0bd",
  accent: "#629200",
  legendAlpha: "#3a404c",
  legendMod: "#ffffff",
  legendAccent: "#0f1405",
};
const MAC_LIGHT: Palette = { ...STUDIO_LIGHT, caseTop: "#e9ebee", caseBottom: "#d4d7dd", alpha: "#fcfcfd", mod: "#fcfcfd", legendAlpha: "#4b505a", legendMod: "#4b505a" };

export function paletteFor(theme: KeyboardTheme, dark: boolean, style: KeyboardStyle = "mechanical"): Palette {
  if (theme === "studio") return style === "mac" ? (dark ? { ...STUDIO_DARK, alpha: "#1d1e22", mod: "#1d1e22" } : MAC_LIGHT) : dark ? STUDIO_DARK : STUDIO_LIGHT;
  const c = KEYBOARD_THEMES[theme];
  return style === "mac" ? { ...c, mod: c.alpha, legendMod: c.legendAlpha } : c;
}

export const FINGER_COLOR: Record<Finger, string> = {
  "L-pinky": "#f7a8cb",
  "L-ring": "#bda8ff",
  "L-middle": "#8ccbff",
  "L-index": "#7fe3bb",
  thumb: "#d4dae4",
  "R-index": "#fcd56b",
  "R-middle": "#8ccbff",
  "R-ring": "#bda8ff",
  "R-pinky": "#f7a8cb",
};

const UNIT = { mechanical: 46, mac: 44 };
const GAP = { mechanical: 3, mac: 6 };
const isMod = (k: KeyDef) => !k.base && k.code !== "Space";

interface Props {
  style?: KeyboardStyle;
  palette: Palette;
  pressed?: Set<string>;
  /** Keys lit with a color (e.g. the accent, or a finger color). */
  lit?: Map<string, string>;
  fingerColors?: boolean;
  /** Keys not in this set are dimmed. */
  focus?: Set<string> | null;
  styleProp?: CSSProperties;
}

export function Keyboard({ style = "mechanical", palette: p, pressed, lit, fingerColors, focus, styleProp }: Props) {
  const unit = UNIT[style];
  const gap = GAP[style];
  const rows = rowsFor(style).map((row, i) => {
    const allHalf = row.every((k) => k.half);
    const rowH = allHalf ? Math.round(unit * 0.55) : unit;
    const items: ReactNode[] = [];
    for (let j = 0; j < row.length; j++) {
      const key = row[j];
      const w = key.width * unit + (key.width - 1) * gap;
      const cap = (k: KeyDef, h: number) => {
        // With a focus set, only focused keys get finger colors; the rest stay plain (no dimming).
        const tinted = fingerColors && !isMod(k) && (!focus || focus.has(k.code));
        const color = lit?.get(k.code) ?? (tinted ? mixFinger(k, p) : undefined);
        const props = { k, w: k.width * unit + (k.width - 1) * gap, h, p, down: !!pressed?.has(k.code), color, dim: false };
        return style === "mac" ? <Flat key={k.code} {...props} /> : <Cap key={k.code} {...props} />;
      };
      if (!allHalf && key.half) {
        const stack: KeyDef[] = [];
        while (j < row.length && row[j].half) stack.push(row[j++]);
        j--;
        items.push(
          <div key={stack[0].code} style={{ display: "flex", flexDirection: "column", gap }}>
            {stack.map((k) => cap(k, (unit - gap) / 2))}
          </div>
        );
      } else items.push(cap(key, rowH));
      void w;
    }
    return (
      <div key={i} style={{ display: "flex", gap, marginBottom: style === "mechanical" && i === 0 ? 5 : 0 }}>
        {items}
      </div>
    );
  });

  if (style === "mac") {
    return (
      <div
        style={{
          display: "inline-flex",
          flexDirection: "column",
          gap,
          padding: 10,
          borderRadius: 16,
          background: `linear-gradient(180deg, ${p.caseTop}, ${p.caseBottom})`,
          boxShadow: "inset 0 1px 0 rgb(255 255 255 / 0.35), 0 40px 80px -30px rgb(10 14 30 / 0.5)",
          ...styleProp,
        }}
      >
        {rows}
      </div>
    );
  }
  return (
    <div
      style={{
        display: "inline-block",
        padding: 14,
        borderRadius: 20,
        background: `linear-gradient(180deg, ${p.caseTop}, ${p.caseBottom})`,
        boxShadow: "inset 0 1px 0 rgb(255 255 255 / 0.25), inset 0 -2px 0 rgb(0 0 0 / 0.25), 0 50px 90px -35px rgb(5 8 20 / 0.7)",
        ...styleProp,
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", gap, padding: 5, borderRadius: 10, background: p.plate, boxShadow: "inset 0 2px 6px rgb(0 0 0 / 0.6)" }}>
        {rows}
      </div>
    </div>
  );
}

function mixFinger(k: KeyDef, p: Palette) {
  return `color-mix(in srgb, ${FINGER_COLOR[k.finger]} 75%, ${p.alpha})`;
}

const topLegend = (k: KeyDef) => (k.shift && k.base && k.shift !== k.base && !/^[a-z]$/.test(k.base) ? k.shift : null);

interface CapProps {
  k: KeyDef;
  w: number;
  h: number;
  p: Palette;
  down: boolean;
  color?: string;
  dim: boolean;
}

function Cap({ k, w, h, p, down, color, dim }: CapProps) {
  const accent = k.code === "Escape" || k.code === "Enter";
  const cap = color ?? (accent ? p.accent : isMod(k) ? p.mod : p.alpha);
  const legend = color ? (color === p.accent ? p.legendAccent : "#1f2430") : accent ? p.legendAccent : isMod(k) ? p.legendMod : p.legendAlpha;
  const wide = k.width > 1.3 && isMod(k);
  const top = topLegend(k);
  return (
    <div
      style={{
        position: "relative",
        width: w,
        height: h,
        borderRadius: 7,
        opacity: dim ? 0.35 : 1,
        background: `linear-gradient(180deg, color-mix(in srgb, ${cap} 78%, black), color-mix(in srgb, ${cap} 62%, black))`,
        boxShadow: down ? "none" : "0 2px 1px rgb(0 0 0 / 0.45)",
        transform: down ? "translateY(2px)" : undefined,
      }}
    >
      <div
        style={{
          position: "absolute",
          top: down ? 3 : 2,
          left: 4,
          right: 4,
          bottom: down ? 4 : 7,
          borderRadius: 6,
          display: "flex",
          flexDirection: wide ? "row" : "column",
          alignItems: wide ? "flex-start" : "center",
          justifyContent: wide ? "flex-start" : "center",
          padding: wide ? "6px 8px" : 0,
          fontFamily: "Manrope Variable",
          fontWeight: 600,
          fontSize: wide || /^F\d/.test(k.code) ? 10 : 11,
          color: legend,
          background: `linear-gradient(180deg, color-mix(in srgb, ${cap} 88%, white), ${cap} 55%, color-mix(in srgb, ${cap} 94%, black))`,
          boxShadow: "inset 0 1px 0 rgb(255 255 255 / 0.22), inset 0 -1px 1px rgb(0 0 0 / 0.12)",
        }}
      >
        {top && <span style={{ fontSize: 9, lineHeight: 1, opacity: 0.7 }}>{top}</span>}
        <span style={{ lineHeight: top ? 1 : undefined, marginTop: top ? 2 : 0 }}>{k.label}</span>
        {k.bump && <span style={{ position: "absolute", bottom: 5, left: "50%", width: 12, height: 2, marginLeft: -6, borderRadius: 2, background: "currentColor", opacity: 0.45 }} />}
      </div>
    </div>
  );
}

function Flat({ k, w, h, p, down, color, dim }: CapProps) {
  const fill = color ?? p.alpha;
  const legend = color ? (color === p.accent ? p.legendAccent : "#1f2430") : p.legendAlpha;
  const mod = isMod(k) && k.width > 1;
  const right = ["Backspace", "Enter", "ShiftRight", "MetaRight", "AltRight"].includes(k.code);
  const small = k.half || isMod(k);
  const top = topLegend(k);
  return (
    <div
      style={{
        position: "relative",
        width: w,
        height: h,
        borderRadius: 6,
        display: "flex",
        flexDirection: mod ? "row" : "column",
        alignItems: mod ? "flex-end" : "center",
        justifyContent: mod ? (right ? "flex-end" : "flex-start") : "center",
        padding: mod ? "0 6px 4px" : 0,
        opacity: dim ? 0.35 : 1,
        background: fill,
        color: legend,
        fontFamily: "Manrope Variable",
        fontWeight: 500,
        fontSize: small ? 9 : 12,
        boxShadow: down ? "inset 0 1px 2px rgb(0 0 0 / 0.25)" : "0 1px 0 rgb(0 0 0 / 0.22), inset 0 0.5px 0 rgb(255 255 255 / 0.4)",
        filter: down ? "brightness(0.92)" : undefined,
        transform: down ? "scale(0.97)" : undefined,
      }}
    >
      {top && <span style={{ fontSize: 9, lineHeight: 1, opacity: 0.75 }}>{top}</span>}
      <span style={{ marginTop: top ? 2 : 0, lineHeight: top ? 1 : undefined }}>{k.code === "Lock" ? "" : k.label}</span>
      {k.bump && <span style={{ position: "absolute", bottom: 5, left: "50%", width: 12, height: 2, marginLeft: -6, borderRadius: 2, background: "currentColor", opacity: 0.4 }} />}
    </div>
  );
}
