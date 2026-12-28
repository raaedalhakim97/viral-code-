"""Sound of the five trend shorts: ElevenLabs narration and score, plus soft synthesized effects on every event.
usage: python3 mix.py trend.json film out.wav     (trend.json from ../../trend_check_timeline.mjs)"""
import json, os, subprocess, sys
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve
SR = 48000; HERE = os.path.dirname(os.path.abspath(__file__)); film = sys.argv[2]
F = json.load(open(sys.argv[1]))[film]; D = F["dur"]; N = int(D * SR); t = np.arange(N) / SR; M = F["music"]; rnd = np.random.default_rng(5)
sm = lambda x: (lambda y: y * y * (3 - 2 * y))(np.clip(x, 0, 1))
filt = lambda x, f, kind, o=2: sosfilt(butter(o, f, kind, fs=SR, output="sos"), x, axis=0)
def load(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).astype(float)
def add(bus, y, at, g=1.0):
    a = int(round(at * SR)); s = max(0, -a); e = min(len(y), N - a)
    if e > s: bus[a + s:a + e] += y[s:e] * g
vo = np.zeros((N, 2)); take = filt(load(f"{HERE}/eleven/{film}_voice.mp3"), 70, "high")
for at, a, b in F["voice"]:
    y = take[int(a * SR):int(b * SR)].copy(); f = int(.015 * SR); y[:f] *= np.linspace(0, 1, f)[:, None]; y[-f:] *= np.linspace(1, 0, f)[:, None]; add(vo, y, at)
music = np.zeros((N, 2)); add(music, load(f"{HERE}/eleven/{film}_music.mp3")[int(M["offset"] * SR):], 0); music *= sm(t / .15)[:, None]
if "closed" in M:                                                        # the filter stays half shut until the drop
    a, b = M["closed"]; k = (sm((t - a) / 1.5) * (1 - sm((t - b + .02) / .04)))[:, None]; music = music * (1 - k) + filt(music, 260, "low") * k * .8
if "soft" in M: a, b = M["soft"]; music *= (1 - .45 * sm((t - a) / .8) * (1 - sm((t - b) / .8)))[:, None]
hush = np.ones(N)
if "breath" in M: a, b = M["breath"]; hush = 1 - .95 * sm((t - a) / .3) * (1 - sm((t - b + .05) / .06))
u = lambda d: np.arange(int(d * SR)) / SR
imp = load(f"{HERE}/../pi_blocks/eleven/impact.mp3"); imp = imp / np.abs(imp).max()
def tone(m, d, dec):
    f = 440 * 2 ** ((m - 69) / 12); x = u(d); return (np.sin(2 * np.pi * f * x) + .28 * np.sin(4 * np.pi * f * x) * np.exp(-x / (dec * .4)) + .1 * np.sin(8 * np.pi * f * x) * np.exp(-x / .03)) * np.exp(-x / dec) * np.minimum(1, x / .003) * np.minimum(1, (d - x) / .02)
def sound(kind, m):
    if kind == "pluck": return tone(m, 1.4, .38) * .5
    if kind == "tick": return tone(m, .3, .075) * .5
    n = {"card": .09, "fold": .28, "whoosh": 1.3}[kind]; x = u(n); w = rnd.standard_normal(len(x))
    if kind == "card": return filt(filt(w, 700, "high"), 2600, "low") * np.exp(-x / .016) * np.minimum(1, x / .002) * .55
    if kind == "fold": return filt(filt(w, 250, "high"), 1800, "low") * (np.exp(-((x - .07) / .045) ** 2) * .5 + np.exp(-np.abs(x - .15) / .012)) * .5
    lo, hi = filt(w, 260, "low", 2), filt(filt(w, 200, "high"), 900, "low"); e = np.sin(np.pi * x / n) ** 2; return (lo * 1.6 + hi * .5 * np.sin(np.pi * x / n)) * e * .55
fx = np.zeros((N, 2))
for i, (at, kind, m, g) in enumerate(F["events"]):
    if kind == "boom": add(fx, imp, at - .978, g * .85); continue
    y = sound(kind, m); p = .35 * np.sin(i * 2.4); add(fx, np.stack([y * np.sqrt(.5 - p / 2), y * np.sqrt(.5 + p / 2)], 1) * 1.414, at, g)
L = int(2 * SR); r = filt(np.random.default_rng(3).standard_normal((L, 2)) * np.exp(-6.9 * np.arange(L) / SR / 2)[:, None], 3000, "low"); r /= np.sqrt((r ** 2).sum(0))
fx += .22 * np.stack([fftconvolve(fx[:, c], r[:, c])[:N] for c in (0, 1)], 1)
lev = lambda x, m: np.sqrt(np.mean(x[m] ** 2)); talk = np.abs(vo).max(1) > .02
act = np.clip(fftconvolve(talk.astype(float), np.hanning(int(.3 * SR)) / (.15 * SR), mode="same") * 2, 0, 1)
vo *= .16 / lev(vo, talk); music *= .07 / lev(music, t < D - 6); fx *= .42 / np.abs(fx).max()
mix = vo + music * (hush * (1 - .5 * act))[:, None] + fx * (1 - .4 * act)[:, None]
mix *= (1 - sm((t - (D - .9)) / .9))[:, None]
sf.write(sys.argv[3], (mix / max(1, np.abs(mix).max() / .95)).astype(np.float32), SR, subtype="FLOAT")
db = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9); nt = ~talk; h = np.abs(np.fft.rfft(mix.mean(1))) ** 2; q = np.fft.rfftfreq(N, 1 / SR)
print(f"{film:9s} voice {db(vo[talk]):6.1f}  music under voice {db((music * (hush * (1 - .5 * act))[:, None])[talk]):6.1f}  music alone {db(music[nt]):6.1f}  effects {db(fx):6.1f}  above 4 kHz {100 * h[q > 4000].sum() / h.sum():.1f}%")
