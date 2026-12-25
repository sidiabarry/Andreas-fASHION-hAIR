"""Misst die Haarfarbe in der fertigen Datei, also nach Kamerafahrt, Freistellung, Rendern, Korn und H.264: das, was die Kundin wirklich sieht.
Aufruf: farbprobe_fertig.py ordner_quelle public ergebnis.json reels/<id>.json=out/fertig/<name>.mp4 [weitere ...]

Ergaenzt ergebnis.json aus farbprobe.py je Szene um
  datei     L*, a*, b* des Haars in der fertigen Datei (Median)
  dE_datei  Farbabstand (CIEDE2000) zum echten Stueck bei der Helligkeit des Bildes, gerechnet wie dE in farbprobe.py
farbbericht.py nimmt diese Werte, sobald sie da sind.

Dieselben fuenf Bilder je Szene wie farbprobe.py, dieselbe Haarmaske, nur die Laengen. Gezaehlt wird nur Haar, das man im Bild wirklich sieht: Wo Schrift oder
Grafik darueber liegt, weicht die Datei von der gebauten Ebene ab, solche Stellen fallen weg. Die Werte liegen deshalb etwas hoeher als vor dem Rendern:
Der Ausschnitt ist kleiner, und die Kamera zeigt oft gerade die helle Seite."""
import sys, os, json, runpy, subprocess, warnings
import cv2, numpy as np
import colour; warnings.filterwarnings('ignore')
hier = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, hier); FPS, W, H = 30, 1080, 1920
src, pub, aus = sys.argv[1:4]; paare = [p.split('=', 1) for p in sys.argv[4:]]; E = json.load(open(aus)); os.environ['NUR_META'] = '1'
ECHT = (49.0, 4.2, 21.0)      # wie in farbprobe.py
bei = lambda L: np.array([L, ECHT[1] * (L + 16) / (ECHT[0] + 16), ECHT[2] * (L + 16) / (ECHT[0] + 16)])
lab = lambda b: cv2.cvtColor(b.astype(np.float32) / 255, cv2.COLOR_BGR2LAB)
def bild(p, k): c = cv2.VideoCapture(p); c.set(1, k); ok, f = c.read(); return f if ok else None
def filmbilder(datei, will):
    """Die gewuenschten Bilder der fertigen Datei. Der Reihe nach dekodiert, damit die Bildnummer sicher stimmt."""
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', datei, '-vf', 'scale=in_color_matrix=bt709:in_range=tv:out_range=pc,format=bgr24', '-f', 'rawvideo', '-'], stdout=subprocess.PIPE, bufsize=W * H * 3); F = {}
    for k in range(max(will) + 1):
        b = p.stdout.read(W * H * 3)
        if len(b) < W * H * 3: break
        if k in will: F[k] = np.frombuffer(b, np.uint8).reshape(H, W, 3)
    p.kill(); return F
for spec, datei in paare:
    sys.argv = [hier + '/build.py', spec, src, pub]; b = runpy.run_path(hier + '/build.py', run_name='bau'); id_ = b['spec']['id']      # nur die Funktionen, ohne zu bauen
    J = json.load(open(f'{hier}/../src/data/{id_}.json')); K, C = J['kamera'], {c['id']: c for c in J['cuts']}; zeigt = lambda f: b['INV'].get(f) if b['ORIGINAL'] else f; plan = {}
    for _, c, _, f0, n in b['jobs']:
        if not c.get('haar'): continue
        n = round(c['out'] * FPS) - round(c['in'] * FPS); plan[c['id']] = c, f0, [k for k in sorted({2, n // 4, n // 2, 3 * n // 4, n - 3}) if 0 <= k < n]
    F = filmbilder(datei, {C[i]['start'] + k for i, (_, _, ks) in plan.items() for k in ks})
    for i, (c, f0, ks) in plan.items():
        X = []
        for k in ks:
            f, q = C[i]['start'] + k, k
            while zeigt(f0 + q) is None and q > 0: q -= 1                          # die Arbeitskopie laesst jedes 21. Originalbild aus: dann die Maske davor
            h = bild(f"{src}/{c['haar']['datei']}", zeigt(f0 + q) - round(c['haar']['start'] * FPS)) if zeigt(f0 + q) is not None else None
            if h is None or f not in F: continue
            m = cv2.erode((cv2.resize(h[..., 0], (576, 1024), interpolation=cv2.INTER_AREA) > 200).astype(np.uint8), np.ones((25, 25), np.uint8)); ys = np.where(m.any(1))[0]
            if len(ys) < 60: continue
            m[:ys[0] + int(.38 * (ys[-1] - ys[0]))] = 0                            # nur die Laengen, nicht Ansatz und Montur
            s, tx, ty = K[f]; z = s * W / 576; m = cv2.warpAffine(m * 255, np.float32([[z, 0, tx + (z - 1) / 2], [0, z, ty + (z - 1) / 2]]), (W, H), flags=cv2.INTER_LINEAR) > 200
            e = cv2.resize(cv2.imread(f'{pub}/{id_}/fg/{f:04d}.png', -1), (W, H), interpolation=cv2.INTER_AREA)
            ab = np.abs(cv2.GaussianBlur(F[f], (0, 0), 2).astype(int) - cv2.GaussianBlur(e[..., :3], (0, 0), 2).astype(int)).max(2); m &= (e[..., 3] > 250) & (ab < 14)
            if m.sum() > 2000: X.append(lab(cv2.GaussianBlur(F[f], (0, 0), 1.2))[m])
        if not X: print(f'{id_:7s}{i:11s} keine freie Haarflaeche'); continue
        md = np.median(np.concatenate(X), 0); d = float(colour.delta_E(md, bei(md[0]), method='CIE 2000')); p = next((p for p in E if (p['reel'], p['schnitt']) == (id_, i)), None)
        if p is not None: p.update(datei=md.astype(float).round(1).tolist(), dE_datei=round(d, 2))
        print(f'{id_:7s}{i:11s} Datei L* {md[0]:.1f} a* {md[1]:.1f} b* {md[2]:.1f} | dE {d:.2f}', flush=True)
D = [p for p in E if 'dE_datei' in p]; v = np.array([p['dE_datei'] for p in D]); print('Szenen', len(D), 'von', len(E), '| dE in der Datei Median', round(float(np.median(v)), 2), 'max', v.max(), '| unter 1:', int((v < 1).sum()), '| Median L* a* b*', np.median([p['datei'] for p in D], 0).round(1))
json.dump(E, open(aus, 'w'), indent=1)
