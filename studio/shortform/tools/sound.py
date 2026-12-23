"""Eigene Klangwelt fuer Andrea's Fashion Hair (Bossa nova, komplett synthetisiert, keine Fremdlizenz).
Aufruf: sound.py ausgabeordner
"""
import sys, os, wave
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve, lfilter

SR = 48000
OUT = sys.argv[1]
os.makedirs(OUT, exist_ok=True)
rng = np.random.default_rng(422)

def bp(x, lo=None, hi=None, order=2):
    if lo and hi: s = butter(order, [lo, hi], 'band', fs=SR, output='sos')
    elif lo: s = butter(order, lo, 'high', fs=SR, output='sos')
    else: s = butter(order, hi, 'low', fs=SR, output='sos')
    return sosfilt(s, x)

def hz(m): return 440.0 * 2 ** ((m - 69) / 12)

def pluck(m, dur, vel=1.0, bright=0.5):
    """Nylonsaite (Karplus-Strong mit Feinstimmung)."""
    f = hz(m); n = int(SR * dur); p = SR / f; N = int(p - 0.5); fr = p - 0.5 - N
    burst = bp(rng.uniform(-1, 1, N + 64), hi=1400 + 3600 * bright)[64:]
    k = max(2, int(N * 0.19)); burst = burst - 0.75 * np.roll(burst, k)
    x = np.zeros(n); x[:min(N, n)] = burst[:min(N, n)]
    g = 0.5 * 0.9965 ** (1 + f / 900)
    a = np.zeros(N + 3); a[0] = 1
    a[N] -= g * (1 - fr); a[N + 1] -= g; a[N + 2] -= g * fr
    y = lfilter([1.0], a, x)
    body = bp(y, 90, 240) * 0.55 + bp(y, hi=3800)
    env = np.ones(n); r = int(SR * 0.05); env[-r:] = np.linspace(1, 0, r)
    y = body * env; y /= (np.abs(y).max() + 1e-9)
    return y * vel

def bass(m, dur, vel=1.0):
    n = int(SR * dur); t = np.arange(n) / SR; f = hz(m)
    y = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(4 * np.pi * f * t) * np.exp(-t * 6) + 0.12 * np.sin(6 * np.pi * f * t) * np.exp(-t * 11)
    e = np.minimum(1, t / 0.012) * np.exp(-t * 1.7); r = int(SR * 0.04); e[-r:] *= np.linspace(1, 0, r)
    return y * e * vel

def shaker(vel, dur=0.07):
    n = int(SR * dur); t = np.arange(n) / SR
    return bp(rng.normal(0, 1, n), 5200, 12500) * np.minimum(1, t / 0.014) * np.exp(-t * 52) * vel * 0.5

def rim(vel):
    n = int(SR * 0.09); t = np.arange(n) / SR
    y = np.sin(2 * np.pi * 1680 * t) * np.exp(-t * 95) + 0.6 * np.sin(2 * np.pi * 830 * t) * np.exp(-t * 70)
    return (y + 0.2 * bp(rng.normal(0, 1, n), 1500, 6000) * np.exp(-t * 160)) * vel

def surdo(vel):
    n = int(SR * 0.4); t = np.arange(n) / SR; f = 52 + 34 * np.exp(-t * 30)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9) * vel

def glock(m, dur=1.6, vel=1.0):
    n = int(SR * dur); t = np.arange(n) / SR; f = hz(m)
    y = np.sin(2*np.pi*f*t)*np.exp(-t*3.4) + 0.35*np.sin(2*np.pi*f*2.756*t)*np.exp(-t*8) + 0.12*np.sin(2*np.pi*f*5.4*t)*np.exp(-t*16)
    return y * np.minimum(1, t / 0.002) * vel

def room(x, sec=1.3, wet=0.16, seed=1):
    r = np.random.default_rng(seed); n = int(SR * sec); t = np.arange(n) / SR
    out = []
    for c in range(2):
        ir = bp(r.normal(0, 1, n), 260, 6500) * np.exp(-t * 5.2); ir /= np.sqrt((ir ** 2).sum())
        s = x if x.ndim == 1 else x[:, c]
        out.append(s + wet * fftconvolve(s, ir)[:len(s)])
    return np.stack(out, 1)

def save(name, y, peak=0.89):
    y = np.asarray(y); y = np.stack([y, y], 1) if y.ndim == 1 else y
    y = y / (np.abs(y).max() + 1e-9) * peak
    with wave.open(f'{OUT}/{name}.wav', 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y * 32767).astype(np.int16).tobytes())
    print(name, round(len(y) / SR, 2), 's')

def bossa(name, bars, bpm, prog, mel=None, perc=True):
    beat = 60 / bpm; bar = 4 * beat; n = int(SR * (bars * bar + 2.5)); L = np.zeros(n); R = np.zeros(n)
    def put(y, t, pan=0.0, g=1.0):
        i = int(max(0, t) * SR); y = y[:max(0, n - i)]
        L[i:i+len(y)] += y * g * np.sqrt((1 - pan) / 2) * 1.414; R[i:i+len(y)] += y * g * np.sqrt((1 + pan) / 2) * 1.414
    A = [0, 1.5, 2.5, 3.5]; B = [0.5, 1.5, 2, 3.5]           # klassischer Zwei-Takt-Gitarrenrhythmus (Achtel)
    for b in range(bars):
        root, ch = prog[b % len(prog)]; T = b * bar
        for k, q in enumerate(A if b % 2 == 0 else B):
            for s, m in enumerate(ch):
                put(pluck(m, beat * 1.7, 0.30 * rng.uniform(.85, 1.0) * (1.12 if k == 0 else 1), .38), T + q * beat + s * .011 + rng.normal(0, .003), -.22 + s * .1)
        for q, m, v in [(0, root, .52), (1.5, root + 7, .34), (2, root + 7, .46), (3.5, root, .3)]:
            put(bass(m, beat * (1.4 if q in (0, 2) else .5), v), T + q * beat)
        if perc:
            for e in range(16):
                put(shaker(.11 if e % 4 == 2 else .055 if e % 2 == 0 else .032), T + e * beat / 4 + rng.normal(0, .002), .38)
            for q in ([0, 1.5, 3] if b % 2 == 0 else [1, 2.5]): put(rim(.1), T + q * beat, -.42)
            put(surdo(.26), T); put(surdo(.32), T + 2 * beat)
    if mel:
        for (q, m, d, v) in mel: put(pluck(m, d * beat * 1.5 + .5, v, .72), q * beat, .16)
    y = room(np.stack([L, R], 1), 1.4, .17); y = y / np.percentile(np.abs(y), 99.95) * .62; y = np.tanh(y)      # nur Spitzen abrunden
    save(name, y, .8)

# D-Dur: Dmaj9 | Bm7 | Em9 | A13 -> sonnig, warm, nie laut
P = [(38, (54, 61, 64, 66)), (35, (57, 61, 62, 66)), (40, (55, 62, 66, 67)), (33, (55, 61, 66, 69))]
mel = [(1.0,78,1,.34),(2.0,76,.5,.28),(2.5,73,1.5,.34),(5.0,74,1,.3),(6.0,73,.5,.26),(6.5,69,1.5,.32),(9.0,71,1,.3),(10.0,74,.5,.28),(10.5,78,1.5,.34),(13.0,76,1,.32),(14.0,73,.5,.26),(14.5,74,1.5,.34)]
bossa('bossa', 16, 112, P, mel + [(q+32, m, d, v) for q, m, d, v in mel])
bossa('bossa-ruhig', 16, 112, P, None)
# Instrumentalreel: gleiche Akkorde, mehr Melodie
mel2 = [(0,81,1,.42),(1.5,78,.5,.34),(2.0,76,2,.4),(4,78,1,.38),(5.5,76,.5,.32),(6.0,73,2,.38),(8,74,1,.38),(9.5,76,.5,.34),(10,78,2,.42),(12,81,1,.4),(13.5,79,.5,.34),(14,78,1,.38),(15,76,1,.34)]
bossa('bossa-melodie', 12, 112, P, mel2 + [(q+16, m+(0 if i%5 else 0), d, v) for i,(q, m, d, v) in enumerate(mel2)] + [(q+32, m, d, v) for q, m, d, v in mel2])

# --- Klangzeichen ---
def click(m, bright=1.0):
    n = int(SR * .5); y = np.zeros(n); t = np.arange(n) / SR
    y += bp(rng.normal(0, 1, n), 2600, 9500) * np.exp(-t * 420) * .55
    j = int(.021 * SR); k = n - j; tt = t[:k]
    y[j:] += (bp(rng.normal(0, 1, k), 1800, 8000) * np.exp(-tt * 300) * .8 + np.sin(2*np.pi*2350*tt) * np.exp(-tt * 210) * .5)
    g = glock(m, .5, .5) * np.linspace(1, 0, n) ** .5; y[j:] += g[:k]
    return y
for i, m in enumerate([81, 83, 86, 88, 90]): save(f'clip{i+1}', room(np.r_[click(m), np.zeros(int(SR*.5))], .8, .1), .7)

def whoosh(dur, lo, hi, peak=.55):
    n = int(SR * dur); x = rng.normal(0, 1, n + 4096); H = 512; win = np.hanning(1024); out = np.zeros(n + 4096)
    for i in range(0, n, H):
        u = i / n; c = lo * (hi / lo) ** np.sin(np.pi * min(1, u / (2 * peak) if u < peak else .5 + (u - peak) / (2 * (1 - peak))))
        F = np.fft.rfft(x[i:i+1024] * win); fr = np.fft.rfftfreq(1024, 1/SR); F *= np.exp(-.5 * (np.log2((fr + 1) / c) / .75) ** 2)
        out[i:i+1024] += np.fft.irfft(F) * win
    t = np.linspace(0, 1, n); e = np.where(t < peak, (t / peak) ** 2.2, ((1 - t) / (1 - peak)) ** 1.8)
    y = out[:n] * e; pan = np.linspace(-.7, .7, n)
    return np.stack([y * np.sqrt((1 - pan) / 2), y * np.sqrt((1 + pan) / 2)], 1)
save('wusch', whoosh(.62, 420, 3800)); save('wusch-kurz', whoosh(.34, 700, 5200)); save('seide', whoosh(1.1, 900, 6400, .4), .6)

n = int(SR * .42); t = np.arange(n) / SR; y = np.zeros(n)     # Spielkarte
for d, v in [(0, .5), (.035, .7), (.062, .55), (.12, 1.0)]:
    i = int(d * SR); k = n - i; y[i:] += bp(rng.normal(0, 1, k), 1100, 7800) * np.exp(-t[:k] * (170 if d < .1 else 90)) * v
y[int(.12*SR):] += np.sin(2*np.pi*190*t[:n-int(.12*SR)]) * np.exp(-t[:n-int(.12*SR)] * 45) * .6; save('karte', y, .75)

n = int(SR * 2.6); y = np.zeros(n)                             # Goldglanz
for i, m in enumerate([86, 90, 93, 97, 98]):
    g = glock(m, 1.9, .4 - .04 * i); j = int(i * .055 * SR); y[j:j+len(g)] += g[:n-j]
save('glanz', room(y, 1.6, .3), .6)
n = int(SR * 3.2); y = np.zeros(n)                             # Markenschluss: fuenf Klicks -> Akkord
for i, m in enumerate([81, 83, 86, 88, 90]):
    g = click(m); j = int(i * .085 * SR); y[j:j+len(g)] += g[:n-j] * .7
for s, m in enumerate([50, 57, 61, 64, 66, 74]):
    g = pluck(m, 2.4, .5, .6); j = int((.44 + s * .02) * SR); y[j:j+len(g)] += g[:n-j]
save('marke', room(y, 1.7, .24), .8)
n = int(SR * .9); t = np.arange(n) / SR; save('tief', np.sin(2*np.pi*np.cumsum(44 + 40*np.exp(-t*14))/SR) * np.exp(-t * 5), .8)
