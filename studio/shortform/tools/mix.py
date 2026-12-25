"""Tonmischung fuer ein Reel: Sprache framegenau aus den Schnitten, Musik weicht der Stimme aus, Klangzeichen auf Wort oder Schnitt.
Aufruf: mix.py reels/<id>.json src/data/<id>.json stimme48.wav klangordner ausgabe.wav [nur-stimme]"""
import sys, os, json, wave
import numpy as np
from scipy.ndimage import maximum_filter1d, gaussian_filter1d
from scipy.signal import butter, sosfiltfilt
SR = 48000; FPS = 30; BAND = butter(2, [250, 5000], 'bandpass', fs=SR, output='sos')
MITTE, KLANG = float(os.environ.get('MITTE', -14)), float(os.environ.get('KLANG', -5))      # dB, um die Musik und Klangzeichen im Sprachbereich unter der Stimme zuruecktreten
spec, meta = json.load(open(sys.argv[1])), json.load(open(sys.argv[2]))
def load(p):
    w = wave.open(p); x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
    assert w.getframerate() == SR, p
    return x.reshape(-1, w.getnchannels()).repeat(2 // w.getnchannels(), 1)
db = lambda v: 10 ** (v / 20)
ende = meta['frames']; total = int((ende + spec.get('abspann', 0)) / FPS * SR); snd = sys.argv[4]
voice = np.zeros((total, 2), np.float32); src = load(sys.argv[3])
for c, m in zip(spec['cuts'], meta['cuts']):
    if c.get('stumm'): continue
    a = int(m['src'] / FPS * SR); n = int(m['frames'] / FPS * SR); y = src[a:a+n].copy(); fi, fo = int(.008 * SR), int(.022 * SR)
    y[:fi] *= np.linspace(0, 1, fi)[:, None]; y[-fo:] *= np.linspace(1, 0, fo)[:, None]
    s = int(m['start'] / FPS * SR); voice[s:s+n] += y[:total - s]
# "betont": einzelne Woerter lauter oder leiser, [{"von": Wort, "bis": Wort, "nr": 0, "db": 4}]. Fuer den leise gesprochenen Kernsatz und das laute Tschuess. Die Rampen (0,1 s) liegen in den Atempausen.
kurve = np.zeros(total, np.float32)
for b in spec.get('betont', []):
    W = meta['words']; i = [k for k, w in enumerate(W) if w['w'].lower() == b['von'].lower()][b.get('nr', 0)]; j = next(k for k in range(i, len(W)) if W[k]['w'].lower() == b.get('bis', b['von']).lower())
    kurve = kurve + b['db'] * np.interp(np.arange(total) / SR, [W[i]['f0'] / FPS - .14, W[i]['f0'] / FPS - .04, W[j]['f1'] / FPS + .05, W[j]['f1'] / FPS + .15], [0, 1, 1, 0]).astype(np.float32)
voice *= db(spec.get('stimme_db', 6.5) + kurve)[:, None]
if len(sys.argv) > 6: out = voice
else:
    M = spec['musik']; mus = load(f"{snd}/{M['datei']}.wav"); o = int(M.get('ab', 0) * SR); mus = mus[o:o+total]
    if len(mus) < total: mus = np.pad(mus, ((0, total - len(mus)), (0, 0)))
    env = maximum_filter1d(np.abs(voice).mean(1)[::48], 260); act = gaussian_filter1d((env > .03).astype(np.float32), 90)
    g = np.interp(np.arange(total), np.arange(len(act)) * 48, act)[:, None]
    # Unter der Stimme weicht die Musik vor allem dort aus, wo man Sprache versteht (250 bis 5000 Hz). Bass und Besen laufen weiter, der Schwung bleibt.
    # Laenger gehalten (0,42 s) als die Lautstaerke, sonst pumpt die Musik in jeder Atempause.
    halt = gaussian_filter1d((maximum_filter1d(np.abs(voice).mean(1)[::48], 420) > .03).astype(np.float32), 110); gm = np.interp(np.arange(total), np.arange(len(halt)) * 48, halt)[:, None]
    weiche = lambda x, tief: x - sosfiltfilt(BAND, x, axis=0).astype(np.float32) * (1 - db(tief) ** gm)
    mus = weiche(mus, M.get('mitte', MITTE)) * db(M['db']) * (db(M['duck']) ** g); f = int(.25 * SR); mus[-f:] *= np.linspace(1, 0, f)[:, None]
    if not M.get('sofort'): r = int(.05 * SR); mus[:r] *= np.linspace(0, 1, r)[:, None]
    fx = np.zeros_like(voice)
    for t in spec.get('ton', []):
        if 'wort' in t: fr = [w for w in meta['words'] if w['w'].lower() == t['wort'].lower()][t.get('nr', 0)]['f0']
        elif 'cut' in t: fr = next(c for c in meta['cuts'] if c['id'] == t['cut'])['start']
        elif 'ende' in t: fr = ende + t['ende']
        else: fr = t['f']
        fr += t.get('plus', 0); y = load(f"{snd}/{t['s']}.wav") * db(t['db']); s = max(0, int(fr / FPS * SR)); y = y[:max(0, total - s)]; fx[s:s+len(y)] += y
    out = voice + mus + weiche(fx, spec.get('ton_mitte', KLANG))
pk = np.abs(out).max(); out = np.tanh(out * 1.0) if pk > .95 else out
with wave.open(sys.argv[5], 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(out, -1, 1) * 32767).astype(np.int16).tobytes())
print(sys.argv[5], round(total / SR, 2), 's Spitze', round(float(pk), 2))
