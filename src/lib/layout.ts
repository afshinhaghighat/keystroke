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
  /** Half-height key (Mac function row, up/down arrows). */
  half?: boolean;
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
    k("Escape", "", "", "L-pinky", { label: "esc" }),
    k("F1", "", "", "L-ring", { label: "F1" }),
    k("F2", "", "", "L-middle", { label: "F2" }),
    k("F3", "", "", "L-index", { label: "F3" }),
    k("F4", "", "", "L-index", { label: "F4" }),
    k("F5", "", "", "R-index", { label: "F5" }),
    k("F6", "", "", "R-index", { label: "F6" }),
    k("F7", "", "", "R-middle", { label: "F7" }),
    k("F8", "", "", "R-ring", { label: "F8" }),
    k("F9", "", "", "R-pinky", { label: "F9" }),
    k("F10", "", "", "R-pinky", { label: "F10" }),
    k("F11", "", "", "R-pinky", { label: "F11" }),
    k("F12", "", "", "R-pinky", { label: "F12" }),
    k("PrintScreen", "", "", "R-pinky", { label: "prt" }),
    k("Delete", "", "", "R-pinky", { label: "del" }),
    k("Insert", "", "", "R-pinky", { label: "ins" }),
  ],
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
    k("Backspace", "", "", "R-pinky", { label: "backspace", width: 2 }),
    k("PageUp", "", "", "R-pinky", { label: "pgup" }),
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
    k("PageDown", "", "", "R-pinky", { label: "pgdn" }),
  ],
  [
    k("CapsLock", "", "", "L-pinky", { label: "caps lock", width: 1.75 }),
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
    k("Home", "", "", "R-pinky", { label: "home" }),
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
    k("ShiftRight", "", "", "R-pinky", { label: "shift", width: 1.75 }),
    k("ArrowUp", "", "", "R-middle", { label: "↑" }),
    k("End", "", "", "R-pinky", { label: "end" }),
  ],
  [
    k("ControlLeft", "", "", "L-pinky", { label: "ctrl", width: 1.25 }),
    k("AltLeft", "", "", "L-pinky", { label: "opt", width: 1.25 }),
    k("MetaLeft", "", "", "thumb", { label: "⌘", width: 1.25 }),
    k("Space", " ", " ", "thumb", { label: "", width: 6.25 }),
    k("MetaRight", "", "", "thumb", { label: "⌘" }),
    k("Fn", "", "", "R-pinky", { label: "fn" }),
    k("ControlRight", "", "", "R-pinky", { label: "ctrl" }),
    k("ArrowLeft", "", "", "R-index", { label: "←" }),
    k("ArrowDown", "", "", "R-middle", { label: "↓" }),
    k("ArrowRight", "", "", "R-ring", { label: "→" }),
  ],
];

export type KeyboardStyle = "mechanical" | "mac";

const half = (key: KeyDef): KeyDef => ({ ...key, half: true });
const find = (code: string) => {
  const key = ROWS.flat().find((k) => k.code === code);
  if (!key) throw new Error(`Unknown key ${code}`);
  return key;
};
const resize = (code: string, width: number, label?: string): KeyDef => ({
  ...find(code),
  width,
  ...(label ? { label } : {}),
});

/** Compact Mac layout: half-height function row, flat keys, inverted-T arrows with half-height up/down. */
export const MAC_ROWS: KeyDef[][] = [
  [
    half(resize("Escape", 1.5)),
    ...["F1", "F2", "F3", "F4", "F5", "F6", "F7", "F8", "F9", "F10", "F11", "F12"].map((c) => half(find(c))),
    half(k("Lock", "", "", "R-pinky", { label: "" })),
  ],
  [...ROWS[1].slice(0, 13), resize("Backspace", 1.5, "delete")],
  [...ROWS[2].slice(0, 13), resize("Backslash", 1)],
  [resize("CapsLock", 1.75, "caps lock"), ...ROWS[3].slice(1, 12), resize("Enter", 1.75)],
  [resize("ShiftLeft", 2.25), ...ROWS[4].slice(1, 11), resize("ShiftRight", 2.25)],
  [
    k("Fn", "", "", "L-pinky", { label: "fn" }),
    resize("ControlLeft", 1, "control"),
    resize("AltLeft", 1, "option"),
    resize("MetaLeft", 1.25, "command"),
    resize("Space", 5),
    resize("MetaRight", 1.25, "command"),
    k("AltRight", "", "", "R-pinky", { label: "option" }),
    find("ArrowLeft"),
    half(find("ArrowUp")),
    half(find("ArrowDown")),
    find("ArrowRight"),
  ],
];

export const rowsFor = (style: KeyboardStyle) => (style === "mac" ? MAC_ROWS : ROWS);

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
