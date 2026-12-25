"""Verfolgt Andreas Ohrring durch das Originalvideo.
Aufruf: ohrring.py ordner_quelle [kontrolle.jpg]

Der Ohrring ist gut ein Dutzend Bildpunkte gross, glaenzt und haengt genau an der Kante zwischen Wange und Wand. Jede Regel, die Zimmerreste
wegnimmt, haelt ihn darum immer wieder halb fuer Wand: Uebrig bleiben Sicheln und lose Kruemel. zwickel.weg stellt ihn mit dieser Bahn frei.

src/data/ohrring.json: "anker" = von Hand gesetzt, je Abschnitt {"von", "bis", "punkte": [[bild, x, y], ...]} in Bildern der Originaldatei und
Quellpixeln (576 x 1024). "eng" im Abschnitt, [[von, bis], ...]: Dort ist nur ein schmaler Rest des Rings zu sehen, die Wand im Kreis faellt weg (zwickel.stein).
"bahn" = das Ergebnis dieses Aufrufs, {bild: [[x, y], ...]}, mit einer 1 dahinter, wo "eng" gilt. Weil die Bilder des Originals zaehlen, gilt die Bahn in
jedem Reel, das dieselbe Stelle zeigt. Neues Video: anker leeren, je Szene zwei bis drei Punkte setzen, aufrufen, Kontrollbild ansehen.
Ist kein Ohrring zu sehen, bleibt anker leer: Trotzdem aufrufen, sonst gilt die Bahn des alten Videos weiter und stellt dort Wand frei.
"""
import sys, os, json
import cv2, numpy as np
cv2.setNumThreads(1)
R, G = 8, 2                                             # halbe Kante des Musters in Quellpixeln, gerechnet wird doppelt so gross
DICHT = 8                                               # Anker, die hoechstens so viele Bilder auseinander liegen, gelten auch dazwischen, wenn das Muster nicht passt
_m = np.zeros((2 * R + 1,) * 2, np.float32); cv2.circle(_m, (R, R), 7, 1, -1)
MASKE = (cv2.resize(_m, None, fx=G, fy=G, interpolation=cv2.INTER_LINEAR) > .5).astype(np.float32); N = MASKE.shape[0]
gx = lambda v: v * G + (G - 1) / 2
OBEN, UNTEN = 420, 620                                  # nur dieser Streifen der Quelle kommt in den Speicher: Dort haengen die Ohrringe
stueck = lambda b, n, x, y: cv2.getRectSubPix(b, (n, n), (gx(x), gx(y - OBEN)), patchType=cv2.CV_32F)

def suche(b, muster, x, y, w=6):
    """Bester Sitz des Musters in b um (x, y), hoechstens w Quellpixel daneben, auf Bruchteile genau; dazu die Aehnlichkeit."""
    q = w * G; s = stueck(b, N + 2 * q, x, y)
    k = np.nan_to_num(cv2.matchTemplate(s, muster, cv2.TM_CCOEFF_NORMED, mask=np.dstack([MASKE] * 3)), nan=-1, posinf=-1, neginf=-1)
    yy, xx = np.mgrid[-q:q + 1, -q:q + 1]; p = k - .00035 * (xx ** 2 + yy ** 2); j, i = np.unravel_index(np.argmax(p), p.shape); dx = dy = 0.
    if 0 < j < 2 * q and 0 < i < 2 * q:
        f = lambda l, m, r: 0. if l - 2 * m + r >= 0 else float(np.clip(.5 * (l - r) / (l - 2 * m + r), -.5, .5)); dx, dy = f(p[j, i - 1], p[j, i], p[j, i + 1]), f(p[j - 1, i], p[j, i], p[j + 1, i])
    return x + (i - q + dx) / G, y + (j - q + dy) / G, float(k[j, i])

def lauf(B, punkt, ziel):
    """Vom Ankerpunkt bis zum Bild ziel, vorwaerts oder rueckwaerts. Verglichen wird mit dem Anker und dem letzten Treffer zu gleichen Teilen: Der Stein dreht sich, soll aber nicht wegdriften."""
    f0, x, y = punkt; s = 1 if ziel >= f0 else -1; fest = vor = stueck(B[f0], N, x, y); E = {f0: (x, y, 1.)}; vx = vy = 0.
    for f in range(f0 + s, ziel + s, s):
        X, Y, g = suche(B[f], .5 * fest + .5 * vor, x + vx, y + vy); vx, vy, x, y = .6 * (X - x), .6 * (Y - y), X, Y; E[f] = (x, y, g)
        if g > .6: vor = stueck(B[f], N, x, y)
    return E

def abschnitt(B, t):
    P = sorted(t['punkte']); E = {**lauf(B, P[0], t['von']), **lauf(B, P[-1], t['bis'])}
    for a, b in zip(P, P[1:]):                                                        # zwischen zwei Ankern: von beiden Seiten verfolgt und uebergeblendet
        v, z = lauf(B, a, b[0]), lauf(B, b, a[0])
        for f in range(a[0], b[0] + 1):
            w = (f - a[0]) / (b[0] - a[0]); g = max(v[f][2], z[f][2]); E[f] = ((1 - w) * v[f][0] + w * z[f][0], (1 - w) * v[f][1] + w * z[f][1], g)
            if g <= .8 and b[0] - a[0] <= DICHT: E[f] = ((1 - w) * a[1] + w * b[1], (1 - w) * a[2] + w * b[2], 1.)       # dicht gesetzte Anker: Der Stein blitzt nur anders auf, er ist da
    return {f: e for f, e in E.items() if t['von'] <= f <= t['bis'] and e[2] > .8}     # schwache Treffer: der Stein ist verdeckt

if __name__ == '__main__':
    ziel = os.path.dirname(os.path.abspath(__file__)) + '/../src/data/ohrring.json'; J = json.load(open(ziel)); noetig = {f for t in J['anker'] for f in range(t['von'], t['bis'] + 1)}
    v = cv2.VideoCapture(sys.argv[1] + '/original.mp4'); B, roh = {}, {}
    for f in range(max(noetig, default=-1) + 1):                                                  # der Reihe nach: Springen landet wegen der ungleichen Zeitstempel ein Bild daneben
        if not v.grab(): break
        if f in noetig: b = v.retrieve()[1]; roh[f] = b[OBEN:UNTEN].copy(); B[f] = cv2.resize(cv2.GaussianBlur(roh[f], (0, 0), .6), None, fx=G, fy=G, interpolation=cv2.INTER_CUBIC)
    bahn = {}
    for t in J['anker']:
        for f, (x, y, g) in abschnitt(B, t).items(): bahn.setdefault(f, []).append([round(x, 1), round(y, 1)] + [1] * any(v <= f <= b for v, b in t.get('eng', ())))
    zeile = lambda t: '  ' + json.dumps(t, separators=(', ', ': '))
    open(ziel, 'w').write('{\n "anker": [\n' + ',\n'.join(zeile(t) for t in J['anker']) + '\n ],\n "bahn": ' + json.dumps({str(f): bahn[f] for f in sorted(bahn)}, separators=(',', ':')) + '\n}\n')
    print(len(bahn), 'Bilder mit Ohrring aus', len(J['anker']), 'Abschnitten')
    if len(sys.argv) > 2 and bahn:
        Z = []
        for f in sorted(bahn)[::4]:
            for x, y, *_ in bahn[f]:
                q = cv2.resize(cv2.getRectSubPix(roh[f], (27, 27), (x, y - OBEN)), None, fx=5, fy=5, interpolation=cv2.INTER_CUBIC); cv2.circle(q, (67, 67), 32, (0, 255, 255), 1, cv2.LINE_AA); cv2.putText(q, str(f), (2, 11), 0, .38, (0, 0, 255), 1); Z.append(np.pad(q, ((0, 2), (0, 2), (0, 0))))
        while len(Z) % 14: Z.append(np.zeros_like(Z[0]))
        cv2.imwrite(sys.argv[2], np.vstack([np.hstack(Z[i:i + 14]) for i in range(0, len(Z), 14)]))
