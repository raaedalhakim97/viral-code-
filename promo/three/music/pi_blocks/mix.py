"""The sound of "Two Blocks Count Pi". Narration, score and effects are ElevenLabs generations
(eleven/*.mp3); this places them on the film and turns every simulated collision into a sound.

Rounds 1-4: one sound per collision (31 clacks, 314, 3,141 ... fast enough to fuse into a hum).
Round 5 would hum at thousands of hertz, so there every 10th collision sounds instead.
usage: python3 mix.py hits.json out.wav       (hits.json from ../../pi_blocks_dump.mjs)"""
import json, os, subprocess, sys
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
SR = 48000; HERE = os.path.dirname(os.path.abspath(__file__))
H = json.load(open(sys.argv[1])); N = int(H["duration"] * SR); t = np.arange(N) / SR
sm = lambda x: (lambda y: y * y * (3 - 2 * y))(np.clip(x, 0, 1))
def load(name):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", f"{HERE}/eleven/{name}.mp3", "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).astype(float)
def add(bus, y, at, g=1.0):
    a = int(round(at * SR)); s = max(0, -a); e = min(len(y), N - a)
    if e > s: bus[a + s:a + e] += y[s:e] * g
filt = lambda x, f, kind, o=2: sosfilt(butter(o, f, kind, fs=SR, output="sos"), x, axis=0)

# narration: each line cut out of the one take and placed on its cue
vo = np.zeros((N, 2)); take = filt(load("narration"), 70, "high")
for at, a, b, _ in H["voice"]:
    y = take[int(a * SR):int(b * SR)].copy(); f = int(.02 * SR); y[:f] *= np.linspace(0, 1, f)[:, None]; y[-f:] *= np.linspace(1, 0, f)[:, None]; add(vo, y, at)

# score: the dark build up to the climax, then the calm ending in the same key
music = np.zeros((N, 2)); add(music, load("music"), 0); music *= (1 - sm((t - 49.4) / 2.4))[:, None]
out = load("outro"); o = np.zeros((N, 2)); add(o, out, H["duration"] - len(out) / SR); o *= sm((t - 48.6) / 2.6)[:, None]
music += o * 1.0
hush = 1 - .97 * sm((t - (H["rounds"][4]["hits"][-1] - .35)) / .4) * (1 - sm((t - (H["climax"] - .09)) / .08))    # a breath before the reveal

# one collision = one grain: the generated knock / thud, with a soft mallet tone underneath so it has a note
def grain(name, f0, dur):
    x = load(name); a = np.abs(x).max(1); s = int(np.argmax(a > a.max() * .25)); n = int(dur * SR); x = x[s:s + n]; x = np.pad(x, ((0, n - len(x)), (0, 0))) / a.max()
    u = np.arange(n) / SR; tone = np.sin(2 * np.pi * f0 * u) * np.exp(-u / (dur * .3)) + .25 * np.sin(2 * np.pi * 4 * f0 * u) * np.exp(-u / .02)
    y = .5 * x + .75 * tone[:, None]; y[:48] *= np.linspace(0, 1, 48)[:, None]; return y * np.exp(-u / (dur * .45))[:, None] * np.linspace(1, 0, n)[:, None] ** .5
block, wall = {}, {}
for d in (.7, .16, .05): block[d], wall[d] = grain("knock", 329.63, d), grain("wall", 164.81, d)     # E4 and E3
fx = np.zeros((N, 2))
for i, R in enumerate(H["rounds"]):
    h = np.array(R["hits"]); bus = np.zeros((N, 2)); kind = np.arange(len(h)) % 2
    if i == 4: h = np.r_[h[:20], h[20:-20:10], h[-20:]]; kind = np.arange(len(h)) % 2
    gap = np.minimum(np.diff(h, prepend=h[0] - 1), np.diff(h, append=h[-1] + 1))
    for at, g, k in zip(h, gap, kind):
        d = .7 if g > .12 else .16 if g > .02 else .05
        add(bus, (wall if k else block)[d], at, min(1, (g * 14) ** .62))
    if i >= 3: bus = .25 * bus + .75 * filt(bus, 1100, "low", 4)
    fx += bus * [1, .95, 1.25, 1.35, 1.7][i]
# the slices of the circle: soft low mallets climbing G major pentatonic, one per slice
c0, c1 = H["circle"]["hits"]; scale = [55, 57, 59, 62, 64, 67, 69, 71, 74]
for k in range(31):
    f = 440 * 2 ** ((scale[min(8, k * 9 // 31)] - 69) / 12); u = np.arange(int(.6 * SR)) / SR
    y = np.sin(2 * np.pi * f * u) * np.exp(-u / .16) * np.minimum(1, u / .004); add(fx, np.stack([y, y], 1), c0 + (c1 - c0) * k / 30, .3)
imp = load("impact"); add(fx, imp / np.abs(imp).max(), H["climax"] - .978, .9); add(fx, imp / np.abs(imp).max(), H["circle"]["formula"][1] - .978, .3)
L = int(2.2 * SR); r = np.random.default_rng(3).standard_normal((L, 2)) * np.exp(-6.9 * np.arange(L) / SR / 2.2)[:, None]; r = filt(r, 3500, "low"); r /= np.sqrt((r ** 2).sum(0))
fx += .2 * np.stack([fftconvolve(fx[:, c], r[:, c])[:N] for c in (0, 1)], 1)

lev = lambda x, m: np.sqrt(np.mean(x[m] ** 2)); talk = np.abs(vo).max(1) > .02
act = np.clip(fftconvolve(talk.astype(float), np.hanning(int(.3 * SR)) / (.15 * SR), mode="same") * 2, 0, 1)
vo *= .16 / lev(vo, talk); music *= .075 / lev(music, t < 50); fx *= .5 / np.abs(fx).max()
mix = vo + music * (hush * (1 - .5 * act))[:, None] + fx * (1 - .45 * act * (t < 60))[:, None]
mix *= (1 - sm((t - (H["duration"] - 1.0)) / 1.0))[:, None]
import soundfile as sf
sf.write(sys.argv[2], (mix / max(1, np.abs(mix).max() / .95)).astype(np.float32), SR, subtype="FLOAT")
db = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9)
for n, a, b in [("round 1", 5, 7), ("round 2", 10, 13.2), ("round 3", 16.7, 20.6), ("round 4", 23.4, 29.2), ("round 5", 36.7, 42.6), ("silence", 42.9, 43.2), ("climax", 43.4, 48), ("why", 52.5, 61), ("end", 66, 73)]:
    m = (t > a) & (t < b); hi = np.abs(np.fft.rfft(fx[m].mean(1) * np.hanning(m.sum()))); q = np.fft.rfftfreq(m.sum(), 1 / SR)
    print(f"{n:8s} mix {db(mix[m]):6.1f}  voice {db(vo[m]):6.1f}  music {db((music * hush[:, None])[m]):6.1f}  hits {db(fx[m]):6.1f} (peak tone {q[np.argmax(hi)]:.0f} Hz)")
