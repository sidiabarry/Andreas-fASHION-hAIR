"""Loecher im Motiv suchen: nach dem Bauen, vor dem Rendern.
Aufruf: loecher.py <id> ordner_quelle public ordner_aus     (KERNE=4)

Liest die gebauten Ebenen (public/<id>/fg) und sucht zweierlei:
  loch   Stellen ohne Deckung, die ganz vom Motiv umschlossen sind
  halb   halb durchsichtige Stellen tief im Motiv
Das meiste davon ist echt: der Blick zwischen Arm und Koerper hindurch, die Luecke zwischen zwei Straehnen. Das entscheidet nur ein Mensch am Bild. Deshalb entstehen
Boegen, links das Rohbild, rechts die Deckung. Darueber stehen Schnitt, Bilder IM SCHNITT und Ort in Quellpixeln, also genau die Zahlen, die ein Feld in
reels/<id>.json braucht (schutz, fest, roh). Geordnet nach Groesse mal Dauer, das Wichtigste steht oben links.
"""
import sys, os, json
from concurrent.futures import ProcessPoolExecutor
import cv2, numpy as np
cv2.setNumThreads(1)
B, H = 576, 1024                                        # Quellgroesse, in der auch die Felder stehen
el = lambda n: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (n, n))

def deckung(pfad, kam):
    """Die Deckung einer Ebene, ohne Kamerafahrt zurueck in Quellpixeln. Was die Kamera nicht zeigt, zaehlt als aussen."""
    a = cv2.imread(pfad, cv2.IMREAD_UNCHANGED)[..., 3]; s, tx, ty = kam; z = s * 1080 / B; g = a.shape[1] / 1080
    M = np.float32([[z * g, 0, (tx + (z - 1) / 2 + .5) * g - .5], [0, z * g, (ty + (z - 1) / 2 + .5) * g - .5]])
    return cv2.warpAffine(cv2.GaussianBlur(a, (0, 0), .8), M, (B, H), flags=cv2.INTER_LINEAR | cv2.WARP_INVERSE_MAP, borderValue=0)

def funde(a):
    """(Art, x, y, Flaeche, fehlende Deckung) je Stelle."""
    n, lab, st, mi = cv2.connectedComponentsWithStats(cv2.morphologyEx((a < 150).astype(np.uint8), cv2.MORPH_OPEN, np.ones((2, 2), np.uint8)), connectivity=4)
    for i in range(1, n):
        x, y, b, h, ar = st[i]
        if 18 <= ar < 9000 and x > 0 and y > 0 and x + b < B and y + h < H: yield 'loch', int(mi[i][0]), int(mi[i][1]), int(ar), 1.
    n, lab, st, _ = cv2.connectedComponentsWithStats((a < 64).astype(np.uint8), connectivity=4); weit = np.zeros(n, bool); weit[1:] = st[1:, 4] > 250
    tief = (a < 230) & (cv2.dilate(weit[lab].astype(np.uint8), el(13)) == 0)
    n, lab, st, mi = cv2.connectedComponentsWithStats(cv2.morphologyEx(tief.astype(np.uint8), cv2.MORPH_OPEN, el(3)), connectivity=8)
    for i in range(1, n):
        if st[i, 4] >= 60: yield 'halb', int(mi[i][0]), int(mi[i][1]), int(st[i, 4]), float(1 - a[lab == i].mean() / 255)

def schnitt(auftrag):
    """Alle Funde eines Schnitts, ueber die Zeit zu Gruppen verbunden."""
    ordner, c, kam = auftrag; offen, fertig = [], []
    for k in range(c['frames']):
        f = c['start'] + k
        for art, x, y, ar, d in funde(deckung(f'{ordner}/fg/{f:04d}.png', kam[f])):
            g = next((g for g in offen if g['art'] == art and abs(x - g['e'][-1][1]) + abs(y - g['e'][-1][2]) < 24 + .6 * max(ar, g['e'][-1][3]) ** .5), None)
            if g is None: g = dict(art=art, c=c, e=[]); offen.append(g); fertig.append(g)
            g['e'].append((k, x, y, ar, d))
        offen = [g for g in offen if k - g['e'][-1][0] <= 3]
    for g in fertig: g['gewicht'] = sum(e[3] * e[4] for e in g['e'])
    return [g for g in fertig if g['gewicht'] >= 60]

def rohbilder(datei, nummern):
    """Der Reihe nach gelesen: Ein Sprung landet in Handyvideos stellenweise ein Bild daneben."""
    v = cv2.VideoCapture(datei); aus = {}
    for n in range(max(nummern) + 1):
        if not v.grab(): break
        if n in nummern: aus[n] = v.retrieve()[1]
    return aus

def bogen(gr, roh, ordner, kam, q=42, z=2., spalten=6, zeilen=12):
    kacheln = []
    for g in gr:
        k, x, y, ar, d = max(g['e'], key=lambda e: e[3] * e[4]); c = g['c']; x0, y0 = int(np.clip(x - q, 0, B - 2 * q)), int(np.clip(y - q, 0, H - 2 * q)); s = slice(y0, y0 + 2 * q), slice(x0, x0 + 2 * q)
        r = cv2.resize(roh[c['src'] + k][s], None, fx=z, fy=z, interpolation=cv2.INTER_CUBIC); a = deckung(f"{ordner}/fg/{c['start'] + k:04d}.png", kam[c['start'] + k])[s]
        t = np.hstack([r, cv2.cvtColor(cv2.resize(a, r.shape[1::-1]), cv2.COLOR_GRAY2BGR)]); t = np.pad(t, ((26, 4), (0, 6), (0, 0)))
        for i, wort in enumerate((f"{c['id']} {g['e'][0][0]}-{g['e'][-1][0]}", f"Bild {k} ({x},{y}) {ar} px")): cv2.putText(t, wort, (2, 11 + 12 * i), 0, .38, (90, 255, 160), 1, cv2.LINE_AA)
        kacheln.append(t)
    while len(kacheln) % spalten: kacheln.append(np.zeros_like(kacheln[0]))
    reihen = [np.hstack(kacheln[i:i + spalten]) for i in range(0, len(kacheln), spalten)]
    return [np.vstack(reihen[i:i + zeilen]) for i in range(0, len(reihen), zeilen)]

if __name__ == '__main__':
    rid, quelle, pub, aus = sys.argv[1:5]; d = json.load(open(os.path.join(os.path.dirname(__file__), f'../src/data/{rid}.json'))); ordner = f'{pub}/{rid}'; kam = d['kamera']; os.makedirs(aus, exist_ok=True)
    with ProcessPoolExecutor(int(os.environ.get('KERNE', 4))) as p: gr = [g for s in p.map(schnitt, [(ordner, c, kam) for c in d['cuts']]) for g in s]
    gr.sort(key=lambda g: -g['gewicht']); roh = rohbilder(f'{quelle}/original.mp4', {g['c']['src'] + max(g['e'], key=lambda e: e[3] * e[4])[0] for g in gr}) if gr else {}
    for art in ('loch', 'halb'):
        teil = [g for g in gr if g['art'] == art]
        for i, b in enumerate(bogen(teil, roh, ordner, kam) if teil else []): cv2.imwrite(f'{aus}/{rid}-{art}-{i}.jpg', b, [cv2.IMWRITE_JPEG_QUALITY, 90])
        print(f'{rid}: {len(teil)} Stellen "{art}"')
