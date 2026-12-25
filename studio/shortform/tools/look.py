"""Bildlook: Haarfarbe auf das echte Stueck zuruecksetzen, entbloecken, hochskalieren.

Warum: Im Fensterlicht kippt dunkelblondes Haar in der Handykamera nach Silbergrau (gemessen b* -1,6 statt rund +20).
Zielkurve ZIEL: CIELAB (D65), zusammengefuehrt aus vier Messwegen (Atelierfotos, Nahfilm ohne Fensterglanz, Nahfilm und
Handyvideo ueber die Montur als gemeinsame Referenz), siehe docs/HAARFARBE-422.md. Unsicherheit rund 3 Einheiten b*.
Eine Kamera misst drei Farben, kein Spektrum: genauer wird es nur mit Graukarte oder Spektralfotometer.
Gesicht, Zaehne, Augen und Clips bleiben unangetastet.
"""
import cv2
import numpy as np

W, H = 1080, 1920
_L = np.array([.114, .587, .299], np.float32)  # BGR

# b* 21 bei L* 49 ist das Mittel aus gewichtetem Mittelwert (20,2) und Median (21,5) der vier Wege. Der Verlauf ueber die
# Helligkeit folgt dem Foto: dort faellt neutrales Licht aufs Haar, im Nahfilm sind die Lichter vom Fenster blau ueberzogen.
#        L*    a*    b*
ZIEL = [(0, 0.0, 0.0), (10, 4.0, 9.5), (20, 6.4, 17.5), (33, 6.6, 21.4), (42, 5.6, 21.3), (49, 4.8, 21.0), (55, 4.3, 20.6), (65, 3.3, 18.6), (75, 2.4, 15.0), (85, 1.5, 9.8), (93, .7, 5.0), (100, 0, 0)]
_ZL, _ZA, _ZB = (np.array(v, np.float32) for v in zip(*ZIEL))
# Helligkeit: Das Handy belichtet auf dunkle Kleidung, das Haar wird dadurch zu hell und zu flach.
MITTE = 70.0                                                            # rohes L* der Laengen im Mittel aller Szenen
_VON = np.array([0, 30, 53.4, 62.1, 70.1, 78.3, 86.1, 92, 96, 100], np.float32)
_NACH = np.array([0, 21, 37.6, 44.6, 50.8, 58.2, 68.5, 79, 88, 98], np.float32)
_KN = np.linspace(-10, 110, 1201).astype(np.float32)


def _lut(x, fx, fy):
    t = np.interp(_KN, fx, fy).astype(np.float32); t = cv2.GaussianBlur(t[None], (0, 0), 14, borderType=cv2.BORDER_REPLICATE)[0]        # weiche Knicke, sonst Farbstufen
    i = np.clip((x + 10) * 10, 0, 1199.99); k = i.astype(np.int32); q = i - k
    return t[k] * (1 - q) + t[k + 1] * q


def smooth(x, a, b):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


class Look:
    """look(bild, maske): maske = Freistellung von Person und Haarteil, damit Tuer und Wand unberuehrt bleiben.
    eichen(bilder, masken) vorab: misst die Haarhelligkeit der ganzen Szene, damit das Teil in jeder Einstellung gleich hell wirkt."""
    def __init__(self, strength=.97, ausgleich=.8):
        self.s, self.k, self.streng, self.hand = strength, ausgleich, None, None
        self.reset()

    def reset(self):
        self.mem, self.l0, self.n = None, None, 0

    @staticmethod
    def _gross(seed):
        big = cv2.morphologyEx(seed.astype(np.uint8), cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (19, 19)))
        return cv2.GaussianBlur(cv2.dilate(big, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (17, 17))).astype(np.float32), (0, 0), 5)

    def _haar(self, f, m, haar=None):
        lum = f @ _L
        c = cv2.GaussianBlur(f, (0, 0), 3.2)                         # Farbe steckt im Handyvideo nur in groben Bloecken: fuer die Einordnung glaetten
        warm = c[..., 2] - c[..., 0]
        red = c[..., 2] - c[..., 1]
        # Gemessen: Haut (R-G)/(R-B) ab 0,63 aufwaerts, Haar inklusive goldenem Ansatz bis 0,57.
        haut = smooth(red, 15, 24) * smooth(red / np.maximum(warm, 8), .55, .65)
        if haar is not None:
            # Im Schatten nimmt das Haar das Rosa der Umgebung an und erfuellt die Regel oben. In der Haarmaske entscheidet deshalb a*:
            # gemessen in 12 Szenen, Haut ab 10,7 (10. Perzentil), roetliches Haar 5,5 bis 7,5 (Median je Szene bis 7,9).
            rot = cv2.cvtColor(c / 255, cv2.COLOR_BGR2LAB)[..., 1]; drin = smooth(cv2.GaussianBlur(haar.astype(np.float32) / 255, (0, 0), 1.2), .4, .7)
            haut = haut * (1 - drin * (1 - smooth(rot, 8.6, 11.4)))
            self.hand = None if self.streng is None else self.streng * smooth(rot, 4.6, 6.8)      # Felder, in denen ein Handgelenk in der Haarmaske liegt: dort ist das Haar kuehl (a* bis 4)
            if self.hand is not None: haut = np.maximum(haut, self.hand)
        a = np.ones_like(lum) if m is None else smooth(m.astype(np.float32) / 255, .25, .8)
        tuer = 0 if m is not None else smooth(warm, 24, 48)          # ohne Maske waere der goldene Ansatz nicht von der Tuer zu trennen
        seed = (haut < .2) & (lum > 84) & (a > .6) & (warm < 110)
        if m is None: seed &= warm < 24
        return lum, c, haut, tuer, a, self._gross(seed)

    def eichen(self, bilder, masken):
        """Median der rohen Haarhelligkeit je Bild, ueber rund eine halbe Sekunde geglaettet."""
        l0 = []
        for f, m in zip(bilder, masken):
            f = f.astype(np.float32); lum, c, haut, tuer, a, big = self._haar(f, m)
            q = (big > .75) & (haut < .1) & (a > .9) & (c[..., 2] - c[..., 0] < 26)              # nur Laengen, nicht der goldene Ansatz
            L = cv2.cvtColor((f / 255)[::2, ::2], cv2.COLOR_BGR2LAB)[..., 0][q[::2, ::2]]
            l0.append(np.median(L) if len(L) > 250 else np.nan)
        l0 = np.array(l0, np.float32); ok = np.isfinite(l0)
        if ok.sum() == 0: self.l0 = np.full(len(l0), MITTE, np.float32); return self.l0
        l0 = np.interp(np.arange(len(l0)), np.where(ok)[0], l0[ok]).astype(np.float32); p = 24
        self.l0 = cv2.GaussianBlur(np.pad(l0, p, mode='edge')[None], (0, 0), 9)[0][p:-p]; self.n = 0
        return self.l0

    def __call__(self, bgr, m=None, haar=None):
        """haar = Maske des Haarteils (0..255), falls vorhanden: dann wird nur dort gefaerbt. Danach steht in self.w das Gewicht je Pixel."""
        f = bgr.astype(np.float32)
        lum, c, haut, tuer, a, big = self._haar(f, m, haar)
        self.mem = big if self.mem is None else .5 * self.mem + .5 * big
        w = smooth(lum, 36, 76) * (1 - haut) * (1 - tuer) * a * smooth(self.mem, .08, .6) * self.s
        if haar is not None: w = w * smooth(cv2.GaussianBlur(cv2.dilate(haar, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7))).astype(np.float32) / 255, (0, 0), 1.6), .15, .7)
        # Clips bleiben hell: kleine, sehr helle Punkte vom Abdunkeln ausnehmen
        clip = smooth(lum - cv2.GaussianBlur(lum, (0, 0), 9), 20, 44) * smooth(lum, 175, 215)
        lab = cv2.cvtColor(f / 255, cv2.COLOR_BGR2LAB); L = lab[..., 0]; cl = cv2.cvtColor(c / 255, cv2.COLOR_BGR2LAB)
        l0 = MITTE if self.l0 is None else float(self.l0[min(self.n, len(self.l0) - 1)]); self.n += 1
        g = ((MITTE + 16) / (l0 + 16)) ** self.k                     # Belichtungsabgleich der Szene (in L* genaehert linear im Licht)
        Ln = (L + 16) * g - 16
        L2 = _lut(Ln, _VON, _NACH); L2 = L + (L2 - L) * (1 - .85 * clip)
        # Farbe kommt aus der Zielkurve; vom Rohbild bleibt nur ein Hauch der Waerme am Ansatz
        gold = np.clip(cl[..., 2] - 6, 0, 24)
        t = 1 - .55 * clip
        A2 = (_lut(L2, _ZL, _ZA) + .05 * gold) * t; B2 = (_lut(L2, _ZL, _ZB) + .10 * gold) * t
        tgt = np.clip(cv2.cvtColor(np.dstack([L2, A2, B2]).astype(np.float32), cv2.COLOR_LAB2BGR), 0, 1) * 255
        # Gesamtlook fuer alles ausser dem Haar: weiche Kurve, Tiefen leicht warm, keine Aufhellung der Haut
        x = np.clip(f / 255, 0, 1)
        x = x + .034 * np.sin(2 * np.pi * (x - .5))
        x = x * np.array([.985, 1.0, 1.012], np.float32) * 255
        self.w = w * (1 - .8 * clip); self.ab = lab[..., 1:]; w = w[..., None]
        return np.clip(x * (1 - w) + tgt * w, 0, 255)


# Aus den Atelierfotos im Massstab des Videos gemessen: Straehnenkontrast L* 6 bis 8 (Video nach der Korrektur rund 3);
# je Einheit L* heller verliert eine Straehne 0,13 a* und 0,10 b*. Dunkle Straehnen sind also karamellig, helle blass.
def weit(x, s, q=4):
    """Grosse Unschaerfe auf einem Viertel der Aufloesung: gleiches Ergebnis, ein Bruchteil der Zeit."""
    h, b = x.shape[:2]; k = cv2.resize(x, ((b + q - 1) // q, (h + q - 1) // q), interpolation=cv2.INTER_AREA)
    return cv2.resize(cv2.GaussianBlur(k, (0, 0), s / q), (b, h), interpolation=cv2.INTER_LINEAR)


def straehnen(O, w, ab=None, kraft=1.5, lang=15, da=-.13, db=-.10, farbe=4.4):
    """Holt die Straehnen aus dem hochskalierten Bild zurueck: mittelt entlang der Haarrichtung (nimmt Kompressionsbloecke weg)
    und staerkt den Kontrast quer dazu. Es entsteht nichts, was nicht im Bild steckt.
    ab = rohe Farbkanaele: goldene und aschige Straehnen ueberleben im Handyvideo nur mit rund einem Viertel ihres Unterschieds, das wird zurueckgerechnet."""
    if w.max() < .05: return O
    W2 = cv2.resize(w, (O.shape[1], O.shape[0]), interpolation=cv2.INTER_LINEAR)
    ys, xs = np.where(W2 > .02); y0, y1, x0, x1 = max(0, ys.min() - 24), ys.max() + 24, max(0, xs.min() - 24), xs.max() + 24
    o = O[y0:y1, x0:x1]; q = W2[y0:y1, x0:x1]
    lab = cv2.cvtColor(o.astype(np.float32) / 255, cv2.COLOR_BGR2LAB); L = lab[..., 0]
    k = cv2.resize(cv2.GaussianBlur(L, (0, 0), 2.2), None, fx=.5, fy=.5, interpolation=cv2.INTER_AREA)         # Haarrichtung aus dem Strukturtensor
    gx, gy = cv2.Sobel(k, cv2.CV_32F, 1, 0, ksize=3), cv2.Sobel(k, cv2.CV_32F, 0, 1, ksize=3)
    gw = cv2.resize(q, (k.shape[1], k.shape[0]), interpolation=cv2.INTER_AREA)
    J = [cv2.GaussianBlur(v * gw, (0, 0), 7) for v in (gx * gx, gy * gy, gx * gy)]
    th = .5 * np.arctan2(2 * J[2], J[0] - J[1]) + np.pi / 2
    koh = np.sqrt((J[0] - J[1]) ** 2 + 4 * J[2] ** 2) / (J[0] + J[1] + 1e-3)                                    # 1 = klare Richtung
    c2, s2, koh = (cv2.resize(cv2.GaussianBlur(v, (0, 0), 2), (L.shape[1], L.shape[0]), interpolation=cv2.INTER_LINEAR) for v in (np.cos(2 * th), np.sin(2 * th), koh))
    th = .5 * np.arctan2(s2, c2); vx, vy = np.cos(th).astype(np.float32), np.sin(th).astype(np.float32)
    band = cv2.GaussianBlur(L, (0, 0), .9) - weit(L, 9)
    yy, xx = np.mgrid[0:L.shape[0], 0:L.shape[1]].astype(np.float32); summe, n = np.zeros_like(L), 0
    for t in np.linspace(-lang, lang, 11).tolist():
        g = float(np.exp(-(t / (.62 * lang)) ** 2)); summe += g * cv2.remap(band, xx + vx * t, yy + vy * t, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE); n += g
    zug = summe / n; d = zug * smooth(koh, .25, .7)
    d = kraft * 9 * np.tanh(d / 9) * q
    L2 = np.clip(L + d, 0, 97); quer = (L + d) - weit(L, 9)
    A2, B2 = lab[..., 1] + da * quer * q, lab[..., 2] + db * quer * q
    if ab is not None:
        # die Farbe ist im Video ohnehin grob: auf halber Aufloesung entlang der Haarrichtung sammeln
        hb, hh = (L.shape[1] + 1) // 2, (L.shape[0] + 1) // 2; halb = lambda x, i=cv2.INTER_AREA: cv2.resize(x, (hb, hh), interpolation=i)
        r = halb(cv2.resize(ab, (O.shape[1], O.shape[0]), interpolation=cv2.INTER_CUBIC)[y0:y1, x0:x1]); e = halb(q)[..., None]; er = np.dstack([r * e, e])
        g1, g2 = cv2.GaussianBlur(er, (0, 0), 1.5), weit(er, 10, 2); r = g1[..., :2] / (g1[..., 2:] + .02) - g2[..., :2] / (g2[..., 2:] + .02)
        th2 = .5 * np.arctan2(halb(s2), halb(c2)); ux, uy = np.cos(th2).astype(np.float32), np.sin(th2).astype(np.float32); y2, x2 = np.mgrid[0:hh, 0:hb].astype(np.float32); su, n = np.zeros_like(r), 0
        for t in np.linspace(-18, 18, 9).tolist():
            g = float(np.exp(-(t / 12) ** 2)); su += g * cv2.remap(r, x2 + ux * t, y2 + uy * t, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE); n += g
        su = cv2.resize(su, (L.shape[1], L.shape[0]), interpolation=cv2.INTER_LINEAR)
        gold = .37 * su[..., 0] / n + .93 * su[..., 1] / n                # nur die Achse aschig <-> golden (Atelierfoto: 0,8/20 bis 5,2/31), rosa-gruene Abweichung ist Kompressionsrauschen
        gold = farbe * gold; gold = np.where(gold > 0, 10 * np.tanh(gold / 10), 4.5 * np.tanh(gold / 4.5)) * smooth(koh, .25, .7) * q      # Grenzen = 5. und 95. Perzentil im Atelierfoto
        A2 = A2 + .40 * gold; B2 = B2 + gold
    rand = 1 - smooth(cv2.GaussianBlur(q, (0, 0), 5), .5, .92)          # Mischpixel an der Haarkante: weniger Farbe, sonst entsteht ein Bernsteinrand
    A2 = A2 * (1 - .45 * rand); B2 = B2 * (1 - .35 * rand)
    lab2 = np.dstack([L2, A2, B2]).astype(np.float32)
    aus = np.clip(cv2.cvtColor(lab2, cv2.COLOR_LAB2BGR), 0, 1) * 255; O = O.copy(); e = q[..., None]
    O[y0:y1, x0:x1] = o * (1 - e) + aus * e
    return O


def scharf(g, a=.8, b=.3, kern=1.5):
    """Zurueckhaltende Schaerfe fuer ein schon sauberes (hochgerechnetes) Bild: Kanten bekommen mehr Kontrast.
    a = feiner Anteil, b = mittlerer Anteil, kern = Schwelle in Tonwertstufen: Unterschiede darunter (Reste von Blockstufen, Rauschen)
    werden nicht verstaerkt. Mehr als 13 Stufen kommen an keiner Stelle dazu, damit keine hellen Saeume entstehen."""
    if not a and not b: return g
    b1 = cv2.GaussianBlur(g, (0, 0), 1.5); b2 = cv2.GaussianBlur(g, (0, 0), 3.4)
    d = (g - b1) * a + (b1 - b2) * b; d = np.sign(d) * np.maximum(np.abs(d) - kern, 0)
    return np.clip(g + np.clip(d, -13, 13), 0, 255)


def upscale(f, w=W, h=H):
    """Klassisch (Lanczos + zurueckhaltende Schaerfe). Bewusst keine KI: Das Haar bleibt gefilmtes Haar.
    Mehr Schaerfe macht aus der komprimierten Quelle ein gemaltes Bild mit hellen Saeumen; die fehlende Feinheit traegt das Korn im Master."""
    g = cv2.resize(f, (w, h), interpolation=cv2.INTER_LANCZOS4)
    b1 = cv2.GaussianBlur(g, (0, 0), 1.5)
    b2 = cv2.GaussianBlur(g, (0, 0), 3.4)
    d = (g - b1) * .48 + (b1 - b2) * .27
    return np.clip(g + np.clip(d, -13, 13), 0, 255)
