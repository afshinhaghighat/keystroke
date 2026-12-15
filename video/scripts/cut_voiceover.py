"""Cut the narrator's single take (assets/voiceover-take.mp3) into one clip per
line, tighten long pauses, speed it up a touch, and lay the lines out on the
intro's timeline. Writes public/voice/NN.wav and src/voiceover.json, which
script.ts (captions) and mix_audio.py (soundtrack) both read.
Needs numpy and ffmpeg."""
import json, os, subprocess
import numpy as np

SR = 48000
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, "..")
TAKE = os.path.join(ROOT, "assets", "voiceover-take.mp3")
TEMPO = 1.08          # a little brisker than the raw read
MAX_PAUSE = 0.28      # longest pause kept inside a line, in seconds

# (start, end) in the take, the line, where it should start in the video (s),
# and whether to caption it (lines already written on screen are not).
LINES = [
    (0.00, 3.98, "Most typing tests... sound like nothing.", 3.7, False),
    (5.15, 9.95, "Typecast plays a real recording for every single key.", 7.4, True),
    (10.80, 17.05, "Pick your sound: thock, linear, click, or soft.", 13.0, True),
    (18.05, 20.75, "Type on a mechanical board, or a Mac.", 18.3, False),
    (21.40, 23.97, "Six colorways to match your setup.", 21.2, False),
    (24.62, 28.98, "Still typing with two fingers? Learn all ten.", 25.2, True),
    (29.40, 31.98, "See your speed, live.", 29.4, True),
    (32.85, 36.00, "Typecast. Type like you mean it.", 33.0, False),
]

raw = subprocess.run(["ffmpeg", "-v", "error", "-i", TAKE, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
                     capture_output=True, check=True).stdout
take = np.frombuffer(raw, dtype=np.float32).astype(np.float64)


def tighten(x):
    """Shorten every quiet run longer than MAX_PAUSE down to MAX_PAUSE."""
    hop = int(0.01 * SR)
    rms = np.sqrt(np.convolve(x ** 2, np.ones(hop) / hop, mode="same"))
    quiet = rms < 10 ** (-40 / 20)
    keep = np.ones(len(x), dtype=bool)
    i = 0
    while i < len(x):
        if quiet[i]:
            j = i
            while j < len(x) and quiet[j]:
                j += 1
            if (j - i) / SR > MAX_PAUSE and i > 0 and j < len(x):
                half = int(MAX_PAUSE / 2 * SR)
                keep[i + half:j - half] = False
            i = j
        else:
            i += 1
    return x[keep]


def trim(x):
    """Drop leading and trailing silence, keeping 30 ms of air."""
    loud = np.nonzero(np.abs(x) > 10 ** (-45 / 20))[0]
    pad = int(0.03 * SR)
    return x[max(0, loud[0] - pad): loud[-1] + pad] if len(loud) else x


out_dir = os.path.join(ROOT, "public", "voice")
os.makedirs(out_dir, exist_ok=True)
manifest, prev_end = [], 0.0
for n, (a, b, text, target, caption) in enumerate(LINES, 1):
    clip = trim(tighten(take[int(a * SR): int(b * SR)]))
    fade = int(0.015 * SR)
    clip[:fade] *= np.linspace(0, 1, fade)
    clip[-fade:] *= np.linspace(1, 0, fade)
    path = os.path.join(out_dir, f"{n:02d}.wav")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f64le", "-ar", str(SR), "-ac", "1", "-i", "-",
                    "-af", f"atempo={TEMPO}", "-ar", str(SR), path], input=clip.tobytes(), check=True)
    dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path],
                               capture_output=True, text=True, check=True).stdout)
    start = max(target, prev_end + 0.25)
    prev_end = start + dur
    manifest.append({"file": f"voice/{n:02d}.wav", "text": text, "start": round(start, 3),
                     "duration": round(dur, 3), "caption": caption})
    print(f"{n:02d}  {start:5.2f}-{prev_end:5.2f}s  {text}")

with open(os.path.join(ROOT, "src", "voiceover.json"), "w") as f:
    json.dump(manifest, f, indent=2)
    f.write("\n")
