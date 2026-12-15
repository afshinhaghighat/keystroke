"""Cut the narrator's single take (assets/voiceover-take.mp3) into short pieces
and pin each one to the frame where its matching picture appears: a profile
name sounds as that profile lights up, "or a Mac" lands on the switch, and so
on. Writes public/voice/<id>.wav and src/voiceover.json, which script.ts
(captions and on-screen cue frames) and mix_audio.py (soundtrack) both read.
Needs numpy and ffmpeg."""
import json, os, subprocess
import numpy as np

SR = 48000
FPS = 30
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, "..")
TAKE = os.path.join(ROOT, "assets", "voiceover-take.mp3")
TEMPO = 1.08          # a little brisker than the raw read
MAX_PAUSE = 0.28      # longest pause kept inside a piece, in seconds

# id, (start, end) in the take, the video frame the piece starts on, its words.
# Frames match script.ts / Intro.tsx: profile highlights at 404/430/456/482,
# style switch at 570, logo landing at 968.
CLIPS = [
    ("silent-1", 0.00, 1.72, 109, "Most typing tests"),
    ("silent-2", 2.42, 3.98, 158, "sound like nothing."),
    ("voice", 5.15, 9.95, 222, "Typecast plays a real recording for every single key."),
    ("pick", 10.80, 11.92, 362, "Pick your sound:"),
    ("thock", 12.74, 13.54, 404, "thock,"),
    ("linear", 13.80, 14.44, 430, "linear,"),
    ("click", 14.92, 15.55, 456, "click,"),
    ("soft", 15.93, 16.96, 474, "or soft."),
    ("mech", 18.15, 19.78, 515, "Type on a mechanical board,"),
    ("mac", 19.90, 20.72, 561, "or a Mac."),
    ("themes", 21.40, 23.97, 633, "Six colorways to match your setup."),
    ("fingers", 24.62, 26.82, 707, "Still typing with two fingers?"),
    ("learn", 27.44, 28.98, 768, "Learn all ten."),
    ("speed", 29.40, 31.98, 882, "See your speed, live."),
    ("name", 32.90, 33.82, 967, "Typecast."),
    ("tagline", 34.30, 35.95, 994, "Type like you mean it."),
]

# Subtitles for what is not already written on screen (grouped pieces).
CAPTIONS = [["voice"], ["pick", "thock", "linear", "click", "soft"], ["fingers"], ["speed"]]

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
    """Drop leading and trailing silence, keeping 20 ms of air."""
    loud = np.nonzero(np.abs(x) > 10 ** (-45 / 20))[0]
    pad = int(0.02 * SR)
    return x[max(0, loud[0] - pad): loud[-1] + pad] if len(loud) else x


out_dir = os.path.join(ROOT, "public", "voice")
os.makedirs(out_dir, exist_ok=True)
for f in os.listdir(out_dir):
    os.remove(os.path.join(out_dir, f))

clips, prev_end = [], 0.0
for cid, a, b, frame, text in CLIPS:
    clip = trim(tighten(take[int(a * SR): int(b * SR)]))
    fade = int(0.01 * SR)
    clip[:fade] *= np.linspace(0, 1, fade)
    clip[-fade:] *= np.linspace(1, 0, fade)
    path = os.path.join(out_dir, f"{cid}.wav")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f64le", "-ar", str(SR), "-ac", "1", "-i", "-",
                    "-af", f"atempo={TEMPO}", "-ar", str(SR), path], input=clip.tobytes(), check=True)
    dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path],
                               capture_output=True, text=True, check=True).stdout)
    start = frame / FPS
    if start < prev_end - 0.02:
        print(f"  ! {cid} overlaps the previous piece by {prev_end - start:.2f}s")
    prev_end = start + dur
    clips.append({"id": cid, "file": f"voice/{cid}.wav", "text": text, "start": round(start, 3), "duration": round(dur, 3)})
    print(f"{cid:9s} {start:5.2f}-{prev_end:5.2f}s  {text}")

by_id = {c["id"]: c for c in clips}
captions = []
for group in CAPTIONS:
    first, last = by_id[group[0]], by_id[group[-1]]
    text = " ".join(by_id[g]["text"] for g in group)
    captions.append({"text": text[0].upper() + text[1:], "start": first["start"], "end": round(last["start"] + last["duration"], 3)})

with open(os.path.join(ROOT, "src", "voiceover.json"), "w") as f:
    json.dump({"clips": clips, "captions": captions}, f, indent=2)
    f.write("\n")
