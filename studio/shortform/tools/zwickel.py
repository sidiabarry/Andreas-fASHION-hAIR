"""Zimmerreste in Armbeugen: kleine helle Flecken, die weder Haut, Haar noch Kleidung sind.
Kalt (Fell, Sideboard): grau bis blau, faellt am linken und rechten Rand immer weg, dazwischen nur, wenn der Fleck an schon entfernten Raum grenzt (sonst waere es Logo oder Schnalle).
Beige (Wand, Tuer): sieht aus wie Haut im Fensterlicht, deshalb nur in den Feldern "zwickel": [[x0,y0,x1,y1], ...] des Schnitts und nur als kleiner Fleck ohne Kontakt zur Haut."""
import cv2, numpy as np
el = lambda k: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (k, k))
glatt = lambda x, a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))

def reste(f, a, haar, zone, felder=()):
    """f Bild, a Deckkraft 0..1, haar Maske 0..255. Gibt die Maske der Reste zurueck (0/1)."""
    g = cv2.GaussianBlur(f.astype(np.float32), (0, 0), 1.6); lum = g @ np.array([.114, .587, .299], np.float32); rot = g[..., 2] - g[..., 1]
    hell = (a > .25) & (lum > 72) & (cv2.dilate(haar, el(9)) < 70); haut = (rot > 24) & (lum > 60); W = a.shape[1]; aus = np.zeros(a.shape, np.uint8)
    feld = np.zeros(a.shape, np.uint8)
    for x0, y0, x1, y1 in felder: feld[y0:y1, x0:x1] = 1
    for art, maske in (('kalt', hell & zone & (rot < 9)), ('beige', hell & (feld > 0) & (rot < 38))):
        n, lab, st, mi = cv2.connectedComponentsWithStats(cv2.morphologyEx(maske.astype(np.uint8), cv2.MORPH_OPEN, el(3)), connectivity=8)
        for i in range(1, n):
            x, y, b, h, ar = st[i]
            if ar < 24 or (art == 'beige' and ar > 2600): continue
            y0, y1, x0, x1 = max(0, y - 8), y + b * 0 + h + 8, max(0, x - 8), x + b + 8; q = (lab[y0:y1, x0:x1] == i).astype(np.uint8); ring = (cv2.dilate(q, el(9)) > 0) & (q == 0)
            weg, hr = (a[y0:y1, x0:x1][ring] < .3).mean(), haut[y0:y1, x0:x1][ring].mean()
            if art == 'kalt': ok = hr < .35 and (mi[i][0] < 128 or (mi[i][0] > 424 and mi[i][1] > 790) or weg > .2)      # rechts oben haengt der Schuerzentraeger im Licht
            else: ok = hr < .3
            if ok: aus[y0:y1, x0:x1] |= q
    return aus

def loecher(a, lum, gross=260):
    """Kleine, ganz von dunklem Stoff umschlossene Loecher sind Fehler der Freistellung (Haare vor dem Aermel, Falten): zu."""
    n, lab, st, _ = cv2.connectedComponentsWithStats((a < .5).astype(np.uint8), connectivity=4); z = np.zeros(a.shape, np.uint8)
    for i in range(1, n):
        x, y, b, h, ar = st[i]
        if not 3 < ar < gross: continue
        y0, y1, x0, x1 = max(0, y - 8), y + h + 8, max(0, x - 8), x + b + 8; q = (lab[y0:y1, x0:x1] == i).astype(np.uint8); ring = (cv2.dilate(q, el(13)) > 0) & (cv2.dilate(q, el(5)) == 0)
        if (lum[y0:y1, x0:x1][ring] < 78).mean() > .72 or ar < 60 and lum[y0:y1, x0:x1][q > 0].mean() < 125: z[y0:y1, x0:x1] |= q
    return np.maximum(a, glatt(cv2.GaussianBlur(cv2.dilate(z, el(7)).astype(np.float32), (0, 0), 1.2), .2, .6)).astype(np.float32) if z.any() else a

def weg(f, a, haar, frei, c, k=0):
    """Reste entfernen. Weitere Felder je Schnitt, [x0,y0,x1,y1,von,bis,wert] in Quellpixeln und Bildern des Schnitts (von, bis, wert duerfen fehlen):
    "stoff" = verwischter schwarzer Aermel: Dunkles wird voll deckend, Haut bleibt, alles andere faellt weg. Wert: Luecken bis zu dieser Breite schliessen.
    "hell"  = Luecke zum Zimmer: alles, was heller ist als wert (66 = heller als schwarzer Stoff), faellt weg.   "weg" = faellt ganz weg.   "fest" = immer deckend (Logo auf der Schuerze).
    "schutz" = hier sucht die Automatik keine Reste (einzelne Haare oder Lichtflecken auf dem Aermel)."""
    r = reste(f, a, haar, frei.zone, c.get('zwickel', ())); g = cv2.GaussianBlur(f.astype(np.float32), (0, 0), 1.6); lum = g @ np.array([.114, .587, .299], np.float32)
    felder = lambda name, wert=0: [(slice(y0, y1), slice(x0, x1), z[2] if len(z) > 2 else wert) for x0, y0, x1, y1, *z in c.get(name, ()) if not z or z[0] <= k <= z[1]]
    kein = (cv2.dilate(haar, el(3)) < 90).astype(np.uint8)
    for ys, xs, _ in felder('schutz'): r[ys, xs] = 0
    for ys, xs, w in felder('hell', 66): r[ys, xs] |= (lum[ys, xs] > w).astype(np.uint8) & kein[ys, xs]
    for ys, xs, _ in felder('weg'): r[ys, xs] |= kein[ys, xs]
    if r.any(): a = (a * (1 - glatt(cv2.GaussianBlur(cv2.dilate(r, el(7)).astype(np.float32), (0, 0), 1.3), .2, .7))).astype(np.float32)
    for ys, xs, zu in felder('stoff', 9):
        m = np.zeros(a.shape, np.uint8); m[ys, xs] = 1; w = cv2.GaussianBlur(m.astype(np.float32), (0, 0), 2.5); m = cv2.dilate(m, np.ones((41, 41), np.uint8))      # breiter rechnen, weich einblenden: keine Kante am Feldrand
        haut = glatt(cv2.GaussianBlur(cv2.morphologyEx(((g[..., 2] - g[..., 1] > 19) & (lum > 55)).astype(np.uint8), cv2.MORPH_OPEN, el(5)).astype(np.float32), (0, 0), 1.2), .3, .7)
        z = cv2.morphologyEx(((m > 0) & ((lum < 74) | (haut > .5) & (a > .5))).astype(np.uint8), cv2.MORPH_OPEN, el(7)) | (haar > 90).astype(np.uint8)      # Haar zaehlt mit, sonst bleibt an der Haarkante ein heller Spalt
        z = cv2.morphologyEx(z, cv2.MORPH_CLOSE, el(zu)) & m
        voll = np.maximum(glatt(cv2.GaussianBlur(z.astype(np.float32), (0, 0), 1.5), .25, .75), a * haut)
        a = np.where(haar < 90, a * (1 - w) + voll * w, a).astype(np.float32)
    for ys, xs, _ in felder('fest'):
        m = np.zeros(a.shape, np.float32); m[ys, xs] = 1; a = np.maximum(a, glatt(cv2.GaussianBlur(m, (0, 0), 3), .5, .9)).astype(np.float32)
    return loecher(a, lum)
