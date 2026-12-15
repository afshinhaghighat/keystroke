// Writes the intro's key events (from src/script.ts) for the audio mixer.
import { writeFileSync } from "node:fs";
import { ALL_EVENTS, DURATION, FPS } from "../src/script";

writeFileSync(
  new URL("../out/events.json", import.meta.url),
  JSON.stringify({
    duration: DURATION / FPS,
    events: ALL_EVENTS.map((e) => ({ t: e.frame / FPS, up: e.up / FPS, code: e.code, profile: e.profile, volume: e.volume })),
  })
);
console.log(`${ALL_EVENTS.length} key events`);
