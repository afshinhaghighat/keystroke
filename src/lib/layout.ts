/**
 * US QWERTY layout annotated with the finger that should press each key
 * in standard ten-finger touch typing.
 */

export type Hand = "left" | "right";

export type Finger =
  | "L-pinky"
  | "L-ring"
  | "L-middle"
  | "L-index"
  | "thumb"
  | "R-index"
  | "R-middle"
  | "R-ring"
  | "R-pinky";

export interface KeyDef {
  /** KeyboardEvent.code */
  code: string;
  /** Character produced without shift (empty for modifier keys). */
  base: string;
  /** Character produced with shift. */
  shift: string;
  /** Label shown on the keycap. */
  label: string;
  /** Width in key units (1 = a letter key). */
  width: number;
  finger: Finger;
  /** Home-row resting key. */
  home?: boolean;
  /** Tactile bump (F and J). */
  bump?: boolean;
}

const k = (
  code: string,
  base: string,
  shift: string,
  finger: Finger,
  extra: Partial<KeyDef> = {}
): KeyDef => ({
  code,
  base,
  shift,
  label: extra.label ?? (base.length === 1 ? base.toUpperCase() : base),
  width: 1,
  finger,
  ...extra,
});

export const ROWS: KeyDef[][] = [
  [
    k("Backquote", "`", "~", "L-pinky", { label: "`" }),
    k("Digit1", "1", "!", "L-pinky"),
    k("Digit2", "2", "@", "L-ring"),
    k("Digit3", "3", "#", "L-middle"),
    k("Digit4", "4", "$", "L-index"),
    k("Digit5", "5", "%", "L-index"),
    k("Digit6", "6", "^", "R-index"),
    k("Digit7", "7", "&", "R-index"),
    k("Digit8", "8", "*", "R-middle"),
    k("Digit9", "9", "(", "R-ring"),
    k("Digit0", "0", ")", "R-pinky"),
    k("Minus", "-", "_", "R-pinky"),
    k("Equal", "=", "+", "R-pinky"),
    k("Backspace", "", "", "R-pinky", { label: "delete", width: 2 }),
  ],
  [
    k("Tab", "", "", "L-pinky", { label: "tab", width: 1.5 }),
    k("KeyQ", "q", "Q", "L-pinky"),
    k("KeyW", "w", "W", "L-ring"),
    k("KeyE", "e", "E", "L-middle"),
    k("KeyR", "r", "R", "L-index"),
    k("KeyT", "t", "T", "L-index"),
    k("KeyY", "y", "Y", "R-index"),
    k("KeyU", "u", "U", "R-index"),
    k("KeyI", "i", "I", "R-middle"),
    k("KeyO", "o", "O", "R-ring"),
    k("KeyP", "p", "P", "R-pinky"),
    k("BracketLeft", "[", "{", "R-pinky", { label: "[" }),
    k("BracketRight", "]", "}", "R-pinky", { label: "]" }),
    k("Backslash", "\\", "|", "R-pinky", { label: "\\", width: 1.5 }),
  ],
  [
    k("CapsLock", "", "", "L-pinky", { label: "caps", width: 1.75 }),
    k("KeyA", "a", "A", "L-pinky", { home: true }),
    k("KeyS", "s", "S", "L-ring", { home: true }),
    k("KeyD", "d", "D", "L-middle", { home: true }),
    k("KeyF", "f", "F", "L-index", { home: true, bump: true }),
    k("KeyG", "g", "G", "L-index"),
    k("KeyH", "h", "H", "R-index"),
    k("KeyJ", "j", "J", "R-index", { home: true, bump: true }),
    k("KeyK", "k", "K", "R-middle", { home: true }),
    k("KeyL", "l", "L", "R-ring", { home: true }),
    k("Semicolon", ";", ":", "R-pinky", { home: true, label: ";" }),
    k("Quote", "'", '"', "R-pinky", { label: "'" }),
    k("Enter", "", "", "R-pinky", { label: "return", width: 2.25 }),
  ],
  [
    k("ShiftLeft", "", "", "L-pinky", { label: "shift", width: 2.25 }),
    k("KeyZ", "z", "Z", "L-pinky"),
    k("KeyX", "x", "X", "L-ring"),
    k("KeyC", "c", "C", "L-middle"),
    k("KeyV", "v", "V", "L-index"),
    k("KeyB", "b", "B", "L-index"),
    k("KeyN", "n", "N", "R-index"),
    k("KeyM", "m", "M", "R-index"),
    k("Comma", ",", "<", "R-middle", { label: "," }),
    k("Period", ".", ">", "R-ring", { label: "." }),
    k("Slash", "/", "?", "R-pinky", { label: "/" }),
    k("ShiftRight", "", "", "R-pinky", { label: "shift", width: 2.75 }),
  ],
  [
    k("Fn", "", "", "L-pinky", { label: "fn" }),
    k("ControlLeft", "", "", "L-pinky", { label: "ctrl", width: 1.25 }),
    k("AltLeft", "", "", "L-pinky", { label: "opt", width: 1.25 }),
    k("MetaLeft", "", "", "thumb", { label: "cmd", width: 1.5 }),
    k("Space", " ", " ", "thumb", { label: "", width: 6 }),
    k("MetaRight", "", "", "thumb", { label: "cmd", width: 1.5 }),
    k("AltRight", "", "", "R-pinky", { label: "opt", width: 1.25 }),
    k("ControlRight", "", "", "R-pinky", { label: "ctrl", width: 1.25 }),
  ],
];

export const ALL_KEYS: KeyDef[] = ROWS.flat();

const byChar = new Map<string, { key: KeyDef; shifted: boolean }>();
for (const key of ALL_KEYS) {
  if (key.base) byChar.set(key.base, { key, shifted: false });
  if (key.shift && key.shift !== key.base && !byChar.has(key.shift)) {
    byChar.set(key.shift, { key, shifted: true });
  }
}

export function handOf(finger: Finger): Hand | null {
  if (finger === "thumb") return null;
  return finger.startsWith("L") ? "left" : "right";
}

/**
 * Everything needed to press a character: the key itself, plus the
 * opposite-hand shift key when the character needs shift.
 */
export function strokeFor(
  char: string
): { key: KeyDef; shiftKey: KeyDef | null } | null {
  const hit = byChar.get(char);
  if (!hit) return null;
  if (!hit.shifted) return { key: hit.key, shiftKey: null };
  const hand = handOf(hit.key.finger);
  const shiftCode = hand === "left" ? "ShiftRight" : "ShiftLeft";
  const shiftKey = ALL_KEYS.find((key) => key.code === shiftCode) ?? null;
  return { key: hit.key, shiftKey };
}

export const FINGER_NAMES: Record<Finger, string> = {
  "L-pinky": "Left pinky",
  "L-ring": "Left ring finger",
  "L-middle": "Left middle finger",
  "L-index": "Left index finger",
  thumb: "Either thumb",
  "R-index": "Right index finger",
  "R-middle": "Right middle finger",
  "R-ring": "Right ring finger",
  "R-pinky": "Right pinky",
};

/** CSS variable holding each finger's color (defined in index.css). */
export const FINGER_VAR: Record<Finger, string> = {
  "L-pinky": "var(--f-pinky)",
  "L-ring": "var(--f-ring)",
  "L-middle": "var(--f-middle)",
  "L-index": "var(--f-index-l)",
  thumb: "var(--f-thumb)",
  "R-index": "var(--f-index-r)",
  "R-middle": "var(--f-middle)",
  "R-ring": "var(--f-ring)",
  "R-pinky": "var(--f-pinky)",
};
