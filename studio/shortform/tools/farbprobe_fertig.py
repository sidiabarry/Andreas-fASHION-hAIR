"""Misst die Haarfarbe in der fertigen Datei, also nach Kamerafahrt, Freistellung, Rendern, Korn und H.264: das, was die Kundin wirklich sieht.
Aufruf: farbprobe_fertig.py ordner_quelle public ergebnis.json reels/<id>.json=out/fertig/<name>.mp4 [weitere ...]

Ergaenzt ergebnis.json aus farbprobe.py je Szene um (farbprobe.py muss also vorher gelaufen sein)
  datei     L*, a*, b* des Haars in der fertigen Datei (Median)
  dE_datei  Farbabstand (CIEDE2000) zum echten Stueck bei der Helligkeit des Bildes, gerechnet wie dE in farbprobe.py
  px_datei  Zahl der gezaehlten Pixel. Kleine Flaechen (unter 20000 je Bild) stehen in der Ausgabe als unsicher.
farbbericht.py nimmt diese Werte, sobald alle Szenen sie haben. Passt auch nur eine Szene der Datei nicht zu den gebauten Ebenen,
sind die Schnittzeiten nach dem Bauen geaendert, ist die Datei zu kurz oder fehlt eine Maske, bricht das Werkzeug ab und speichert nichts.

Dieselben fuenf Bilder je Szene wie farbprobe.py, dieselbe Haarmaske, nur die Laengen. Gezaehlt wird nur Haar, das man im Bild wirklich sieht: Wo Schrift oder
Grafik darueber liegt, weicht die Datei von der gebauten Ebene ab, solche Stellen fallen weg. Die Werte liegen deshalb etwas hoeher als vor dem Rendern:
Der Ausschnitt ist kleiner, und die Kamera zeigt oft gerade die helle Seite. Rendern und H.264 selbst aendern die Farbe praktisch nicht."""
import sys, os, json, runpy, warnings
import cv2, numpy as np
import colour; warnings.filterwarnings('ignore')
hier = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, hier); FPS, W, H = 30, 1080, 1920
from bildlesen import lies
src, pub, aus = sys.argv[1:4]; paare = [p.split('=', 1) for p in sys.argv[4:]]; E = json.load(open(aus)); os.environ['NUR_META'] = '1'
ECHT = (49.0, 4.2, 21.0)      # wie in farbprobe.py
bei = lambda L: np.array([L, ECHT[1] * (L + 16) / (ECHT[0] + 16), ECHT[2] * (L + 16) / (ECHT[0] + 16)])
lab = lambda b: cv2.cvtColor(b.astype(np.float32) / 255, cv2.COLOR_BGR2LAB)
def bild(p, k): c = cv2.VideoCapture(p); c.set(1, k); ok, f = c.read(); return f if ok else None
for spec, datei in paare:
    sys.argv = [hier + '/build.py', spec, src, pub]; b = runpy.run_path(hier + '/build.py', run_name='bau'); id_ = b['spec']['id']      # nur die Funktionen, ohne zu bauen
    J = json.load(open(f'{hier}/../src/data/{id_}.json')); K, C = J['kamera'], {c['id']: c for c in J['cuts']}; zeigt = lambda f: b['INV'].get(f) if b['ORIGINAL'] else f; plan = {}
    for _, c, _, f0, n in b['jobs']:
        if not c.get('haar'): continue
        n = round(c['out'] * FPS) - round(c['in'] * FPS); plan[c['id']] = c, f0, [k for k in sorted({2, n // 4, n // 2, 3 * n // 4, n - 3}) if 0 <= k < n]
        if [C.get(c['id'], {}).get(x) for x in ('src', 'frames')] != [f0, n]: sys.exit(f"{id_} {c['id']}: {spec} und src/data/{id_}.json haben verschiedene Schnittzeiten. Erst neu bauen und rendern. Nichts gespeichert.")
    F = lies(datei, {C[i]['start'] + k for i, (_, _, ks) in plan.items() for k in ks}); T = {}
    for p in E:
        if p['reel'] == id_: [p.pop(x, None) for x in ('datei', 'dE_datei', 'px_datei')]      # alte Werte dieses Reels weg, sonst bleiben sie stehen, wenn eine Szene heute keinen Wert bekommt
    for i, (c, f0, ks) in plan.items():
        X = []
        for k in ks:
            f, q = C[i]['start'] + k, k
            while zeigt(f0 + q) is None and q > 0: q -= 1                          # die Arbeitskopie laesst jedes 21. Originalbild aus: dann die Maske davor
            h = bild(f"{src}/{c['haar']['datei']}", zeigt(f0 + q) - round(c['haar']['start'] * FPS)) if zeigt(f0 + q) is not None else None
            if h is None: sys.exit(f"{id_} {i}: Maske {src}/{c['haar']['datei']} fehlt oder ist zu kurz. Nichts gespeichert.")
            m = cv2.erode((cv2.resize(h[..., 0], (576, 1024), interpolation=cv2.INTER_AREA) > 200).astype(np.uint8), np.ones((25, 25), np.uint8)); ys = np.where(m.any(1))[0]
            if len(ys) < 60: continue
            m[:ys[0] + int(.38 * (ys[-1] - ys[0]))] = 0                            # nur die Laengen, nicht Ansatz und Montur
            s, tx, ty = K[f]; z = s * W / 576; m = cv2.warpAffine(m * 255, np.float32([[z, 0, tx + (z - 1) / 2], [0, z, ty + (z - 1) / 2]]), (W, H), flags=cv2.INTER_LINEAR) > 200
            e = cv2.resize(cv2.imread(f'{pub}/{id_}/fg/{f:04d}.png', -1), (W, H), interpolation=cv2.INTER_AREA)
            ab = np.abs(cv2.GaussianBlur(F[f], (0, 0), 2).astype(int) - cv2.GaussianBlur(e[..., :3], (0, 0), 2).astype(int)).max(2); m &= e[..., 3] > 250; voll = int(m.sum()); m &= ab < 14
            if voll > 2000: T.setdefault(i, []).append([m.sum() / voll, 0.])        # Anteil der Haarflaeche, der in Datei und Ebene gleich ist, und Farbunterschied auf dieser Flaeche in Lab-Stufen
            if m.sum() > 2000: X.append(lab(cv2.GaussianBlur(F[f], (0, 0), 1.2))[m]); T[i][-1][1] = float(np.abs(np.median(X[-1] - lab(cv2.GaussianBlur(e[..., :3], (0, 0), 1.2))[m], 0)).max())
        if not X: print(f'{id_:7s}{i:11s} keine freie Haarflaeche'); continue
        md = np.median(np.concatenate(X), 0); d = float(colour.delta_E(md, bei(md[0]), method='CIE 2000')); p = next((p for p in E if (p['reel'], p['schnitt']) == (id_, i)), None); px = sum(map(len, X))
        if p is not None: p.update(datei=md.astype(float).round(1).tolist(), dE_datei=round(d, 2), px_datei=px)
        else: print(f'{id_} {i} steht nicht in {aus}, Wert nicht gespeichert: erst farbprobe.py laufen lassen')
        print(f'{id_:7s}{i:11s} Datei L* {md[0]:.1f} a* {md[1]:.1f} b* {md[2]:.1f} | dE {d:.2f} | {len(X)} von {len(ks)} Bildern, {px} Pixel' + (' | kleine Flaeche, Wert unsicher' if px < 20000 * len(ks) else ''), flush=True)
    # Je Szene geprueft und nicht im Schnitt ueber das Reel, sonst rutscht eine einzelne alte Szene durch. Es zaehlt das beste Bild der Szene, denn Schrift und Lupe duerfen das Haar in anderen Bildern verdecken.
    # Richtige Datei: Anteil rund 1, Farbe hoechstens 0,2 Stufen daneben. Falsches Reel: Anteil hoechstens 0,3. Aeltere Fassung mit anderem Weissabgleich oder anderer Belichtung: meist 0,5 bis 5 Stufen daneben
    A = {i: (max(a for a, _ in t), max((u for a, u in t if a > .5), default=0.)) for i, t in T.items()}; faul = [i for i, (a, u) in A.items() if a < .9 or u > .4]
    if faul or not A: sys.exit(f"{datei} passt nicht zu {id_}: Haar weicht von den gebauten Ebenen ab in {', '.join(faul) or 'allen Szenen'}. Falsches Reel, alte Datei oder nach dem Rendern neu gebaut? Nichts gespeichert.")
    print(f'{id_:7s}passt zu den gebauten Ebenen: {len(A)} Szenen, Anteil mindestens {min(a for a, _ in A.values()):.2f}, Farbe hoechstens {max(u for _, u in A.values()):.2f} Stufen daneben')
D = [p for p in E if 'dE_datei' in p]
if not D: sys.exit(f'Keine Szene aus {aus} gemessen. Nichts gespeichert.')
v = np.array([p['dE_datei'] for p in D]); print('Szenen', len(D), 'von', len(E), '| dE in der Datei Median', round(float(np.median(v)), 2), 'max', v.max(), '| unter 1:', int((v < 1).sum()), '| Median L* a* b*', np.median([p['datei'] for p in D], 0).round(1))
json.dump(E, open(aus, 'w'), indent=1)
