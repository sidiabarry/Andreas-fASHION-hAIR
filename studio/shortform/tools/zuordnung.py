"""Welches Bild der Originaldatei zeigt die 30-Bilder-Arbeitskopie an jeder Stelle? Gefunden wird es ueber den Bildinhalt.
Aufruf: zuordnung.py original.mp4 arbeitskopie.mp4 ordner_quelle        Ergebnis: ordner_quelle/zeit.json {"o": [Originalbild je Arbeitsbild]}
        zuordnung.py spur ordner_quelle src/data/spur-<name>.json       zaehlt verfolgte Punkte von Arbeitsbildern auf Originalbilder um

Wozu: Masken und verfolgte Punkte entstehen auf der Arbeitskopie (gleichmaessig 30 Bilder je Sekunde). Messenger-Videos haben aber
ungleichmaessige Zeitstempel: Die Kamera laeuft etwas schneller als 30 Bilder und laesst dafuer regelmaessig eines aus. Die Arbeitskopie
wiederholt deshalb etwa jedes 21. Bild und ueberspringt ein anderes, und genau das sieht man als feines Ruckeln. Gezeigt werden darum die
Originalbilder selbst, jedes einmal und der Reihe nach (build.py, sobald ordner_quelle/original.mp4 da ist), ohne die Kompression der
Arbeitskopie. Die Liste sagt, welche Maske zu welchem Originalbild gehoert. Der Ton laeuft dabei hoechstens ein Bild nach dem Bild."""
import sys, json
import cv2, numpy as np
if sys.argv[1] == 'spur':
    src, datei = sys.argv[2:4]; o = json.load(open(src + '/zeit.json'))['o']; T = json.load(open(datei)); inv = {}
    if T.get('zaehlung') == 'original': sys.exit(datei + ' zaehlt schon in Originalbildern')
    for w, j in enumerate(o): inv.setdefault(j, w)
    for name, t in T.items():
        a, n = t['start'], len(next(iter(t['pts'].values()))); j0, j1 = o[a], o[min(a + n - 1, len(o) - 1)]; luecken = 0
        for k, P in t['pts'].items():
            R = [P[inv[j] - a] if j in inv and 0 <= inv[j] - a < n else None for j in range(j0, j1 + 1)]
            for i in [i for i, r in enumerate(R) if r is None]:                      # von der Arbeitskopie ausgelassen: Mitte der beiden Nachbarn
                nb = [R[q] for q in (i - 1, i + 1) if 0 <= q < len(R) and R[q] is not None]
                R[i] = [round(sum(v) / len(nb), 2) for v in zip(*nb)]; luecken += 1
            t['pts'][k] = R
        print(f"{name}: Arbeitsbilder {a} bis {a + n - 1} -> Originalbilder {j0} bis {j1}, {luecken // len(t['pts'])} ausgelassene Bilder ergaenzt"); t['start'] = j0
    T['zaehlung'] = 'original'; json.dump(T, open(datei, 'w')); sys.exit()
orig, kopie, src = sys.argv[1:4]
klein = lambda f: cv2.resize(f, (144, 256), interpolation=cv2.INTER_AREA).astype(np.int16)
a, b = cv2.VideoCapture(orig), cv2.VideoCapture(kopie); O = []; ok, f = a.read()
while ok: O.append(klein(f)); ok, f = a.read()
o, D, i = [], [], 0; ok, f = b.read()
while ok:
    g = klein(f); kand = range(max(0, i - 2), min(len(O), i + 4)); d = [float(np.abs(O[j] - g).mean()) for j in kand]
    i = kand[int(np.argmin(d))]; o.append(i); D.append(min(d)); ok, f = b.read()
doppelt = sum(o[k] == o[k - 1] for k in range(1, len(o))); fehlt = len(set(range(len(O))) - set(o))
print(f'Original {len(O)} Bilder, Arbeitskopie {len(o)}. Abstand der Paare im Mittel {np.mean(D):.2f}, hoechstens {max(D):.2f} von 255 (ueber 3: Zuordnung pruefen).')
print(f'{doppelt} Bilder der Arbeitskopie sind Wiederholungen, {fehlt} Originalbilder kommen nicht vor.')
json.dump({'o': o}, open(src + '/zeit.json', 'w'))
