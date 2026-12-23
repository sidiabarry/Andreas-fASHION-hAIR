"""Misst die Haarfarbe der fertigen Bilder nach (CIELAB, D65) und vergleicht sie mit dem echten Stueck.
Aufruf: farbprobe.py ordner_quelle public ergebnis.json reels/<id>.json [reels/<id>.json ...]

Gemessen wird das fertig gerechnete Bild vor Kamerafahrt und Freistellung (build.bilder), je Schnitt fuenf Bilder, nur Pixel sicher in der
Haarmaske und ausserhalb von Montur, Clips und simulierter Farbe. Der Naturlook ist ein Weissabgleich (tools/natur.py): Die Helligkeit
bleibt, wie sie gefilmt wurde, der Farbton soll der des echten Stuecks sein. Verglichen wird deshalb bei gleicher Helligkeit:
  dE     Farbabstand (CIEDE2000) zwischen fertigem Haar und dem Farbton des echten Stuecks (natur.ZIEL) bei der Helligkeit des Bildes
  ton    Bunttonwinkel und Buntheit des fertigen Haars (echtes Stueck: natur.ZIEL)
  streu  Streuung der Helligkeit im Haar, roh und fertig: zeigt, dass die Straehnen ihren Unterschied behalten
  fleck  Anteil der Haarflaeche in Prozent, der grau geblieben ist (b* unter 9), also uebersehene Stellen
"""
import sys, os, json, runpy, math
import cv2, numpy as np
hier = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, hier)
from natur import ZIEL, ROH
import colour, warnings; warnings.filterwarnings('ignore')
src, pub, aus = sys.argv[1:4]; reels = sys.argv[4:]; FPS = 30
lab = lambda b: cv2.cvtColor(np.clip(b, 0, 255).astype(np.float32) / 255, cv2.COLOR_BGR2LAB)
def bild(p, k):
    c = cv2.VideoCapture(p); c.set(1, k); ok, f = c.read(); return f if ok else None
E = []
for r in reels:
    sys.argv = [hier + '/build.py', r, src, pub]; os.environ['NUR_META'] = '1'
    b = runpy.run_path(hier + '/build.py', run_name='bau'); J = b['spec']                 # nur die Funktionen, ohne zu bauen
    for i, c, start, f0, n in b['jobs']:
        if not c.get('haar'): continue
        n = round(c['out'] * FPS) - round(c['in'] * FPS); sim = c.get('farbe', {}).get('keys', []); ks = []
        for k in sorted({2, n // 4, n // 2, 3 * n // 4, n - 3}):
            akt = [x for x in sim if x[0] <= k]
            if not (akt and (akt[-1][1] != 'original' or (len(akt) > 1 and k - akt[-1][0] < c['farbe'].get('dauer', 9) + 1))): ks.append(k)
        P, Q, K = [], [], []
        for k, (O, a, _) in zip(ks, b['bilder'](c, f0, n, ks)):
            h = bild(f"{src}/{c['haar']['datei']}", f0 + k - round(c['haar']['start'] * FPS)); q = bild(src + '/base30.mp4', f0 + k)
            if h is None or q is None: continue
            m = cv2.erode(h[..., 0], np.ones((25, 25), np.uint8)) > 200; ys = np.where(m.any(1))[0]
            if len(ys) < 60: continue
            L = lab(cv2.resize(O, (m.shape[1], m.shape[0]), interpolation=cv2.INTER_AREA))
            g = m & (L[..., 0] > 32) & (L[..., 0] < 82); K.append((int((g & (L[..., 2] < 9)).sum()), int(g.sum())))
            m[:ys[0] + int(.38 * (ys[-1] - ys[0]))] = False                     # nur die Laengen, nicht Ansatz und Montur
            P.append(L[m]); Q.append(lab(cv2.GaussianBlur(q, (0, 0), .8))[m])
        if not P: continue
        p, q = np.concatenate(P), np.concatenate(Q); j = np.random.default_rng(1).choice(len(p), min(len(p), 20000), replace=False); p, q = p[j], q[j]
        md, mq = np.median(p, 0), np.median(q, 0); zm = np.array([md[0], ZIEL[1], ZIEL[2]])
        E.append(dict(reel=J['id'], schnitt=c['id'], roh=mq.astype(float).round(1).tolist(), fertig=md.astype(float).round(1).tolist(),
                      dE=round(float(colour.delta_E(md, zm, method='CIE 2000')), 2), dE_roh=round(float(colour.delta_E(mq, np.array([mq[0], ZIEL[1], ZIEL[2]]), method='CIE 2000')), 1),
                      ton=[round(math.degrees(math.atan2(md[2], md[1])), 1), round(float(np.hypot(md[1], md[2])), 1)],
                      streu=[round(float(q[:, 0].std()), 1), round(float(p[:, 0].std()), 1)], n=int(len(p)), fleck=round(100 * sum(x for x, _ in K) / max(1, sum(y for _, y in K)), 2)))
        e = E[-1]; print(f"{J['id']:7s}{c['id']:11s} roh {e['roh']}  fertig {e['fertig']}  dE zum echten Farbton {e['dE']} (roh {e['dE_roh']})  Buntton {e['ton'][0]} Grad, Buntheit {e['ton'][1]}  Straehnen sd L roh {e['streu'][0]} fertig {e['streu'][1]}  grau geblieben {e['fleck']} %", flush=True)
A = np.array([e['fertig'] for e in E]); R = np.array([e['roh'] for e in E])
print('Szenen', len(E), '| fertig Mittel', A.mean(0).round(1), 'Streuung', A.std(0).round(1), '| roh Mittel', R.mean(0).round(1), 'Streuung', R.std(0).round(1), '| dE Median', np.median([e['dE'] for e in E]), 'max', max(e['dE'] for e in E),
      '| echtes Stueck: Buntton', round(math.degrees(math.atan2(ZIEL[2], ZIEL[1])), 1), 'Grad, Buntheit', round(math.hypot(ZIEL[1], ZIEL[2]), 1), '| grau geblieben max', max(e['fleck'] for e in E), '%')
json.dump(E, open(aus, 'w'), indent=1)
