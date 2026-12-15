# Typecast intro video

A 36-second intro made with [Remotion](https://www.remotion.dev). The scenes reuse the
app's real keyboard layout, colorways and key sounds; `src/script.ts` is the single timeline
that drives both the picture and the soundtrack.

```bash
bun install
bun run audio    # mixes public/soundtrack.wav from the app's per-key recordings (needs python3 + numpy + ffmpeg)
bun run studio   # preview and edit in the browser
bun run render   # writes out/typecast-intro.mp4
```

The rendered video lives at `../public/typecast-intro.mp4`, so the site serves it at https://typecast.afshin.dev/typecast-intro.mp4.
