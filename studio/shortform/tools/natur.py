"""Naturlook: Das gefilmte Bild bleibt das gefilmte Bild.

Haar:  ein Weissabgleich fuer das Fensterlicht, das auf das Haarteil faellt. Gerechnet wird im linearen Licht mit einem
       festen Gewinn je Farbkanal, so wie eine Kamera mit anderem Weissabgleich gefilmt haette. Dazu die Belichtung und die Abstufung der
       Farbe zwischen dunklen und hellen Straehnen, beides am echten Stueck gemessen (unten). Jede Straehne behaelt ihren
       Helligkeitsunterschied zur Nachbarin, Glanzlichter bleiben hell. Keine nachgezeichneten Straehnen.
       Das Farbrauschen der starken Kompression (fleckige Bloecke) wird im Haar ueber wenige Pixel gemittelt.
Raum:  bleibt der echte Raum. Fuer die Schaerfentiefe gibt es ihn zusaetzlich ohne Person aus platte.png, unscharf wie hinter
       einer offenen Blende (Klasse Raum). Dadurch faerbt die Person nie in den Hintergrund ab.
Alles: ein gemeinsamer, leichter Abgleich (weniger Lampengelb in den hellen Waenden, weiche Kontrastkurve).

Woher der Gewinn kommt: Im Mittel aller Szenen liegt das rohe Haar bei L* 67 / a* 0,6 / b* -0,5 (Fensterlicht, die Kamera
gleicht auf die Lampe ab). Das echte Stueck ist dunkelblond mit hellen Reflexen (docs/HAARFARBE-422.md). ZIEL ist dieselbe
Helligkeit mit der Farbe des echten Stuecks. Fensterlicht und Lampe mischen sich auf dem Haar je Szene anders, dazu stellt das Handy seinen Weissabgleich
nach (dieselbe Wandstelle liegt im Rohvideo zwischen a* 6 und 10). Das Haar kippt dadurch von Szene zu Szene zwischen roetlich und oliv, obwohl es dasselbe Stueck ist. Das Feld "weiss" des Schnitts sagt deshalb, um wie viel das rohe Haar dieser Szene roeter und
gelber ist als ROH ([a*, b*]). Es ist je Szene ein fester Wert, nichts pumpt. farbprobe.py misst nach und schlaegt den Wert vor.
Ausnahme: Wo sich das Licht innerhalb einer Szene stark aendert (Haarteil im Fenster, dann vor dem Koerper), gleiten "weiss" und "tiefe" zwischen Schluesselbildern
([[Bild, Wert], ...], belichten), sonst springt das Haar am Schnitt davor. Das trifft Reel 3 "farben" und Reel 4 "genau". Von Bild zu Bild folgt die Helligkeit dabei weiter
dem Rohvideo, gemessen auf weniger als eine Stufe genau.

Belichtung: Das Handy belichtet auf die dunkle Kleidung, das Haarteil steht dadurch rund eine Blende zu hell im Bild (im Film
je Szene L* 59 bis 79, das echte Stueck liegt je nach Messweg bei 48 bis 55). `tiefe` nimmt deshalb nur das Haarteil zurueck, je Szene
so weit, dass es ueberall aehnlich hell wirkt (Feld "tiefe" des Schnitts; danach L* 49 bis 62, Median 54). Der Faktor ist fuer mittlere und helle Toene fast
derselbe: Nimmt man die Glanzlichter ganz aus (alte Fassung), wird der Abstand zwischen Straehnen groesser als im rohen Film, und das Haar sieht
aus wie Satin. Die Farbe folgt der Helligkeit wie am echten Stueck: dunkle Straehnen warm, helle fast aschig (_straehnen).
Das ist eine Belichtungskorrektur, keine Umfaerbung: im Mittel derselbe Farbton, dieselbe Struktur.
"""
import os
import cv2
import numpy as np
from look import Look, smooth, _L

SAUM = int(os.environ.get('SAUM', 6))  # Schritte, die die Haarmaske zur Hand hin waechst (je 2 Quellpixel); 0 = aus
RAND = int(os.environ.get('RAND', 1))  # Haarrand vor Haut nach der Helligkeit faerben (Natur._hautrand); 0 = aus
TON = float(os.environ.get('TON', .8))  # Farbe je Helligkeit wie beim echten Stueck (Natur._straehnen); 0 = aus, 1 = genau wie im Atelierfoto
NAHT = float(os.environ.get('NAHT', 1))  # Naht zwischen Haar und Haut (Natur._naht); 0 = aus
WARM = float(os.environ.get('WARM', .9))  # Lampenlicht auf einem kleinen Stueck Haar (Ansatz) oertlich ausgleichen (Natur.faerben); 0 = aus
METALL = float(os.environ.get('METALL', 1))  # die Clips behalten den Metallton, die Regel fuer Straehnen gilt dort nicht (Natur._metall); 0 = aus
STOFF = int(os.environ.get('STOFF', 1))  # loses Haar vor schwarzem Stoff als Schleier faerben (Natur._stoffrand); 0 = aus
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
    also Lampenlicht auf der Wand. Helle Haut, Naegel, Zaehne und das weisse Fell behalten ihre Farbe: Ohne diese Bedingung wurden Handflaechen fliederfarben.
    Mit dem Gelb geht an der Wand auch das Rot zurueck, sonst kippt Creme ins Rosa, und Blond wirkt daneben oliv (kr; Haut hat mehr Rot und ist ausgenommen)."""
    x = np.clip(f / 255, 0, 1)
    x = x + .030 * np.sin(2 * np.pi * (x - .5))
    k = (smooth(x @ _L, .52, .82) * smooth(x[..., 1] - x[..., 0], .02, .11))[..., None]; kr = k * (1 - smooth(x[..., 2] - x[..., 1], .11, .15))[..., None]
    return np.clip(x * (1 + k * (np.float32([1.085, 1.004, .988]) - 1) + kr * np.float32([-.003, .006, -.013])), 0, 1) * 255


class Natur(Look):
    """natur(bild, maske, haar): maske = Person und Haarteil, haar = Maske des Haarteils. Danach steht in self.w das Gewicht je Pixel."""
    def __init__(self, farbe=1.0, tiefe=.5, hoch=.25, glanz=.55, eben=.8, ruhe=5.0, weiss=(0., 0.), **kw):
        super().__init__(**kw)
        self.kraft, self.hoch, self.glanz, self.eben, self.ruhe = farbe, hoch, glanz, eben, ruhe; self.belichten([tiefe], weiss); self.hoehe = self.clips = None
        self.montur = self.lauf = self.lampe = self.wand = None      # Felder "montur", "verlauf", "lampe" und wanderndes "ohne", ebenso; "clips" siehe _metall
        self.dazu = None                                             # Felder "haarteil" fuer das naechste Bild (build.py setzt sie), siehe _nachtrag

    def belichten(self, tiefe=None, weiss=None):
        """Belichtung [tiefe] und Weissabgleich (a, b) des Haarteils fuer die naechsten Bilder. build.py laesst beide innerhalb einer Szene gleiten, wenn das Haar durch verschiedenes Licht wandert."""
        if tiefe is not None: self.tiefe = tiefe[0]
        if weiss is not None: self.g = gewinn(roh=(ROH[0], ROH[1] + weiss[0], ROH[2] + weiss[1]), kraft=self.kraft)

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

    def _naht(self, w, f):
        """Zwischen Haar und Hand oder Gesicht bleibt eine helle, fliederfarbene Naht: Farbe steckt im Handyvideo in groben Bloecken, das Rot der Haut mischt sich mit dem
        Blau des Haars. Solche Pixel sehen weder wie Haut noch wie Haar aus, und jede Farbregel laesst sie stehen. Unklar ist, was blass ist und ohne Unterbrechung am Haar haengt
        (Zaehne und Augen trennt Haut davon), mit Haut in der Naehe. Wohin ein unklarer Pixel gehoert, sagt die Helligkeit: Er bekommt das Gewicht der Nachbarn, denen er darin gleicht.
        Gibt (Gewicht, Karte der Naht, Farbe der Haut daneben als Funktion) zurueck: Was nicht Haar ist, nimmt dort den Ton der Haut an statt Flieder."""
        lab = cv2.cvtColor(cv2.GaussianBlur(f, (0, 0), .8) / 255, cv2.COLOR_BGR2LAB); L, A, B = lab[..., 0], lab[..., 1], lab[..., 2]; ell = lambda k: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (k, k)); nagel = self._naegel(f)
        kh = cv2.morphologyEx((w > .85).astype(np.uint8), cv2.MORPH_OPEN, ell(5)).astype(np.float32); blass = smooth(L, 34, 44) * (1 - smooth(A + .5 * np.maximum(B, 0), 7, 10)) * (1 - smooth(nagel, .2, .6))
        haut = ((A > 7) & (L > 25) & (w < .1)).astype(np.float32)
        # Im warmen Licht am Gesicht ist die Naht nicht fliederfarben, sondern rosa-beige. Dort zaehlt der Vergleich: heller als die Haut daneben und in der Farbe auf dem Weg zum Haar
        fest = haut * (cv2.dilate(kh, ell(15)) < .5); (nh, As_, Bs_, Ls_), (ns, Ah_, Bh_) = ([cv2.GaussianBlur(k, (0, 0), g) + 1e-4] + [cv2.GaussianBlur(c * k, (0, 0), g) / (cv2.GaussianBlur(k, (0, 0), g) + 1e-4) for c in cs] for k, g, cs in ((fest, 9, (A, B, L)), (kh, 6, (A, B))))
        weg_ = ((As_ - A) * (As_ - Ah_) + (Bs_ - B) * (Bs_ - Bh_)) / np.maximum((As_ - Ah_) ** 2 + (Bs_ - Bh_) ** 2, 30)
        blass = np.maximum(blass, smooth(weg_, .25, .5) * smooth(L - Ls_, 8, 16) * smooth(Bs_, 5, 9) * smooth(nh, .02, .08) * smooth(ns, .02, .08) * (1 - smooth(cv2.dilate(nagel, ell(5)), .1, .4)))
        z = kh.copy()
        for i in range(12): z = np.maximum(z, np.minimum(cv2.dilate(z, ell(3)), blass))
        u = z * (1 - smooth(w, .85, .97)) * smooth(cv2.GaussianBlur(haut, (0, 0), 5), .04, .15) * NAHT; ys, xs = np.nonzero(u > .02)
        if not len(ys): return w, None, None
        r = 8; h, b = w.shape; y0, y1, x0, x1 = max(ys.min() - r, 0), min(ys.max() + r + 1, h), max(xs.min() - r, 0), min(xs.max() + r + 1, b); q = lambda v: cv2.copyMakeBorder(v[y0:y1, x0:x1], r, r, r, r, cv2.BORDER_REPLICATE)
        ks = ((z < .1) & (kh < .5)).astype(np.float32); l, kh_, ks_ = q(L), q(kh), q(ks); n, m = y1 - y0, x1 - x0; oben = np.zeros((n, m), np.float32); unten = oben + 1e-6; mitte = L[y0:y1, x0:x1]
        for dy in range(-r, r + 1, 2):
            for dx in range(-r, r + 1, 2):
                v = (slice(r + dy, r + dy + n), slice(r + dx, r + dx + m)); g = np.exp(-(dx * dx + dy * dy) / 40.) * (np.exp(-((l[v] - mitte) / 9) ** 2 / 2) + .02); oben += g * kh_[v]; unten += g * (kh_[v] + ks_[v])
        neu = np.zeros_like(w); neu[y0:y1, x0:x1] = oben / unten
        weg = ks * (L > 28) * (cv2.dilate(kh, ell(7)) < .5); d = cv2.GaussianBlur(weg, (0, 0), 5)
        ton = lambda c: (cv2.GaussianBlur(c * weg, (0, 0), 5) + 1e-3 * c) / (d + 1e-3)
        return np.maximum(w, u * neu + (1 - u) * w), u * smooth(d, .01, .05), ton

    def _stoffrand(self, w, f, hm):
        """Loses Haar vor schwarzem Stoff (Aermel, Schuerze) ist ein Schleier: Man sieht Haar und Stoff zugleich. Faerbt man den ganzen Bildpunkt wie Haar, wird daraus ein
        flacher brauner Haken mit harter Kante, denn die Belichtungskorrektur (tiefe) nimmt nur helle Toene zurueck und schiebt Schleier und Straehne auf dieselbe Helligkeit.
        Stoff und dichtes Haar daneben sind bekannt, also laesst sich messen, welcher Anteil des Lichts vom Haar kommt: Nur der bekommt die Haarfarbe, und er wird so weit
        zurueckgenommen wie das dichte Haar. Dichtes Haar im Schatten ist genauso dunkel wie ein Schleier. Es liegt aber im warmen Licht des Zimmers, der Schleier im blauen
        Fensterlicht (b* des dichten Haars daneben unter -5): Innerhalb der Haarmaske gilt die Regel nur dort. Gibt (Gewicht, Bezugshelligkeit) zurueck; Bezugshelligkeit 0 = alles wie sonst."""
        lab = cv2.cvtColor(cv2.GaussianBlur(f, (0, 0), .8) / 255, cv2.COLOR_BGR2LAB); L = lab[..., 0]; A, B = (cv2.GaussianBlur(lab[..., i], (0, 0), 2.5) for i in (1, 2)); Y = cv2.GaussianBlur(lin(f) @ _L, (0, 0), .6)
        h, b = L.shape; weich = lambda x, s: cv2.resize(cv2.GaussianBlur(cv2.resize(x, (b // 4, h // 4), interpolation=cv2.INTER_AREA), (0, 0), s / 4), (b, h), interpolation=cv2.INTER_LINEAR)      # weit suchen, das geht in Viertelgroesse
        hk, sk = smooth(w, .7, .95) * smooth(L, 50, 60), (1 - smooth(L, 22, 28)) * (1 - smooth(A, 6, 9)); nh, ns = weich(hk, 32) + 1e-5, weich(sk, 24) + 1e-5; Yh, Ys = weich(Y * hk, 32) / nh, weich(Y * sk, 24) / ns
        t = np.clip((Y - Ys) / np.maximum(Yh - Ys, .05), 0, 1); licht = np.clip(t * Yh / np.maximum(Y, .005), 0, 1)
        vor = smooth(ns, .015, .07) * smooth(nh, .004, .02) * smooth(Yh - Ys, .08, .16) * (1 - smooth(A, 4, 7)) * (1 - smooth(B, 1, 5)) * smooth(B, -15, -11) * (1 - smooth(cv2.GaussianBlur(hk, (0, 0), 5), .2, .65))     # hier haengt loses Haar vor Stoff
        drin = vor * (1 - smooth(t, .55, .9)) * (1 - smooth(weich(B * hk, 32) / nh, -6, -3.5)); weit = 1 - smooth(cv2.distanceTransform((hm < .5).astype(np.uint8), cv2.DIST_L2, 5), 0, 24)
        neu = weit * licht * smooth(t, .02, .08) * vor * (1 - (0 if self.streng is None else smooth(self.streng, .02, .1))); aus = np.maximum(w * (1 - drin * (1 - licht)), neu)       # ueber die Haarmaske hinaus laeuft die Regel weich aus
        return aus, drin * np.clip(1.3 * Yh, 0, .5)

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
        """bgr = rohes Bild in Quellgroesse (daran haengen die Masken). bild = dasselbe Bild, wie es gezeigt wird: entblockt oder hochgerechnet (dann groesser)."""
        return self.faerben(bgr, bild, self.gewichte(bgr, m, haar))

    def gewichte(self, bgr, m=None, haar=None):
        """Was ist Haar? Alles in Quellgroesse. Gibt die Karten fuer faerben() zurueck: w = Gewicht der Haarfarbe, innen = wie viel davon in Messungen eingeht, hell = Bezugshelligkeit loser Straehnen
        vor Stoff, p = Lampenlicht, naht, na, nb = Naht zwischen Haar und Haut und der Hautton dort, metall = die Clips. build.py beruhigt w, naht und hell ueber den ganzen Schnitt (stetig.py), bevor gefaerbt wird."""
        f = bgr.astype(np.float32); lum, c, haut, tuer, a, big = self._haar(f, m, haar)
        self.mem = big if self.mem is None else .5 * self.mem + .5 * big
        gr = smooth(self.mem, .08, .6); gr = gr if self.dazu is None else np.maximum(gr, self.dazu[0])      # gross genug fuer Haar; in geprueften Feldern zaehlt auch ein schmaler Streifen
        w = smooth(lum, 30, 70) * (1 - haut) * (1 - tuer) * a * gr * self.s
        if haar is not None:
            hm = self._bis_zur_hand(cv2.dilate(haar, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7))), f, c, SAUM)
            if self.dazu is not None: hm = np.maximum(hm, self._nachtrag(f))
            w = w * smooth(cv2.GaussianBlur(hm, (0, 0), 1.6), .15, .7)
        w = w * (1 - self._naegel(f)); innen = 1
        if RAND: r = self._hautrand(w, f) * (1 - self._naegel(f)); innen = np.where(r > w, w / np.maximum(r, 1e-3), 1).astype(np.float32); w = np.maximum(w, r)                 # innen = 0 am Rand: Er nimmt die Haarfarbe an, geht aber in keine Messung ein
        hell = None
        if STOFF and haar is not None: w, hell = self._stoffrand(w, f, hm)
        w = w if self.lauf is None or haar is None else self._verlauf(w, f, m, haar); p = None
        if self.lampe is not None:                                   # Feld "lampe": Haar im Licht der Deckenlampe ist im rohen Film so gelb wie die Tuer und fiele aus dem Haar heraus. Haut ist roeter
            p = self.lampe * smooth(lum, 30, 70) * (1 - smooth(cv2.cvtColor(cv2.GaussianBlur(f, (0, 0), 1.0) / 255, cv2.COLOR_BGR2LAB)[..., 1], 10.5, 13)) * (1 - self._naegel(f)); w = np.maximum(w, p)
        if self.wand is not None: w = w * (1 - self.wand)            # Wand, die im rohen Film so grau ist wie das Haar daneben: Hier waechst auch keine Maske hinein
        naht = na = nb = None
        if NAHT and haar is not None:
            v = w; w, naht, ton = self._naht(w, f); innen = np.where(w > v, innen * v / np.maximum(w, 1e-3), innen).astype(np.float32)
            if naht is not None: q = cv2.cvtColor(abgleich(f) / 255, cv2.COLOR_BGR2LAB); na, nb = ton(q[..., 1]), ton(q[..., 2])
        return dict(w=w, innen=innen, hell=hell, p=p, naht=naht, na=na, nb=nb, metall=self._metall(f, w) if METALL and self.clips is not None else None)

    def faerben(self, bgr, bild, karten):
        """Die Farbe selbst, in der Groesse von bild. Der Farbstich wird in Quellgroesse gemessen."""
        f = bgr.astype(np.float32); d = f if bild is None else bild.astype(np.float32); w, innen, hell, p, naht, na, nb, metall = (karten[k] for k in ('w', 'innen', 'hell', 'p', 'naht', 'na', 'nb', 'metall'))
        gross = d.shape[:2] != f.shape[:2]; hw = (d.shape[1], d.shape[0]); kl = (f.shape[1], f.shape[0]); self.w = w; mess = w * innen
        if gross: w, mess = (np.clip(cv2.resize(v, hw, interpolation=cv2.INTER_CUBIC), 0, 1) for v in (w, mess))
        x = abgleich(d)
        if naht is not None:                                         # die Naht: statt Flieder der Ton der Haut daneben, die Helligkeit bleibt
            q = np.dstack([na, nb, naht]).astype(np.float32)
            if gross: q = cv2.resize(q, hw, interpolation=cv2.INTER_LINEAR)
            t = cv2.cvtColor(x / 255, cv2.COLOR_BGR2LAB); t[..., 1:] += q[..., 2:] * (q[..., :2] - t[..., 1:]); x = np.clip(cv2.cvtColor(t, cv2.COLOR_LAB2BGR), 0, 1) * 255
        k = np.clip(d / 255, 0, 1); k = (k + .030 * np.sin(2 * np.pi * (k - .5))) * 255                # Haar: nur die Kontrastkurve
        if self.eben:                                                                                  # Mischlicht: oben Lampe, unten Fenster. Den grossflaechigen Farbstich im Haar angleichen,
            q = cv2.cvtColor((cv2.resize(k, kl, interpolation=cv2.INTER_AREA) if gross else k) / 255, cv2.COLOR_BGR2LAB)   # die Unterschiede von Straehne zu Straehne bleiben
            e = self.w * innen * smooth(q[..., 0], 30, 55) * (1 if p is None else 1 - p); s = 24; n = cv2.GaussianBlur(e, (0, 0), s) + 1e-3; t = self.eben * smooth(n, .04, .3)
            st = np.dstack([t * (cv2.GaussianBlur(q[..., i] * e, (0, 0), s) / n - ROH[i]) for i in (1, 2)])          # der Stich ist grossflaechig: in Quellgroesse messen
            if p is not None:                                                                          # im Lampenlicht oertlich statt grossflaechig: derselbe Weissabgleich, nur fuer das andere Licht
                n = cv2.GaussianBlur(p, (0, 0), 6) + 1e-3; st = st * (1 - p[..., None]) + p[..., None] * LAMPE * np.dstack([cv2.GaussianBlur(q[..., i] * p, (0, 0), 6) / n - ROH[i] for i in (1, 2)])
            for s in (9, 5) if WARM else ():                                                           # Dann oertlich: Der Ansatz liegt im Licht der Lampe und ist schon im rohen Film blond, aber zu schmal fuer den
                n = cv2.GaussianBlur(e, (0, 0), s) + 1e-3; zu = np.dstack([cv2.GaussianBlur((q[..., i] - st[..., i - 1]) * e, (0, 0), s) / n - ROH[i] for i in (1, 2)])      # grossflaechigen Mittelwert. Mit dem vollen Gewinn wuerde
                v = np.maximum(np.abs(zu) - np.float32([.4, 2.0]), 0); st = st + WARM * (smooth(n, .04, .3) * (1 if p is None else 1 - p) * (1 if metall is None else 1 - metall))[..., None] * np.sign(zu) * v * v / (v + .7)  # er karamellbraun (a* 12, b* 32, echt hoechstens 7 und 27) und
                                                                                                       # der Streifen darunter graugruen. Kleine Abweichungen bleiben, das echte Haar ist auch nicht ueberall gleich
            lab = cv2.cvtColor(k / 255, cv2.COLOR_BGR2LAB); lab[..., 1:] -= cv2.resize(st, hw, interpolation=cv2.INTER_LINEAR) if gross else st
            if self.ruhe:                                                                              # Farbrauschen der Kompression: fleckige Bloecke (oliv neben gold). Im Haar die Farbe ueber
                r = self.ruhe * d.shape[1] / f.shape[1]; n = cv2.GaussianBlur(mess, (0, 0), r) + 1e-3   # ruhe Quellpixel mitteln; die Helligkeit jeder Straehne bleibt unangetastet
                for i in (1, 2): lab[..., i] += w * (cv2.GaussianBlur(lab[..., i] * mess, (0, 0), r) / n - lab[..., i])
            k = np.clip(cv2.cvtColor(lab, cv2.COLOR_LAB2BGR), 0, 1) * 255
        h = lin(k); Y = h @ _L
        voll = 1 - self.glanz * smooth(Y, .62, .97)                                                  # Glanzlichter: weniger Farbe, sie zeigen das Licht
        if hell is not None: Y = np.maximum(Y, cv2.resize(hell, hw, interpolation=cv2.INTER_LINEAR) if gross else hell)      # Schleier vor schwarzem Stoff: so weit zurueck wie das dichte Haar daneben
        bleibt = self._belichtung(Y)
        h = h * (1 + (self.g - 1) * voll[..., None]) * bleibt[..., None]
        self.ab = None; aus = srgb(h)
        if TON: aus = self._straehnen(aus, mess, kl if gross else None, cv2.resize(metall, hw, interpolation=cv2.INTER_LINEAR) if gross and metall is not None else metall)
        return np.clip(x * (1 - w[..., None]) + aus * w[..., None], 0, 255)

    def _belichtung(self, Y):
        """Anteil des Lichts, der im Haar bleibt. Mittlere und helle Toene verlieren `tiefe`, tiefe Schatten und Glanzlichter weniger. Beide Uebergaenge
        laufen ueber viele Blenden: Eine steile Kurve hat im Schatten eine waagerechte Stelle (dunkle Straehnen werden zu einer glatten braunen
        Flaeche) und im Licht eine senkrechte (Glanz wie auf Satin). So bleibt der Abstand zwischen zwei Straehnen ueberall 0.5- bis 1.2-mal so gross wie roh."""
        l = np.log(np.maximum(Y, 1e-4))
        return 1 - self.tiefe * smooth(l, np.log(.010), np.log(.16)) * (1 - self.hoch * smooth(l, np.log(.30), np.log(1.2)))

    def _metall(self, f, w):
        """Die Clips: Blankes Metall ist auch im Licht gelb (Atelierfoto L* 78, b* 24), helles Haar wird dort aschig. Mit der Regel fuer Straehnen werden Clips beigegrau und sehen
        aus wie Pflaster. Das Feld "clips" des Schnitts sagt, wo sie sind (self.clips, Kreise, die mitwandern). Darin ist Metall, was heller und blauer ist als die Montur; die Rillen zaehlen mit."""
        ell = lambda k: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (k, k)); lab = cv2.cvtColor(cv2.GaussianBlur(f, (0, 0), .8) / 255, cv2.COLOR_BGR2LAB); A, B = (cv2.GaussianBlur(lab[..., i], (0, 0), 1.0) for i in (1, 2))
        z = self.clips * smooth(lab[..., 0], 73, 80) * (1 - smooth(A, -.5, 1.5)) * (1 - smooth(B, -4, -1.5)) * smooth(w, .1, .4)
        return cv2.GaussianBlur(cv2.morphologyEx(z, cv2.MORPH_CLOSE, ell(7)), (0, 0), .8)

    def _straehnen(self, bild, mess, kl, metall=None):
        """Dunkle Straehnen des echten Stuecks sind warm braun, helle fast aschig: Im Atelierfoto faellt a* um rund 0,125 je Stufe L*, b* bleibt gleich und sinkt erst im Glanz. Ein fester Gewinn
        je Kanal macht das Gegenteil (Farbe waechst mit der Helligkeit, a* +0,065 und b* +0,32 je Stufe): goldener Glanz, olive Schatten, das Haar sieht aus wie Satin. Der Unterschied kommt hier
        dazu, gemessen am Abstand zur mittleren Helligkeit des Haars. Der Mittelwert der Farbe bleibt deshalb, wo der Weissabgleich ihn hinlegt."""
        lab = cv2.cvtColor(np.clip(bild, 0, 255) / 255, cv2.COLOR_BGR2LAB); L = lab[..., 0]; g = np.where(mess > .9, 1, 0) if kl is None else np.where(mess[::2, ::2] > .9, 1, 0); l = L if kl is None else L[::2, ::2]
        if g.sum() > 800: v = float((l * g).sum() / g.sum()); self.hoehe = v if self.hoehe is None else .85 * self.hoehe + .15 * v
        if self.hoehe is None: return bild
        d = np.clip(L - self.hoehe, -15, 22); A = lab[..., 1]                                          # Grenzen: Mischpunkte vor schwarzem Stoff werden sonst rot, die goldenen Clips mint
        if metall is not None: d = d * (1 - METALL * metall)
        lab[..., 1] = np.where(d > 0, np.maximum(A - TON * .19 * d, np.minimum(A, 1.5)), A - TON * .19 * d); lab[..., 2] -= TON * (.32 * d + .12 * np.maximum(d - 5, 0))
        return np.clip(cv2.cvtColor(lab, cv2.COLOR_LAB2BGR), 0, 1) * 255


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
