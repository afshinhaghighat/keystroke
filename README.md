<p align="center">
  <img src="public/favicon.svg" width="64" height="64" alt="Keystroke logo" />
</p>

<h1 align="center">keystroke</h1>

<p align="center">
  Test your typing speed, or learn to type with all ten fingers.
</p>

<p align="center">
  <img src="public/og.png" alt="Keystroke typing test with a finger-colored on-screen keyboard" width="900" />
</p>

## Features

### Speed test
- **Time** (15/30/60/120s), **words** (10/25/50/100) and **quote** modes
- Optional **punctuation** and **numbers**
- Word-aware errors: skip a word with space, and extra letters never shift the text
- Results with net and raw WPM, accuracy, consistency and a per-second chart
- Personal bests for every mode, saved in your browser
- `Tab` for a new text, `Esc` to restart

### Learn touch typing
Flip the **Learn touch typing** switch in the header to open a 22-lesson course:

- **Home row → top row → bottom row → Shift and numbers → punctuation → real sentences**
- Every finger has its own color on the on-screen keyboard
- The next key pulses, and a hands diagram shows which finger to use (including which pinky holds Shift)
- Lessons only use the keys you've learned so far
- Strict mode: a mistake must be corrected before you move on
- Pass with 94% accuracy and the lesson's target speed to unlock the next one, and earn up to three stars
- Tracks your weakest keys and builds practice drills around them

### Everything else
- Key sounds synthesized in the browser with the Web Audio API ("thock" or "click"), no audio files
- Light, dark and system themes
- Fully static, no account, no tracking; progress lives in `localStorage`

## Tech

Vite · React 19 · TypeScript · Tailwind CSS 4 · Bun

## Development

```bash
bun install
bun dev          # http://localhost:5173
bun run build    # static site in dist/
bun run lint
```

## License

[MIT](LICENSE) © Afshin Haghighatnia, [afshin.dev](https://afshin.dev)
