"""Mix the intro soundtrack: every key event plays that key's own press and
release recording from the app's sound packs (../public/sounds), over a quiet
synthesized pad. Writes public/soundtrack.wav.  Needs numpy and ffmpeg."""
import json, os, subprocess
import numpy as np

SR = 48000
HERE = os.path.dirname(os.path.abspath(__file__))
SOUNDS = os.path.join(HERE, "..", "..", "public", "sounds")
spec = json.load(open(os.path.join(HERE, "..", "out", "events.json")))
N = int(spec["duration"] * SR)
mix = np.zeros((N, 2), dtype=np.float64)

packs = {}
def pack(name):
    if name not in packs:
        raw = subprocess.run(["ffmpeg", "-v", "error", "-i", os.path.join(SOUNDS, f"{name}.mp3"), "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"],
                             capture_output=True, check=True).stdout
        packs[name] = (np.frombuffer(raw, dtype=np.float32).reshape(-1, 2), json.load(open(os.path.join(SOUNDS, f"{name}.json")))["keys"])
    return packs[name]

def place(audio, start, dur, at, gain):
    s, n, a = int(start * SR), int(dur * SR), int(at * SR)
    seg = audio[s:s + n] * gain
    end = min(N, a + len(seg))
    if a < N:
        mix[a:end] += seg[: end - a]

for e in spec["events"]:
    audio, keys = pack(e["profile"])
    entry = keys.get(e["code"]) or keys["KeyF"]
    place(audio, entry[0], entry[1], e["t"], e["volume"])
    place(audio, entry[2], entry[3], e["up"], e["volume"] * 0.8)

# Quiet pad: soft detuned sines following a slow four-chord loop.
t = np.arange(N) / SR
chords = [[220.0, 277.18, 329.63, 415.30], [196.0, 246.94, 293.66, 369.99], [174.61, 220.0, 261.63, 329.63], [196.0, 246.94, 293.66, 392.0]]
pad = np.zeros(N)
seg = N // 8
for i in range(8):
    a, b = i * seg, (i + 1) * seg if i < 7 else N
    tt = t[a:b]
    for f in chords[i % 4]:
        for det in (-0.6, 0.6):
            pad[a:b] += np.sin(2 * np.pi * (f + det) * tt) + 0.25 * np.sin(2 * np.pi * 2 * (f + det) * tt)
# crossfade chord changes with a smooth envelope per segment
env = np.ones(N)
xf = int(0.6 * SR)
for i in range(1, 8):
    c = i * seg
    env[c - xf:c] *= np.linspace(1, 0.35, xf)
    env[c:c + xf] *= np.linspace(0.35, 1, xf)
# overall shape: fade in, dip during "most tests are silent", lift for the outro, fade out
shape = np.interp(t, [0, 2.5, 3.4, 4.2, 7.0, 31.5, 32.5, 34.5, 36], [0, 0.55, 0.55, 0.15, 0.6, 0.6, 0.85, 0.8, 0])
pad = pad * env * shape
pad = np.convolve(pad, np.ones(24) / 24, mode="same")  # take the edge off
pad *= 0.045 / (np.abs(pad).max() + 1e-9)
mix += np.stack([pad, pad], axis=1)

peak = np.abs(mix).max()
mix *= 0.89 / peak

# Narration (src/voiceover.json, from cut_voiceover.py): duck the keys and pad
# to 40% under each line, with short ramps, then lay the voice on top.
lines = json.load(open(os.path.join(HERE, "..", "src", "voiceover.json")))["clips"]
duck = np.ones(N)
ramp = int(0.12 * SR)
for v in lines:
    a = max(0, int(v["start"] * SR) - ramp)
    b = min(N, int((v["start"] + v["duration"]) * SR) + int(0.2 * SR))
    duck[a:b] = np.minimum(duck[a:b], 0.4)
duck = np.convolve(duck, np.ones(ramp) / ramp, mode="same")
mix *= duck[:, None]
for v in lines:
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", os.path.join(HERE, "..", "public", v["file"]), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    voice = np.frombuffer(raw, dtype=np.float32).astype(np.float64)
    voice *= 0.8 / (np.abs(voice).max() + 1e-9)
    a = int(v["start"] * SR)
    end = min(N, a + len(voice))
    mix[a:end] += voice[: end - a, None]
over = np.abs(mix).max()
if over > 0.97:
    mix *= 0.97 / over

pcm = (mix * 32767).astype(np.int16)
out = os.path.join(HERE, "..", "public", "soundtrack.wav")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(SR), "-ac", "2", "-i", "-", out], input=pcm.tobytes(), check=True)
print(f"wrote {out}: {N / SR:.1f}s, {len(spec['events'])} events, peak normalized from {peak:.2f}")
