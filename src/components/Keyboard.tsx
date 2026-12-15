import { useEffect, useState } from "react";
import { FINGER_VAR, type KeyDef, ROWS, strokeFor } from "../lib/layout";

interface KeyboardProps {
  /** Next character the user should type; its key (and shift) get highlighted. */
  nextChar?: string | null;
  /** Tint every key with the color of the finger that presses it. */
  fingerColors?: boolean;
  /** Keys in focus for the current lesson; others are dimmed. */
  focusChars?: Set<string> | null;
  className?: string;
}

const UNIT = 44;
const GAP = 6;

export function Keyboard({ nextChar, fingerColors, focusChars, className = "" }: KeyboardProps) {
  const pressed = usePressedKeys();
  const stroke = nextChar ? strokeFor(nextChar) : null;
  const targets = new Set<string>();
  if (stroke) {
    targets.add(stroke.key.code);
    if (stroke.shiftKey) targets.add(stroke.shiftKey.code);
  }

  return (
    <div
      aria-hidden
      className={`inline-flex select-none flex-col rounded-[22px] bg-sunken p-3 shadow-[inset_0_1px_0_rgb(255_255_255/0.5),0_20px_40px_-24px_rgb(15_20_40/0.35)] ring-1 ring-line dark:shadow-[0_20px_40px_-24px_rgb(0_0_0/0.8)] ${className}`}
      style={{ gap: GAP }}
    >
      {ROWS.map((row, i) => (
        <div className="flex" key={i} style={{ gap: GAP }}>
          {row.map((key) => (
            <Key
              dim={!!focusChars && !inFocus(key, focusChars)}
              fingerColors={!!fingerColors}
              key={key.code}
              keyDef={key}
              pressed={pressed.has(key.code)}
              target={targets.has(key.code)}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

function inFocus(key: KeyDef, focus: Set<string>) {
  if (key.code === "Space") return true;
  if (key.code.startsWith("Shift")) return [...focus].some((c) => c !== c.toLowerCase());
  return focus.has(key.base) || focus.has(key.shift);
}

function Key({
  keyDef,
  pressed,
  target,
  fingerColors,
  dim,
}: {
  keyDef: KeyDef;
  pressed: boolean;
  target: boolean;
  fingerColors: boolean;
  dim: boolean;
}) {
  const width = keyDef.width * UNIT + (keyDef.width - 1) * GAP;
  const tint = FINGER_VAR[keyDef.finger];
  const face = fingerColors
    ? `color-mix(in srgb, ${tint} ${dim ? 22 : 55}%, var(--key-face))`
    : "var(--key-face)";
  const isWide = keyDef.width > 1;

  return (
    <div
      className={`relative rounded-[9px] transition-[transform,opacity] duration-75 ${target ? "key-target z-10" : ""}`}
      style={{
        width,
        height: UNIT,
        background: "var(--key-side)",
        opacity: dim ? 0.45 : 1,
        transform: pressed ? "translateY(2px)" : undefined,
      }}
    >
      <div
        className={`absolute inset-x-0 top-0 flex rounded-[9px] px-2 font-semibold text-[11px] transition-[bottom] duration-75 ${
          isWide ? "items-end justify-start pb-1.5" : "items-center justify-center"
        }`}
        style={{
          bottom: pressed ? 1 : 3,
          background: target ? "var(--accent)" : face,
          color: target ? "var(--accent-ink)" : "var(--key-text)",
          boxShadow: "inset 0 1px 0 rgb(255 255 255 / 0.35)",
        }}
      >
        {keyDef.shift && keyDef.shift !== keyDef.label && !/^[A-Z]$/.test(keyDef.label) && (
          <span className="absolute top-1 left-1.5 text-[9px] opacity-55">{keyDef.shift}</span>
        )}
        <span className={isWide ? "lowercase opacity-80" : ""}>{keyDef.label}</span>
        {keyDef.bump && (
          <span className="absolute bottom-1.5 left-1/2 h-[2px] w-2.5 -translate-x-1/2 rounded-full bg-current opacity-50" />
        )}
      </div>
    </div>
  );
}

/** Physical keys currently held down, by KeyboardEvent.code. */
function usePressedKeys() {
  const [pressed, setPressed] = useState<Set<string>>(() => new Set());
  useEffect(() => {
    const down = (e: KeyboardEvent) =>
      setPressed((s) => (s.has(e.code) ? s : new Set(s).add(e.code)));
    const up = (e: KeyboardEvent) =>
      setPressed((s) => {
        if (!s.has(e.code)) return s;
        const next = new Set(s);
        next.delete(e.code);
        return next;
      });
    const clear = () => setPressed(new Set());
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", clear);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", clear);
    };
  }, []);
  return pressed;
}
