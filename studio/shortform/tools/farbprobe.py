"""Misst die Haarfarbe der fertigen Bilder nach (CIELAB, D65) und vergleicht sie mit dem echten Stueck.
Aufruf: farbprobe.py ordner_quelle public ergebnis.json reels/<id>.json [reels/<id>.json ...]

Gemessen wird das fertig gerechnete Bild vor Kamerafahrt und Freistellung (build.bilder), je Schnitt fuenf Bilder, nur Pixel sicher in der
Haarmaske und ausserhalb von Montur und Clips. Der Naturlook ist ein Weissabgleich plus Belichtung und Farbe je Helligkeit im Haarteil (tools/natur.py).
Verglichen wird mit dem echten Stueck (ECHT) bei der Belichtung des Bildes: Dieselbe Farbe heller oder dunkler belichtet behaelt ihr Verhaeltnis
von a* und b* zu L* + 16 (im linearen Licht ein gemeinsamer Faktor fuer alle drei Kanaele).
  dE     Farbabstand (CIEDE2000) zwischen fertigem Haar und dem echten Stueck bei der Helligkeit des Bildes
  ton    Bunttonwinkel und Buntheit des fertigen Haars
  satt   Saettigung des fertigen Haars, b* / (L* + 16), echtes Stueck 0,32
  streu  Streuung der Helligkeit im Haar, roh und fertig, je Bild gemessen und ueber die Bilder gemittelt: zeigt, dass die Straehnen ihren Unterschied behalten.
         Ueber alle Bilder zusammen gemessen wuerde auch zaehlen, wie stark das Haar im Lauf der Szene heller und dunkler wird
  fleck  Anteil der Haarflaeche in Prozent, der grau geblieben ist (b* unter 9), also uebersehene Stellen
  weiss  Vorschlag fuer das Feld "weiss" des Schnitts (Weissabgleich dieser Szene, siehe natur.py): so weit, dass Laengen und ganzes Haar im Mittel den Farbton
         des echten Stuecks treffen. Eintragen, noch einmal messen, fertig. Es ist ein fester Wert je Szene, begrenzt auf GRENZE Stufen im fertigen Bild.
         Gleitet "weiss" in der Szene, steht hier das Mittel der Schluesselbilder und um wie viel es im Mittel verschoben gehoert
"""
import sys, os, json, runpy, math
import cv2, numpy as np
hier = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, hier)
from bildlesen import lies
ECHT = (49.0, 4.2, 21.0)                                                         # das echte Stueck, aus vier Messwegen zusammengefuehrt (docs/HAARFARBE-422.md). a* stand bis 25.12.2026 auf 4,8, das deckte kein Messweg
bei = lambda L, f=ECHT: np.array([L, f[1] * (L + 16) / (f[0] + 16), f[2] * (L + 16) / (f[0] + 16)])    # dieselbe Farbe bei anderer Belichtung
import colour, warnings; warnings.filterwarnings('ignore')
src, pub, aus = sys.argv[1:4]; reels = sys.argv[4:]; FPS = 30
lab = lambda b: cv2.cvtColor(np.clip(b, 0, 255).astype(np.float32) / 255, cv2.COLOR_BGR2LAB)
def bild(p, k):
    c = cv2.VideoCapture(p); c.set(1, k); ok, f = c.read(); return f if ok else None
GRENZE = 2.5
def vorschlag(orte, alt):
    """orte = Mediane des fertigen Haars (Laengen, ganzes Haar), alt = Weissabgleich, mit dem sie gerechnet sind. Der Gewinn wirkt im linearen Licht, also dort rechnen."""
    import natur; g = lambda q: natur.gewinn(roh=(natur.ROH[0], natur.ROH[1] + q[0], natur.ROH[2] + q[1])); m = np.mean(orte, 0); ab = np.clip(-np.mean([o - bei(o[0]) for o in orte], 0)[1:], -GRENZE, GRENZE)
    farbe = cv2.cvtColor(np.float32([[m]]), cv2.COLOR_Lab2LBGR)[0, 0]; dann = lambda q: cv2.cvtColor(np.float32([[farbe * g(q) / g(alt)]]), cv2.COLOR_LBGR2Lab)[0, 0, 1:]; q = np.array(alt, float)
    for _ in range(4): J = np.array([(dann(q + d) - dann(q)) / .5 for d in (np.array([.5, 0]), np.array([0, .5]))]).T; q = q + np.linalg.solve(J, m[1:] + ab - dann(q))
    return [round(float(v), 1) for v in q]
def fest(c):
    """Weissabgleich des Schnitts als ein Wert: gleitet er, das Mittel seiner Schluesselbilder."""
    w = np.float64(c.get('weiss', [0, 0])); return [round(float(v), 1) for v in (w[:, 1:].mean(0) if w.ndim == 2 else w)]
E = []
for r in reels:
    sys.argv = [hier + '/build.py', r, src, pub]; os.environ['NUR_META'] = '1'
    b = runpy.run_path(hier + '/build.py', run_name='bau'); J = b['spec']                 # nur die Funktionen, ohne zu bauen
    for i, c, start, f0, n in b['jobs']:
        if not c.get('haar'): continue
        n = round(c['out'] * FPS) - round(c['in'] * FPS); sim = c.get('farbe', {}).get('keys', []); ks = []
        zeigt = (lambda k: b['INV'].get(f0 + k)) if b['ORIGINAL'] else (lambda k: f0 + k)      # Arbeitsbild, das dasselbe Originalbild zeigt wie das fertige Bild k: von dort kommen Rohbild und Maske
        for k in sorted({2, n // 4, n // 2, 3 * n // 4, n - 3}):
            while zeigt(k) is None and k > 0: k -= 1                           # die Arbeitskopie laesst jedes 21. Originalbild aus: dann das Bild davor
            akt = [x for x in sim if x[0] <= k]
            if not (akt and (akt[-1][1] != 'original' or (len(akt) > 1 and k - akt[-1][0] < c['farbe'].get('dauer', 9) + 1))): ks.append(k)
        P, Q, K, G = [], [], [], []; roh = lies(src + '/base30.mp4', [zeigt(k) for k in ks]) if ks else {}
        for k, (O, a, _) in zip(ks, b['bilder'](c, f0, n, ks)):
            h = bild(f"{src}/{c['haar']['datei']}", zeigt(k) - round(c['haar']['start'] * FPS)); q = roh[zeigt(k)]
            if h is None: continue
            m = cv2.erode(h[..., 0], np.ones((25, 25), np.uint8)) > 200; ys = np.where(m.any(1))[0]
            if len(ys) < 60: continue
            L = lab(cv2.resize(O, (m.shape[1], m.shape[0]), interpolation=cv2.INTER_AREA))
            g = m & (L[..., 0] > 32) & (L[..., 0] < 82); K.append((int((g & (L[..., 2] < 9)).sum()), int(g.sum())))
            m[:ys[0] + int(.2 * (ys[-1] - ys[0]))] = False; G.append(L[m])      # das ganze Haar unterhalb der Montur, nur fuer den Vorschlag
            m[:ys[0] + int(.38 * (ys[-1] - ys[0]))] = False                     # nur die Laengen, nicht Ansatz und Montur
            P.append(L[m]); Q.append(lab(cv2.GaussianBlur(q, (0, 0), .8))[m])
        if not P: continue
        p, q = np.concatenate(P), np.concatenate(Q); j = np.random.default_rng(1).choice(len(p), min(len(p), 20000), replace=False); p, q = p[j], q[j]
        md, mq = np.median(p, 0), np.median(q, 0); zm = bei(md[0])
        E.append(dict(reel=J['id'], schnitt=c['id'], roh=mq.astype(float).round(1).tolist(), fertig=md.astype(float).round(1).tolist(),
                      dE=round(float(colour.delta_E(md, zm, method='CIE 2000')), 2), dE_roh=round(float(colour.delta_E(mq, bei(mq[0]), method='CIE 2000')), 1), satt=round(float(md[2] / (md[0] + 16)), 3),
                      ton=[round(math.degrees(math.atan2(md[2], md[1])), 1), round(float(np.hypot(md[1], md[2])), 1)],
                      streu=[round(float(np.mean([v[:, 0].std() for v in X])), 1) for X in (Q, P)], n=int(len(p)), weiss=vorschlag([md, np.median(np.concatenate(G), 0)], fest(c)), ganz=np.median(np.concatenate(G), 0).astype(float).round(1).tolist(), fleck=round(100 * sum(x for x, _ in K) / max(1, sum(y for _, y in K)), 2)))
        e = E[-1]; print(f"{J['id']:7s}{c['id']:11s} roh {e['roh']}  fertig {e['fertig']}  dE zum echten Farbton {e['dE']} (roh {e['dE_roh']})  Buntton {e['ton'][0]} Grad, Buntheit {e['ton'][1]}, Saettigung {e['satt']}  Straehnen sd L roh {e['streu'][0]} fertig {e['streu'][1]}  grau geblieben {e['fleck']} %  | ganzes Haar {e['ganz']}, weiss {fest(c)} -> {e['weiss']}", flush=True)
A = np.array([e['fertig'] for e in E]); R = np.array([e['roh'] for e in E])
print('Szenen', len(E), '| fertig Mittel', A.mean(0).round(1), 'Streuung', A.std(0).round(1), '| roh Mittel', R.mean(0).round(1), 'Streuung', R.std(0).round(1), '| dE Median', np.median([e['dE'] for e in E]), 'max', max(e['dE'] for e in E),
      '| echtes Stueck: Buntton', round(math.degrees(math.atan2(ECHT[2], ECHT[1])), 1), 'Grad, Saettigung', round(ECHT[2] / (ECHT[0] + 16), 3), '| fertig Saettigung Median', round(float(np.median([e['satt'] for e in E])), 3), '| grau geblieben max', max(e['fleck'] for e in E), '%')
json.dump(E, open(aus, 'w'), indent=1)
