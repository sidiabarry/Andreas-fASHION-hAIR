"""Welches Bild der Originaldatei zeigt die 30-Bilder-Arbeitskopie an jeder Stelle? Gefunden wird es ueber den Bildinhalt.
Aufruf: zuordnung.py original.mp4 arbeitskopie.mp4 ordner_quelle        Ergebnis: ordner_quelle/zeit.json {"o": [Originalbild je Arbeitsbild]}

Wozu: Masken und Schnittpunkte zaehlen in Bildern der Arbeitskopie (gleichmaessig 30 je Sekunde). Das Bild zum Zeigen holt hochrechnen.py
aber aus dem Original, ohne die Kompression der Arbeitskopie. Messenger-Videos haben ungleichmaessige Zeitstempel; die Arbeitskopie
wiederholt deshalb manche Bilder und laesst andere aus. Die Liste haelt fest, welche."""
import sys, json
import cv2, numpy as np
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
