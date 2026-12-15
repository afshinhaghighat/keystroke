<p align="center">
  <img src="public/favicon.svg" width="64" height="64" alt="Typecast logo" />
</p>

<h1 align="center">typecast</h1>

<p align="center">
  Test your typing speed, or learn to type with all ten fingers.
</p>

<p align="center">
  <a href="https://typecast.afshin.dev"><strong>typecast.afshin.dev</strong></a>
</p>

<p align="center">
  <img src="public/og.png" alt="Typecast typing test with a lime-accented mechanical keyboard on screen" width="900" />
</p>

https://github.com/user-attachments/assets/d4fd5c4f-a138-4703-998e-ed48e4411c17

The 36-second intro, narrated, made with Remotion (source in [`video/`](video/)). Also at [typecast.afshin.dev/typecast-intro.mp4](https://typecast.afshin.dev/typecast-intro.mp4).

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
- Real per-key keyboard recordings: thock (Topre), linear (Cherry MX Black), click (Cherry MX Blue) and soft (low-profile), with a one-click mute
- Mechanical 75% board or Mac-style keyboard on screen, in six colorways (Studio, Retro, Sakura, Matcha, Ocean, Carbon)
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

## Credits

- Keyboard sounds from Mechvibes (https://mechvibes.com), recorded by Hai Nguyen and licensed under
  [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/): the thock, linear and click profiles.
- "Keyboard Soundpack #1" by unicaegames ([CC0](https://opengameart.org/content/keyboard-soundpack-1-typing-and-single-keystrokes)):
  the soft profile.

Details in [public/sounds/CREDITS.md](public/sounds/CREDITS.md).

## License

[MIT](LICENSE) © Afshin Haghighatnia, [afshin.dev](https://afshin.dev)

The recordings in `public/sounds/` keep their own licenses; see Credits.
