"""Naturlook: Das gefilmte Bild bleibt das gefilmte Bild.

Haar:  nur ein Weissabgleich fuer das Fensterlicht, das auf das Haarteil faellt. Gerechnet wird im linearen Licht mit einem
       festen Gewinn je Farbkanal, so wie eine Kamera mit anderem Weissabgleich gefilmt haette. Jede Straehne behaelt ihren
       Helligkeitsunterschied zur Nachbarin, Glanzlichter bleiben hell. Keine Zielkurve, keine nachgezeichneten Straehnen.
       Das Farbrauschen der starken Kompression (fleckige Bloecke) wird im Haar ueber wenige Pixel gemittelt.
Raum:  bleibt der echte Raum. Fuer die Schaerfentiefe gibt es ihn zusaetzlich ohne Person aus platte.png, unscharf wie hinter
       einer offenen Blende (Klasse Raum). Dadurch faerbt die Person nie in den Hintergrund ab.
Alles: ein gemeinsamer, leichter Abgleich (weniger Lampengelb in den hellen Waenden, weiche Kontrastkurve).

Woher der Gewinn kommt: Im Mittel aller Szenen liegt das rohe Haar bei L* 67 / a* 0,6 / b* -0,5 (Fensterlicht, die Kamera
gleicht auf die Lampe ab). Das echte Stueck ist dunkelblond mit hellen Reflexen (docs/HAARFARBE-422.md). ZIEL ist dieselbe
Helligkeit mit der Farbe des echten Stuecks.

Belichtung: Das Handy belichtet auf die dunkle Kleidung, das Haarteil steht dadurch rund eine Blende zu hell im Bild (im Film
L* 61 bis 70, das echte Stueck liegt je nach Messweg bei 49 bis 55). `tiefe` nimmt deshalb nur im Haarteil die mittleren Toene
zurueck (0.5: Median im Film L* 52 bis 60). Glanzlichter und Schatten bleiben, jede Straehne behaelt ihren Abstand zur Nachbarin.
Das ist eine Belichtungskorrektur, keine Umfaerbung: gleicher Farbton, gleiche Struktur.
"""
import os
import cv2
import numpy as np
from look import Look, smooth, _L

SAUM = int(os.environ.get('SAUM', 6))  # Schritte, die die Haarmaske zur Hand hin waechst (je 2 Quellpixel); 0 = aus
ROH = (67.3, 0.6, -0.5)            # Median des rohen Haars ueber alle Szenen
ZIEL = (67.3, 5.6, 28.0)           # dieselbe Helligkeit, Farbton des echten Stuecks. b* 28 statt 25: im fertigen Film lag die Saettigung rund ein Neuntel unter dem Mittel der vier Messwege (docs/HAARFARBE-422.md)


def lin(x):
    x = np.clip(x, 0, 255) / 255
    return np.where(x <= .04045, x / 12.92, ((x + .055) / 1.055) ** 2.4).astype(np.float32)


def srgb(x):
    x = np.clip(x, 0, 1)
    return (np.where(x <= .0031308, x * 12.92, 1.055 * x ** (1 / 2.4) - .055) * 255).astype(np.float32)


def gewinn(roh=ROH, ziel=ZIEL, kraft=1.0):
    """Gewinn je Kanal (BGR, lineares Licht), der die rohe Haarfarbe auf die Zielfarbe bringt."""
    z = [roh[0], roh[1] + kraft * (ziel[1] - roh[1]), roh[2] + kraft * (ziel[2] - roh[2])]
    a, b = (cv2.cvtColor(np.float32([[v]]), cv2.COLOR_Lab2LBGR)[0, 0] for v in (roh, z))
    return (b / a).astype(np.float32)


def abgleich(f):
    """Gesamtbild: weiche Kontrastkurve, die hellen Waende etwas weniger gelb. Haut und Tiefen behalten ihre Waerme."""
    x = np.clip(f / 255, 0, 1)
    x = x + .030 * np.sin(2 * np.pi * (x - .5))
    k = smooth(x @ _L, .52, .82)[..., None]
    return np.clip(x * (1 + k * (np.float32([1.085, 1.004, .988]) - 1)), 0, 1) * 255


class Natur(Look):
    """natur(bild, maske, haar): maske = Person und Haarteil, haar = Maske des Haarteils. Danach steht in self.w das Gewicht je Pixel."""
    def __init__(self, farbe=1.0, tiefe=.5, glanz=.55, eben=.8, ruhe=5.0, **kw):
        super().__init__(**kw)
        self.g = gewinn(kraft=farbe); self.tiefe, self.glanz, self.eben, self.ruhe = tiefe, glanz, eben, ruhe
        self.dazu = None                                             # Felder "haarteil" fuer das naechste Bild (build.py setzt sie), siehe _nachtrag

    def eichen(self, bilder, masken):
        return None                                                  # fester Gewinn: nichts zu messen, nichts kann pumpen

    def _bis_zur_hand(self, hm, f, c, weit=6):
        """Die verfolgte Haarmaske endet oft einige Pixel vor einer Hand oder einem Aermel. Dazwischen bliebe ein Streifen in der rohen,
        silbrigen Haarfarbe stehen (heller Saum). Die Maske waechst deshalb bis zu 2 * weit Quellpixel, aber nur zusammenhaengend durch
        Pixel, die wie rohes Haar aussehen: hell, aber kein Glanzlicht (Nagel), ohne Rot (Haut ab a* 5, Haar neben der Hand bis 4),
        weder warm wie die Wand noch blau wie das Fell. Jede Bedingung laeuft weich aus, damit keine Kante entsteht.
        In den Feldern "haut" des Schnitts (self.streng) waechst nichts: dort liegt ein Handgelenk im Haar. SAUM=0 schaltet das Wachsen ab."""
        z = hm.astype(np.float32) / 255
        if not weit: return z
        fein = cv2.cvtColor(cv2.GaussianBlur(f, (0, 0), 1.0) / 255, cv2.COLOR_BGR2LAB); grob = cv2.cvtColor(c / 255, cv2.COLOR_BGR2LAB)[..., 1]
        L, A, B = fein[..., 0], fein[..., 1], fein[..., 2]
        wie = smooth(L, 50, 58) * (1 - smooth(L, 82, 87)) * (1 - smooth(A, 3.0, 5.0)) * (1 - smooth(grob, 3.5, 5.5)) * (1 - smooth(B, 4, 8)) * smooth(B, -14, -10)
        if self.streng is not None: wie = wie * (1 - smooth(self.streng, .02, .1))
        kern = z.copy(); ell = lambda k: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (k, k)); el = ell(5)
        for _ in range(weit): z = np.maximum(kern, np.minimum(cv2.dilate(z, el), wie))
        # Einzelne Straehnen vor schwarzem Stoff: zwischen ihnen und dem Haar liegt eine dunkle Luecke, ueber die nichts waechst. Sie blieben als
        # heller, blaeulicher Strich an der Haarkante stehen. Schmal, heller als der Stoff daneben, farblos wie rohes Haar, hoechstens 2 * weit Quellpixel entfernt.
        stoff = 1 - smooth(cv2.erode(L, ell(9)), 26, 38)
        faden = smooth(L, 34, 46) * (1 - smooth(L, 86, 92)) * (1 - smooth(A, 2.0, 4.5)) * (1 - smooth(grob, 3.5, 5.5)) * (1 - smooth(B, 2, 6)) * smooth(B, -16, -12) * stoff
        if self.streng is not None: faden = faden * (1 - smooth(self.streng, .02, .1))
        return np.maximum(z, np.minimum(cv2.dilate(kern, ell(4 * weit + 1)), faden))

    def _nachtrag(self, f):
        """Felder "haarteil" des Schnitts (self.dazu = Maske und Grenze, je Bild): gepruefte Stellen, an denen die verfolgte Haarmaske ein Stueck des
        Haarteils auslaesst, etwa die Montur mit ihren Clips zwischen den Fingern, Haar zwischen zwei Fingern oder lose Straehnen vor dem Aermel. Dort
        zaehlt zum Haar, was wie rohes Haar aussieht: farblos bis blaeulich (a* und b* unter der Grenze, sonst 4) und heller als schwarzer Stoff.
        Haut (a* ab 8), Naegel, Ring und Leder sind roetlich oder gelb und bleiben."""
        d, g = self.dazu; lab = cv2.cvtColor(cv2.GaussianBlur(f, (0, 0), 1.0) / 255, cv2.COLOR_BGR2LAB); L, A, B = lab[..., 0], lab[..., 1], lab[..., 2]
        q = smooth(L, 34, 46) * (1 - smooth(A, g - 2.5, g)) * (1 - smooth(B, g - 4, g))
        ell = lambda k: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (k, k)); nagel = cv2.morphologyEx(self._naegel(f), cv2.MORPH_CLOSE, ell(13))      # der weisse Glanz mitten auf einem Nagel gehoert zum Nagel
        return cv2.dilate(q * (1 - nagel), ell(3)) * d * (1 - nagel)

    def _naegel(self, f):
        """Fingernaegel, die in der Haarmaske liegen: hell und rosa. Sie behalten ihre Farbe. Der Kern eines Nagels ist deutlich rosa (a* ab 9), von dort
        aus gilt die Ausnahme bis zu seinem Rand und Glanzlicht (a* ab 5). Haar ist so hell nie so rosa; vom Lampenlicht roetliches Haar ist zugleich gelb."""
        lab = cv2.cvtColor(cv2.GaussianBlur(f, (0, 0), 1.2) / 255, cv2.COLOR_BGR2LAB); L, A, rosa = lab[..., 0], lab[..., 1], lab[..., 1] - .5 * lab[..., 2]
        hell = smooth(L, 68, 76); ell = lambda k: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (k, k))
        kern = cv2.morphologyEx(hell * smooth(A, 8.5, 10.5) * smooth(rosa, 6, 8.5), cv2.MORPH_OPEN, ell(5)); rand = hell * smooth(A, 4, 6.5) * smooth(rosa, 2.5, 5)
        return cv2.dilate(np.minimum(cv2.dilate(kern, ell(13)), rand), ell(3))

    def __call__(self, bgr, m=None, haar=None, bild=None):
        """bgr = rohes Bild in Quellgroesse (daran haengen die Masken). bild = dasselbe Bild, wie es gezeigt wird: entblockt oder
        hochgerechnet (dann groesser). Gewichte und Farbstich werden in Quellgroesse bestimmt, die Farbe wird in der Groesse von bild gerechnet."""
        f = bgr.astype(np.float32); d = f if bild is None else bild.astype(np.float32)
        gross = d.shape[:2] != f.shape[:2]; hw = (d.shape[1], d.shape[0]); kl = (f.shape[1], f.shape[0])
        lum, c, haut, tuer, a, big = self._haar(f, m, haar)
        self.mem = big if self.mem is None else .5 * self.mem + .5 * big
        gr = smooth(self.mem, .08, .6); gr = gr if self.dazu is None else np.maximum(gr, self.dazu[0])      # gross genug fuer Haar; in geprueften Feldern zaehlt auch ein schmaler Streifen
        w = smooth(lum, 30, 70) * (1 - haut) * (1 - tuer) * a * gr * self.s
        if haar is not None:
            hm = self._bis_zur_hand(cv2.dilate(haar, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7))), f, c, SAUM)
            if self.dazu is not None: hm = np.maximum(hm, self._nachtrag(f))
            w = w * smooth(cv2.GaussianBlur(hm, (0, 0), 1.6), .15, .7)
        w = w * (1 - self._naegel(f)); self.w = w
        if gross: w = np.clip(cv2.resize(w, hw, interpolation=cv2.INTER_CUBIC), 0, 1)
        x = abgleich(d)
        k = np.clip(d / 255, 0, 1); k = (k + .030 * np.sin(2 * np.pi * (k - .5))) * 255                # Haar: nur die Kontrastkurve
        if self.eben:                                                                                  # Mischlicht: oben Lampe, unten Fenster. Den grossflaechigen Farbstich im Haar angleichen,
            q = cv2.cvtColor((cv2.resize(k, kl, interpolation=cv2.INTER_AREA) if gross else k) / 255, cv2.COLOR_BGR2LAB)   # die Unterschiede von Straehne zu Straehne bleiben
            e = self.w * smooth(q[..., 0], 30, 55); s = 24; n = cv2.GaussianBlur(e, (0, 0), s) + 1e-3; t = self.eben * smooth(n, .04, .3)
            st = np.dstack([t * (cv2.GaussianBlur(q[..., i] * e, (0, 0), s) / n - ROH[i]) for i in (1, 2)])          # der Stich ist grossflaechig: in Quellgroesse messen
            lab = cv2.cvtColor(k / 255, cv2.COLOR_BGR2LAB); lab[..., 1:] -= cv2.resize(st, hw, interpolation=cv2.INTER_LINEAR) if gross else st
            if self.ruhe:                                                                              # Farbrauschen der Kompression: fleckige Bloecke (oliv neben gold). Im Haar die Farbe ueber
                r = self.ruhe * d.shape[1] / f.shape[1]; n = cv2.GaussianBlur(w, (0, 0), r) + 1e-3   # ruhe Quellpixel mitteln; die Helligkeit jeder Straehne bleibt unangetastet
                for i in (1, 2): lab[..., i] += w * (cv2.GaussianBlur(lab[..., i] * w, (0, 0), r) / n - lab[..., i])
            k = np.clip(cv2.cvtColor(lab, cv2.COLOR_LAB2BGR), 0, 1) * 255
        h = lin(k); Y = h @ _L
        voll = 1 - self.glanz * smooth(Y, .62, .97)                                                  # Glanzlichter: weniger Farbe, sie zeigen das Licht
        mitte = smooth(Y, .05, .22) * (1 - smooth(Y, .5, .9))                                        # mittlere Toene etwas tiefer, Glanz und Schatten bleiben
        h = h * (1 + (self.g - 1) * voll[..., None]) * (1 - self.tiefe * mitte)[..., None]
        self.ab = None
        return np.clip(x * (1 - w[..., None]) + srgb(h) * w[..., None], 0, 255)


class Raum:
    """Der leere Raum aus platte.png, unscharf wie hinter einer offenen Blende. radius in Quellpixeln."""
    def __init__(self, platte, radius=5.0):
        P = cv2.imread(platte, -1).astype(np.float32); w = (P[..., 3] > 0).astype(np.float32); p = P[..., :3] * w[..., None]
        self.klar, self.v = P[..., :3], w > 0
        for s in (4, 12, 36, 110):                                   # nie frei gesehene Stellen liegen immer hinter Andrea: aus der Umgebung fuellen
            nb, nw = cv2.GaussianBlur(p, (0, 0), s), cv2.GaussianBlur(w, (0, 0), s); neu = (w < .5) & (nw > .04)
            p[neu] = nb[neu] / nw[neu][:, None]; w[neu] = 1
        self.voll = p
        r = int(np.ceil(radius)); yy, xx = np.mgrid[-r:r + 1, -r:r + 1]; k = np.clip(radius + .5 - np.hypot(xx, yy), 0, 1).astype(np.float32)
        b = cv2.filter2D(lin(p), -1, k / k.sum(), borderType=cv2.BORDER_REPLICATE)                   # Scheibe im linearen Licht: Unschaerfe eines Objektivs
        self.b = cv2.GaussianBlur(b, (0, 0), max(.6, radius * .22))

    def licht(self, f, m):
        """Wie hell die Kamera den Raum in diesem Bild belichtet hat (je Kanal), gemessen am freien Hintergrund."""
        frei = self.v & (cv2.dilate(m, np.ones((15, 15), np.uint8)) < 8)
        if frei.sum() < 3000: return np.ones(3, np.float32)
        return np.array([np.median(lin(f[..., k][frei]) / (lin(self.klar[..., k][frei]) + .004)) for k in range(3)], np.float32)

    def __call__(self, g):
        return abgleich(srgb(self.b * g))
