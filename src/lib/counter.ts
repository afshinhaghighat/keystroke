/** Lifetime keystroke count, kept in localStorage and shared via a tiny store. */
const KEY = "keystroke:count";
const listeners = new Set<() => void>();
let count = (() => {
  try {
    return Number(localStorage.getItem(KEY)) || 0;
  } catch {
    return 0;
  }
})();
let saveTimer: ReturnType<typeof setTimeout> | undefined;

export function bumpCount() {
  count += 1;
  for (const l of listeners) l();
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    try {
      localStorage.setItem(KEY, String(count));
    } catch {
      // storage full or blocked: the count just won't persist
    }
  }, 500);
}

export const getCount = () => count;
export function subscribeCount(fn: () => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}
