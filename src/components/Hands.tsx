import { FINGER_NAMES, FINGER_VAR, type Finger } from "../lib/layout";

interface HandsProps {
  /** Finger that should press the next key. */
  active?: Finger | null;
  /** Also highlight a pinky for shift. */
  shiftFinger?: Finger | null;
}

// Finger geometry for the left hand, from pinky to index (x, top, height).
const FINGERS: { finger: "pinky" | "ring" | "middle" | "index"; x: number; top: number; h: number }[] = [
  { finger: "pinky", x: 8, top: 40, h: 52 },
  { finger: "ring", x: 34, top: 18, h: 74 },
  { finger: "middle", x: 60, top: 8, h: 84 },
  { finger: "index", x: 86, top: 20, h: 72 },
];

function fingerId(side: "L" | "R", f: (typeof FINGERS)[number]["finger"]): Finger {
  return `${side}-${f}` as Finger;
}

function Hand({ side, active, shiftFinger }: { side: "L" | "R"; active?: Finger | null; shiftFinger?: Finger | null }) {
  const thumbActive = active === "thumb";
  return (
    <svg
      aria-hidden
      className={side === "R" ? "-scale-x-100" : ""}
      height="146"
      viewBox="0 0 150 146"
      width="150"
    >
      {/* thumb, tucked under the palm's inner edge */}
      <rect
        fill={thumbActive ? FINGER_VAR.thumb : "var(--surface)"}
        height="24"
        rx="12"
        stroke={thumbActive ? "var(--accent)" : "var(--line)"}
        strokeWidth={thumbActive ? 3 : 2}
        transform="rotate(-32 92 118)"
        width="56"
        x="84"
        y="106"
      />
      {/* palm */}
      <rect fill="var(--surface)" height="58" rx="24" stroke="var(--line)" strokeWidth="2" width="104" x="6" y="84" />
      {FINGERS.map((f) => {
        const id = fingerId(side, f.finger);
        const on = id === active || id === shiftFinger;
        return (
          <rect
            fill={on ? FINGER_VAR[id] : "var(--surface)"}
            height={f.h + 14}
            key={f.finger}
            rx="12"
            stroke={on ? "var(--accent)" : "var(--line)"}
            strokeWidth={on ? 3 : 2}
            width="24"
            x={f.x}
            y={f.top}
          />
        );
      })}
      {/* cover the finger bases so fingers read as part of the palm */}
      <rect fill="var(--surface)" height="40" rx="18" width="100" x="8" y="100" />
    </svg>
  );
}

export function Hands({ active, shiftFinger }: HandsProps) {
  const label = active ? FINGER_NAMES[active] : "Rest on the home row";
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="flex items-end gap-6">
        <Hand active={active} shiftFinger={shiftFinger} side="L" />
        <Hand active={active} shiftFinger={shiftFinger} side="R" />
      </div>
      <p className="font-semibold text-muted text-sm">
        {label}
        {shiftFinger && <span className="text-faint"> + {FINGER_NAMES[shiftFinger].toLowerCase()} on shift</span>}
      </p>
    </div>
  );
}
