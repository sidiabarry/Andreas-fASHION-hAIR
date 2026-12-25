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
je Szene L* 59 bis 79, das echte Stueck liegt je nach Messweg bei 48 bis 55). `tiefe` nimmt deshalb nur im Haarteil die mittleren Toene
zurueck (0.5: Median im fertigen Film L* 53). Glanzlichter und Schatten bleiben, jede Straehne behaelt ihren Abstand zur Nachbarin.
Das ist eine Belichtungskorrektur, keine Umfaerbung: gleicher Farbton, gleiche Struktur.
"""
import os
import cv2
import numpy as np
from look import Look, smooth, _L

SAUM = int(os.environ.get('SAUM', 6))  # Schritte, die die Haarmaske zur Hand hin waechst (je 2 Quellpixel); 0 = aus
RAND = int(os.environ.get('RAND', 1))  # Haarrand vor Haut nach der Helligkeit faerben (Natur._hautrand); 0 = aus
LAMPE = float(os.environ.get('LAMPE', .8))       # Feld "lampe": Anteil des gelben Lampenstichs, der herausgerechnet wird. Bei 0.8 gleicht das Haar dem Stueck direkt darunter, bei 1 kippt es ins Olive
ROH = (67.3, 0.6, -0.5)            # fester Bezugswert: rohes Haar im Fensterlicht. Der Median ueber alle Szenen liegt bei 67.4, -0.6, -1.1, die Abweichung ist kleiner als die Unsicherheit der Messwege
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
    """Gesamtbild: weiche Kontrastkurve, die hellen Waende etwas weniger gelb. Kuehler wird nur, was hell und zugleich gelblich ist (Gruen ueber Blau),
    also Lampenlicht auf der Wand. Helle Haut, Naegel, Zaehne und das weisse Fell behalten ihre Farbe: Ohne diese Bedingung wurden Handflaechen fliederfarben."""
    x = np.clip(f / 255, 0, 1)
    x = x + .030 * np.sin(2 * np.pi * (x - .5))
    k = (smooth(x @ _L, .52, .82) * smooth(x[..., 1] - x[..., 0], .02, .11))[..., None]
    return np.clip(x * (1 + k * (np.float32([1.085, 1.004, .988]) - 1)), 0, 1) * 255


class Natur(Look):
    """natur(bild, maske, haar): maske = Person und Haarteil, haar = Maske des Haarteils. Danach steht in self.w das Gewicht je Pixel."""
    def __init__(self, farbe=1.0, tiefe=.5, glanz=.55, eben=.8, ruhe=5.0, **kw):
        super().__init__(**kw)
        self.g = gewinn(kraft=farbe); self.tiefe, self.glanz, self.eben, self.ruhe = tiefe, glanz, eben, ruhe
        self.montur = self.lauf = self.lampe = self.wand = None      # Felder "montur", "verlauf", "lampe" und wanderndes "ohne", ebenso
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
        blass = self._blasse_haut(hm, L, A, B); wie = wie * (1 - (blass if self.montur is None else blass * (1 - self.montur)))
        if self.streng is not None: wie = wie * (1 - smooth(self.streng, .02, .1))
        kern = z.copy(); ell = lambda k: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (k, k)); el = ell(5)
        for _ in range(weit): z = np.maximum(kern, np.minimum(cv2.dilate(z, el), wie))
        # Einzelne Straehnen vor schwarzem Stoff: zwischen ihnen und dem Haar liegt eine dunkle Luecke, ueber die nichts waechst. Sie blieben als
        # heller, blaeulicher Strich an der Haarkante stehen. Schmal, heller als der Stoff daneben, farblos wie rohes Haar, hoechstens 2 * weit Quellpixel entfernt.
        stoff = 1 - smooth(cv2.erode(L, ell(9)), 26, 38)
        faden = smooth(L, 34, 46) * (1 - smooth(L, 86, 92)) * (1 - smooth(A, 2.0, 4.5)) * (1 - smooth(grob, 3.5, 5.5)) * (1 - smooth(B, 2, 6)) * smooth(B, -16, -12) * stoff
        if self.streng is not None: faden = faden * (1 - smooth(self.streng, .02, .1))
        return np.maximum(z, np.minimum(cv2.dilate(kern, ell(4 * weit + 1)), faden))

    def _blasse_haut(self, hm, L, A, B):
        """Eine Handflaeche im Fensterlicht ist im rohen Film fast so farblos wie das Haar (a* 2 bis 3), mit einer festen Grenze liefe die Farbe hinein.
        Sie verraet sich erst im Vergleich mit dem Haar direkt daneben: immer eine Spur roeter und weniger blau. In den Feldern "montur" (self.montur) gilt
        das nicht: Dort schimmert Haut durch die helle Kante der Montur, oder die Lampe faerbt das Haar warm."""
        kern = (cv2.erode(hm, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (13, 13))) > 200).astype(np.float32) * (L > 40); n = cv2.GaussianBlur(kern, (0, 0), 10)
        ort = lambda x, sonst: (cv2.GaussianBlur(x * kern, (0, 0), 10) + sonst * 1e-3) / (n + 1e-3)      # wie das Haar in der Naehe aussieht; ohne Haar der Mittelwert aller Szenen
        a, b = cv2.GaussianBlur(A, (0, 0), 1.2), cv2.GaussianBlur(B, (0, 0), 1.2)
        return smooth(a, 1.2, 2.2) * smooth(a - ort(A, 0) + .5 * (b - ort(B, -3)), 3, 5)

    def _hautrand(self, w, f):
        """Gewicht fuer den aeussersten Haarrand vor Haut (Gesicht, Finger). Farbe steckt im Handyvideo in groben Bloecken, das Rot der Haut faerbt deshalb auf
        die letzten Haarpixel ab. Die Hautregel haelt sie fuer Haut, und sie blieben als heller Strich rund um das Haar stehen. Scharf ist nur die Helligkeit,
        also entscheidet sie: Wie viel vom Licht des Pixels kommt vom Haar daneben, wie viel von der Haut? Beides wird oertlich gemessen, die Haut erst in
        Abstand zum Haar, weil Randpixel selbst ein Gemisch sind. Ist die Haut fast so hell wie das Haar (Handflaeche im Fensterlicht), laesst sich nichts
        trennen, und es bleibt beim Bisherigen. Die Farbe muss vom Hautton in Richtung Haar abweichen, nur direkt am Haar genuegt die Helligkeit."""
        lab = cv2.cvtColor(cv2.GaussianBlur(f, (0, 0), .6) / 255, cv2.COLOR_BGR2LAB); L = lab[..., 0]; A, B = (cv2.GaussianBlur(lab[..., i], (0, 0), 1.0) for i in (1, 2))
        Y = cv2.GaussianBlur(lin(f) @ _L, (0, 0), .6); ell = lambda k: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (k, k))
        hk = cv2.morphologyEx((w > .8).astype(np.uint8), cv2.MORPH_OPEN, ell(7))
        sk = cv2.morphologyEx(((A > 10.5) & (B > 3) & (L > 18) & (L < 74) & (w < .15)).astype(np.uint8), cv2.MORPH_OPEN, ell(7)) * (1 - cv2.dilate(hk, ell(21)))
        hk, sk = hk.astype(np.float32), sk.astype(np.float32); nh, ns = cv2.GaussianBlur(hk, (0, 0), 5) + 1e-4, cv2.GaussianBlur(sk, (0, 0), 9) + 1e-4
        (Lh, Ah, Bh, Yh), (Ls, As, Bs, Ys) = ([cv2.GaussianBlur(q * k, (0, 0), s) / n for q in (L, A, B, Y)] for k, n, s in ((hk, nh, 5), (sk, ns, 9)))
        t = np.clip((Y - Ys) / np.maximum(Yh - Ys, .02), 0, 1); licht = np.clip(t * Yh / np.maximum(Y, .01), 0, 1) * smooth(t, .03, .12)      # t = Flaechenanteil, licht = Anteil am Licht
        ton = ((As - A) * (As - Ah) + (Bs - B) * (Bs - Bh)) / np.maximum((As - Ah) ** 2 + (Bs - Bh) ** 2, 1)                                  # Farbe: 0 = wie die Haut, 1 = wie das Haar
        weich = lambda k, s: cv2.GaussianBlur(cv2.dilate(hk, ell(k)), (0, 0), s); ton = np.maximum(smooth(ton, .10, .30), weich(7, 1.0) * smooth(ton, -.15, .05))
        return weich(17, 1.5) * smooth(nh, .01, .06) * smooth(ns, .02, .08) * smooth(Lh - Ls, 10, 20) * licht * ton

    def _verlauf(self, w, f, m, haar):
        """Felder "verlauf" des Schnitts (self.lauf = Breite in Quellpixeln): Hier endet das Haar vor einer Wand, die im rohen Film genauso grau ist. Wo genau,
        zeigt das Bild nicht, und eine scharfe Farbgrenze wuerde von Bild zu Bild springen. Die Haarfarbe laeuft deshalb zu dem Stueck Wand hin weich aus, das
        im Motiv stehen bleibt (m); kleine graue Inseln mitten im Haar werden Haar. Gemessen wird der Weg durch helle Bildpunkte: Straehnen vor der dunklen
        Schuerze behalten ihre Farbe. Was Haar ist, sagt hier allein die Haarmaske (haar), dazu 10 Pixel nach unten, denn dort laufen die Spitzen aus. An der
        Farbe entlang (_bis_zur_hand) wuechse das Haar in die gleich graue Wand hinein, in Kloetzchen so grob, wie die Farbe im Video gespeichert ist."""
        lab = cv2.cvtColor(cv2.GaussianBlur(f, (0, 0), 1.0) / 255, cv2.COLOR_BGR2LAB); L = lab[..., 0]; hell = (L > 42).astype(np.uint8); weit = int(np.ceil(self.lauf.max())); el = np.ones((9, 9), np.uint8)
        n, nr, st, _ = cv2.connectedComponentsWithStats((haar > 60).astype(np.uint8)); rest = (st[:, 4] < 900)[nr]                    # Kruemel der Haarmaske auf der Wand
        zone = cv2.dilate(np.where(rest, 0, haar).astype(np.uint8), np.ones((11, 1), np.uint8), anchor=(0, 10)); zone = smooth(cv2.GaussianBlur(zone.astype(np.float32) / 255, (0, 0), 1.6), .15, .7)
        z = ((np.minimum(w, zone) < .4) & (self.lauf > .5) & (m > 128)).astype(np.uint8) & hell; n, nr, st, _ = cv2.connectedComponentsWithStats(z); klein = np.zeros(n, bool)
        for i in range(1, n):
            if st[i, 4] < 600: t = (nr == i).astype(np.uint8); klein[i] = zone[(cv2.dilate(t, el) > 0) & (t == 0)].mean() > .6
        insel = cv2.GaussianBlur(cv2.dilate(klein[nr].astype(np.uint8), el).astype(np.float32), (0, 0), 1); w = np.maximum(w, insel * hell)
        z = cv2.morphologyEx(z * (1 - klein[nr].astype(np.uint8)), cv2.MORPH_OPEN, el); d = np.where(z > 0, 0, weit).astype(np.float32)
        for i in range(1, weit):
            neu = cv2.dilate(z, cv2.getStructuringElement(cv2.MORPH_CROSS if i % 2 else cv2.MORPH_RECT, (3, 3))) & hell; d[(neu > 0) & (z == 0)] = i; z = neu
        w = w * (1 - smooth(self.lauf, .5, 6) * hell * (1 - zone))
        return w * np.where(self.lauf > .5, smooth(cv2.GaussianBlur(d, (0, 0), 2), 0, np.maximum(self.lauf, 1)), 1)

    def _nachtrag(self, f):
        """Felder "haarteil" des Schnitts (self.dazu = Maske und Grenze, je Bild): gepruefte Stellen, an denen die verfolgte Haarmaske ein Stueck des
        Haarteils auslaesst, etwa die Montur mit ihren Clips zwischen den Fingern, Haar zwischen zwei Fingern oder lose Straehnen vor dem Aermel. Dort
        zaehlt zum Haar, was wie rohes Haar aussieht: farblos bis blaeulich (a* und b* unter der Grenze, sonst 4) und heller als schwarzer Stoff.
        Haut (a* ab 8), Naegel, Ring und Leder sind roetlich oder gelb und bleiben. Im schmalen Spalt zwischen zwei Fingern faerbt deren Rosa auf das Haar ab
        (Farbe steckt im Handyvideo in groben Bloecken): Dort (b) zaehlt auch Fliederfarbenes, solange das Blau das Rot ueberwiegt. Haut im Schatten ist nie blau (b* um 0)."""
        d, g, b = self.dazu; lab = cv2.cvtColor(cv2.GaussianBlur(f, (0, 0), 1.0) / 255, cv2.COLOR_BGR2LAB); L, A, B = lab[..., 0], lab[..., 1], lab[..., 2]
        q = smooth(L, 34, 46) * (1 - smooth(A, g - 2.5, g)) * (1 - smooth(B, g - 4, g))
        if b.any(): q = np.maximum(q, b * smooth(L, 42, 48) * (1 - smooth(A + B, 2.5, 5.5)) * (1 - smooth(B, -4, -2)))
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
        w = w * (1 - self._naegel(f)); innen = 1
        if RAND: r = self._hautrand(w, f) * (1 - self._naegel(f)); innen = np.where(r > w, w / np.maximum(r, 1e-3), 1).astype(np.float32); w = np.maximum(w, r)                 # innen = 0 am Rand: Er nimmt die Haarfarbe an, geht aber in keine Messung ein
        w = w if self.lauf is None or haar is None else self._verlauf(w, f, m, haar); p = None
        if self.lampe is not None:                                   # Feld "lampe": Haar im Licht der Deckenlampe ist im rohen Film so gelb wie die Tuer und fiele aus dem Haar heraus. Haut ist roeter
            p = self.lampe * smooth(lum, 30, 70) * (1 - smooth(cv2.cvtColor(cv2.GaussianBlur(f, (0, 0), 1.0) / 255, cv2.COLOR_BGR2LAB)[..., 1], 10.5, 13)) * (1 - self._naegel(f)); w = np.maximum(w, p)
        if self.wand is not None: w = w * (1 - self.wand)            # Wand, die im rohen Film so grau ist wie das Haar daneben: Hier waechst auch keine Maske hinein
        self.w = w; mess = w * innen
        if gross: w, mess = (np.clip(cv2.resize(v, hw, interpolation=cv2.INTER_CUBIC), 0, 1) for v in (w, mess))
        x = abgleich(d)
        k = np.clip(d / 255, 0, 1); k = (k + .030 * np.sin(2 * np.pi * (k - .5))) * 255                # Haar: nur die Kontrastkurve
        if self.eben:                                                                                  # Mischlicht: oben Lampe, unten Fenster. Den grossflaechigen Farbstich im Haar angleichen,
            q = cv2.cvtColor((cv2.resize(k, kl, interpolation=cv2.INTER_AREA) if gross else k) / 255, cv2.COLOR_BGR2LAB)   # die Unterschiede von Straehne zu Straehne bleiben
            e = self.w * innen * smooth(q[..., 0], 30, 55) * (1 if p is None else 1 - p); s = 24; n = cv2.GaussianBlur(e, (0, 0), s) + 1e-3; t = self.eben * smooth(n, .04, .3)
            st = np.dstack([t * (cv2.GaussianBlur(q[..., i] * e, (0, 0), s) / n - ROH[i]) for i in (1, 2)])          # der Stich ist grossflaechig: in Quellgroesse messen
            if p is not None:                                                                          # im Lampenlicht oertlich statt grossflaechig: derselbe Weissabgleich, nur fuer das andere Licht
                n = cv2.GaussianBlur(p, (0, 0), 6) + 1e-3; st = st * (1 - p[..., None]) + p[..., None] * LAMPE * np.dstack([cv2.GaussianBlur(q[..., i] * p, (0, 0), 6) / n - ROH[i] for i in (1, 2)])
            lab = cv2.cvtColor(k / 255, cv2.COLOR_BGR2LAB); lab[..., 1:] -= cv2.resize(st, hw, interpolation=cv2.INTER_LINEAR) if gross else st
            if self.ruhe:                                                                              # Farbrauschen der Kompression: fleckige Bloecke (oliv neben gold). Im Haar die Farbe ueber
                r = self.ruhe * d.shape[1] / f.shape[1]; n = cv2.GaussianBlur(mess, (0, 0), r) + 1e-3   # ruhe Quellpixel mitteln; die Helligkeit jeder Straehne bleibt unangetastet
                for i in (1, 2): lab[..., i] += w * (cv2.GaussianBlur(lab[..., i] * mess, (0, 0), r) / n - lab[..., i])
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
