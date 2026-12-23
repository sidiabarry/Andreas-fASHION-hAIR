"""Bildlook: Haarfarbe auf das echte Stueck zuruecksetzen, entbloecken, hochskalieren.

Warum: Im Fensterlicht kippt dunkelblondes Haar in der Handykamera nach Silbergrau.
Referenz sind die Atelierfotos und Nahfilme aus dem Shop. Gesicht, Zaehne und Augen
bleiben unangetastet (kleine kuehle Flaechen werden herausgefiltert).
"""
import cv2
import numpy as np

W, H = 1080, 1920
_L = np.array([.114, .587, .299], np.float32)  # BGR

# Soll-Waerme (R minus B) je Helligkeit, gemessen an Nahfilm und Atelierfoto
_X = np.array([0, 25, 60, 100, 130, 165, 200, 230, 255], np.float32)
_Y = np.array([0, 3, 17, 30, 35, 38, 36, 29, 16], np.float32)
# Helligkeit des Haars: Das Handy belichtet auf dunkle Kleidung, das Haar wird dadurch rund eine halbe Blende zu hell.
_LX = np.array([0, 50, 90, 130, 165, 190, 210, 230, 255], np.float32)
_LY = np.array([0, 41, 69, 98, 126, 151, 176, 207, 242], np.float32)


def smooth(x, a, b):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


class Look:
    """look(bild, maske): maske = Freistellung von Person und Haarteil, damit Tuer und Wand unberuehrt bleiben."""
    def __init__(self, strength=.94, dunkel=1.0):
        self.s, self.d, self.mem = strength, dunkel, None

    def reset(self):
        self.mem = None

    @staticmethod
    def _gross(seed):
        big = cv2.morphologyEx(seed.astype(np.uint8), cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (19, 19)))
        return cv2.GaussianBlur(cv2.dilate(big, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (17, 17))).astype(np.float32), (0, 0), 5)

    def __call__(self, bgr, m=None):
        f = bgr.astype(np.float32)
        lum = f @ _L
        c = cv2.GaussianBlur(f, (0, 0), 3.2)                         # Farbe steckt im Handyvideo nur in groben Bloecken: fuer die Einordnung glaetten
        warm = c[..., 2] - c[..., 0]
        red = c[..., 2] - c[..., 1]
        # Gemessen: Haut (R-G)/(R-B) ab 0,63 aufwaerts, Haar inklusive goldenem Ansatz bis 0,57.
        haut = smooth(red, 15, 24) * smooth(red / np.maximum(warm, 8), .55, .65)
        a = np.ones_like(lum) if m is None else smooth(m.astype(np.float32) / 255, .25, .8)
        tuer = 0 if m is not None else smooth(warm, 24, 48)          # ohne Maske waere der goldene Ansatz nicht von der Tuer zu trennen
        seed = (haut < .2) & (lum > 84) & (a > .6) & (warm < 110)
        if m is None: seed &= warm < 24
        big = self._gross(seed)
        self.mem = big if self.mem is None else .5 * self.mem + .5 * big
        w = smooth(lum, 36, 76) * (1 - haut) * (1 - tuer) * a * smooth(self.mem, .08, .6) * self.s
        # Clips bleiben hell: kleine, sehr helle Punkte vom Abdunkeln ausnehmen
        clip = smooth(lum - cv2.GaussianBlur(lum, (0, 0), 9), 20, 44) * smooth(lum, 175, 215)
        L2 = lum + (np.interp(lum, _LX, _LY).astype(np.float32) - lum) * self.d * (1 - .85 * clip)
        L2 = np.clip(L2 + .26 * (lum - cv2.GaussianBlur(lum, (0, 0), 5)) * (1 - clip), 0, 255)      # Straehnen etwas klarer
        gold = np.clip(warm - 14, 0, 70)
        D = (np.interp(L2, _X, _Y).astype(np.float32) + .24 * gold) * (1 - .55 * clip)
        r = L2 + .396 * D
        tgt = np.stack([r - D, r - .505 * D, r], -1)                  # Verhaeltnis wie im Nahfilm: Taupe, nicht Oliv
        w = w[..., None]
        f = f * (1 - w) + tgt * w
        # Gesamtlook: weiche Kurve, Tiefen leicht warm, keine Aufhellung der Haut
        x = np.clip(f / 255, 0, 1)
        x = x + .034 * np.sin(2 * np.pi * (x - .5))
        x *= np.array([.985, 1.0, 1.012], np.float32)
        return np.clip(x * 255, 0, 255)


def upscale(f, w=W, h=H):
    """Klassisch (Lanczos + kantenschonende Schaerfe). Bewusst keine KI: Das Haar bleibt gefilmtes Haar."""
    g = cv2.resize(f, (w, h), interpolation=cv2.INTER_LANCZOS4)
    b1 = cv2.GaussianBlur(g, (0, 0), 1.5)
    b2 = cv2.GaussianBlur(g, (0, 0), 3.4)
    d = (g - b1) * .75 + (b1 - b2) * .38
    return np.clip(g + np.clip(d, -20, 20), 0, 255)
