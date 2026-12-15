# Typecast intro video

A 36-second intro made with [Remotion](https://www.remotion.dev). The scenes reuse the
app's real keyboard layout, colorways and key sounds; `src/script.ts` is the single timeline
that drives both the picture and the soundtrack.

```bash
bun install
bun run voice    # cuts assets/voiceover-take.mp3 into timed lines (public/voice/, src/voiceover.json)
bun run audio    # mixes public/soundtrack.wav from the app's per-key recordings (needs python3 + numpy + ffmpeg)
bun run studio   # preview and edit in the browser
bun run render   # writes out/typecast-intro.mp4
```

The rendered video lives at `../public/typecast-intro.mp4`, so the site serves it at https://typecast.afshin.dev/typecast-intro.mp4.

The narration is an AI voice (ElevenLabs via Higgsfield), recorded as one take in
`assets/voiceover-take.mp3`. To change a line, edit `LINES` in `scripts/cut_voiceover.py`, then run
`bun run voice` and `bun run audio`. Lines that are not already written on screen get captions, so
the video still works muted.
