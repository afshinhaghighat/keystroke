// The project used to be called Keystroke: carry saved settings, progress and stats over once.
// Imported first in main.tsx, before any module reads localStorage.
try {
  for (const key of Object.keys(localStorage)) {
    if (!key.startsWith("keystroke:")) continue;
    const next = `typecast:${key.slice("keystroke:".length)}`;
    if (localStorage.getItem(next) === null) localStorage.setItem(next, localStorage.getItem(key) ?? "");
    localStorage.removeItem(key);
  }
} catch {
  // storage unavailable: nothing to migrate
}
