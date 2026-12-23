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

def weg(f, a, haar, frei, c, k=0):
    """Reste entfernen. Weitere Felder je Schnitt, [x0,y0,x1,y1,von,bis] in Quellpixeln und Bildern des Schnitts:
    "raum"  = Luecke im Arm: dort faellt weg, was dem leeren Zimmer gleicht.   "stoff" = verwischter schwarzer Aermel: dort wird Dunkles vor hellem Raum voll deckend."""
    r = reste(f, a, haar, frei.zone, c.get('zwickel', ())); g = cv2.GaussianBlur(f.astype(np.float32), (0, 0), 1.6); lum = g @ np.array([.114, .587, .299], np.float32)
    def teil(name):
        m = np.zeros(a.shape, np.uint8)
        for x0, y0, x1, y1, von, bis in c.get(name, ()):
            if von <= k <= bis: m[y0:y1, x0:x1] = 1
        return m
    m = teil('raum')
    if m.any():
        d = np.abs(g - cv2.GaussianBlur(frei.p, (0, 0), 1.6)).max(-1); z = ((m > 0) & frei.v & (cv2.GaussianBlur(d, (0, 0), 1.5) < 34) & (lum > 42) & (cv2.dilate(haar, el(5)) < 90)).astype(np.uint8)
        r |= cv2.morphologyEx(cv2.morphologyEx(z, cv2.MORPH_OPEN, el(3)), cv2.MORPH_CLOSE, el(9)) & (cv2.dilate(haar, el(5)) < 90).astype(np.uint8)
    if r.any(): a = (a * (1 - glatt(cv2.GaussianBlur(cv2.dilate(r, el(7)).astype(np.float32), (0, 0), 1.3), .2, .7))).astype(np.float32)
    m = teil('stoff')
    if m.any():
        z = ((m > 0) & (lum < 74)).astype(np.uint8); z = cv2.morphologyEx(cv2.morphologyEx(z, cv2.MORPH_OPEN, el(7)), cv2.MORPH_CLOSE, el(15))
        rand = cv2.GaussianBlur(m.astype(np.float32), (0, 0), 2); voll = glatt(cv2.GaussianBlur(z.astype(np.float32), (0, 0), 1.5), .25, .75)
        a = np.where((m > 0) & (haar < 90), voll, a).astype(np.float32) if rand.any() else a
    return a
