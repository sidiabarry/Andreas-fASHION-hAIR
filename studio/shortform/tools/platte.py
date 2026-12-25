"""Leeres Hintergrundbild aus einer Aufnahme mit fester Kamera: je Pixel der Median aller Momente, in denen nichts davor ist.
Aufruf: platte.py quelle   (liest base30.mp4 und matte/*.mkv, schreibt platte.png; Alpha 0 = nie frei gesehen)
        platte.py quelle x0,y0,x1,y1,von,bis   (bessert ein Rechteck des fertigen platte.png nach, siehe flicken)
        platte.py quelle x0,y0,x1,y1           (dort war der Raum in Wahrheit nie frei: Alpha 0. Steht immer die Schuerze davor, haelt der Median sie fuer Raum)"""
import sys, glob, os, cv2, numpy as np
src = sys.argv[1]

def flicken(x0, y0, x1, y1, von, bis):
    """Der Median nimmt an einzelnen Stellen Reste mit: Schnelles Haar kennt die Maske nicht, und benachbarte Pixel stammen aus Momenten mit verschiedenem
    Licht. Dann steht ein brauner Keil in einer grauen Wand. Im Rechteck gilt statt dessen der Median weniger zusammenhaengender Bilder der Originaldatei,
    in denen die Wand sichtbar frei ist (von Hand gewaehlt), im Licht des uebrigen Bildes. Dunkles und Buntes darin (Schuerze, Riemen, Kabel) bleibt, wie es
    war, und das Alpha auch: Wo der Raum nie frei zu sehen war, aendert sich nichts."""
    P = cv2.imread(src + '/platte.png', -1); p = P[..., :3].astype(np.float32); v = cv2.VideoCapture(src + '/original.mp4'); F = []
    for k in range(bis + 1):                                                         # der Reihe nach: Springen landet wegen der ungleichen Zeitstempel ein Bild daneben
        if not v.grab(): break
        if k >= von: F.append(v.retrieve()[1])
    q = np.median(np.stack(F), 0).astype(np.float32); gut = lambda x: (x.min(-1) > 100) & (x.max(-1) - x.min(-1) < 45)
    um = np.zeros(p.shape[:2], bool); um[max(0, y0 - 30):y1 + 30, max(0, x0 - 60):x1 + 60] = True; um[y0:y1, x0:x1] = False; um &= (P[..., 3] > 0) & gut(p) & gut(q)
    q *= np.median(p[um] / q[um], 0); w = np.zeros(p.shape[:2], np.float32); w[y0:y1, x0:x1] = 1; w *= cv2.erode(gut(q).astype(np.uint8), np.ones((5, 5), np.uint8))
    w = np.pad(w, 12, mode='edge'); w = np.minimum(w, cv2.GaussianBlur(w, (0, 0), 3) * 1.6 - .5).clip(0, 1)[12:-12, 12:-12, None]
    cv2.imwrite(src + '/platte.png', np.dstack([p * (1 - w) + q * w, P[..., 3]]).clip(0, 255).round().astype(np.uint8)); print(len(F), 'Bilder,', int((w > .5).sum()), 'Pixel ersetzt, Licht', (np.median(p[um] / np.median(np.stack(F), 0)[um], 0)).round(3))

if len(sys.argv) > 2:
    z = [int(t) for t in sys.argv[2].split(',')]
    if len(z) == 6: flicken(*z)
    else: P = cv2.imread(src + '/platte.png', -1); P[z[1]:z[3], z[0]:z[2], 3] = 0; cv2.imwrite(src + '/platte.png', P)
    sys.exit()
F, M = [], []
for p in sorted(glob.glob(src + '/matte/*.mkv'), key=lambda p: int(os.path.basename(p)[:-4])):
    t0 = int(os.path.basename(p)[:-4]); a, b = cv2.VideoCapture(src + '/base30.mp4'), cv2.VideoCapture(p); b.set(cv2.CAP_PROP_CONVERT_RGB, 0)
    a.set(cv2.CAP_PROP_POS_FRAMES, t0 * 30); k = 0
    while True:
        ok1, m = b.read(); ok2 = a.grab()
        if not (ok1 and ok2): break
        if k % 22 == 0:
            _, f = a.retrieve(); m = m if m.ndim == 2 else m[..., 0]
            F.append(f); M.append(cv2.dilate(m, np.ones((15, 15), np.uint8)) < 12)
        k += 1
F, M = np.array(F), np.array(M); n = M.sum(0); print(len(F), 'Bilder', f'{(n > 6).mean():.0%} der Flaeche frei gesehen')
P = np.zeros(F.shape[1:], np.float32)
for y in range(0, F.shape[1], 64):
    f = np.where(M[:, y:y+64, :, None], F[:, y:y+64].astype(np.float32), np.nan)
    with np.errstate(all='ignore'):
        import warnings; warnings.simplefilter('ignore'); P[y:y+64] = np.nan_to_num(np.nanmedian(f, 0))
cv2.imwrite(src + '/platte.png', np.dstack([P, (n > 6) * 255]).clip(0, 255).astype(np.uint8))
