"""Misst die Haarfarbe in den fertigen Bildern eines Reels nach (CIELAB, D65) und vergleicht sie mit der Zielkurve aus look.py.
Aufruf: farbprobe.py ordner_quelle public ergebnis.json reels/<id>.json [reels/<id>.json ...]
Je Schnitt drei Bilder, nur Pixel sicher in der Haarmaske und ausserhalb von Montur, Clips und simulierter Farbe."""
import sys, os, json
import cv2, numpy as np
sys.path.insert(0, os.path.dirname(__file__))
from look import _ZL, _ZA, _ZB
import colour, warnings; warnings.filterwarnings('ignore')
src, pub, aus = sys.argv[1:4]; FPS = 30
lab = lambda b: cv2.cvtColor(b.astype(np.float32) / 255, cv2.COLOR_BGR2LAB)
def bild(p, k):
    c = cv2.VideoCapture(p); c.set(1, k); ok, f = c.read(); return f if ok else None
E = []
for r in sys.argv[4:]:
    J = json.load(open(r)); start = 0
    for c in J['cuts']:
        f0, n = round(c['in'] * FPS), round(c['out'] * FPS) - round(c['in'] * FPS); s0 = start; start += n
        if not c.get('haar'): continue
        sim = c.get('farbe', {}).get('keys', [])
        P, Q = [], []
        for k in sorted({2, n // 2, n - 3}):
            akt = [x for x in sim if x[0] <= k]
            if akt and (akt[-1][1] != 'original' or (len(akt) > 1 and k - akt[-1][0] < c['farbe'].get('dauer', 9) + 1)): continue
            h = bild(f"{src}/{c['haar']['datei']}", f0 + k - round(c['haar']['start'] * FPS)); q = bild(src + '/base30.mp4', f0 + k); o = cv2.imread(f"{pub}/{J['id']}/fg/{s0 + k:04d}.webp", -1)
            if h is None or o is None: continue
            m = cv2.erode(h[..., 0], np.ones((25, 25), np.uint8)) > 200; ys = np.where(m.any(1))[0]
            if len(ys) < 60: continue
            m[:ys[0] + int(.38 * (ys[-1] - ys[0]))] = False                     # nur die Laengen, nicht Ansatz und Montur
            O = cv2.resize(cv2.GaussianBlur(o[..., :3], (0, 0), 1.2), (m.shape[1], m.shape[0]), interpolation=cv2.INTER_AREA)
            P.append(lab(O)[m]); Q.append(lab(cv2.GaussianBlur(q, (0, 0), .8))[m])
        if not P: continue
        p, q = np.concatenate(P), np.concatenate(Q); i = np.random.default_rng(1).choice(len(p), min(len(p), 20000), replace=False); p, q = p[i], q[i]
        z = np.stack([p[:, 0], np.interp(p[:, 0], _ZL, _ZA), np.interp(p[:, 0], _ZL, _ZB)], 1); md, zm = np.median(p, 0), np.array([np.median(p[:, 0]), np.interp(np.median(p[:, 0]), _ZL, _ZA), np.interp(np.median(p[:, 0]), _ZL, _ZB)])
        E.append(dict(reel=J['id'], schnitt=c['id'], roh=np.median(q, 0).round(1).tolist(), fertig=md.round(1).tolist(), dE=round(float(colour.delta_E(md, zm, method='CIE 2000')), 2), dE_roh=round(float(colour.delta_E(np.median(q, 0), np.array([49, 4.8, 21.0]), method='CIE 2000')), 1), streu=p.std(0).round(1).tolist(), n=int(len(p))))
        print(f"{J['id']:7s}{c['id']:11s} roh {E[-1]['roh']}  fertig {E[-1]['fertig']}  dE zur Kurve {E[-1]['dE']}  Straehnen sd L {E[-1]['streu'][0]}")
A = np.array([e['fertig'] for e in E]); R = np.array([e['roh'] for e in E])
print('Szenen', len(E), '| fertig Mittel', A.mean(0).round(1), 'Streuung', A.std(0).round(1), '| roh Mittel', R.mean(0).round(1), 'Streuung', R.std(0).round(1), '| dE Median', np.median([e['dE'] for e in E]), 'max', max(e['dE'] for e in E))
json.dump(E, open(aus, 'w'), indent=1)
