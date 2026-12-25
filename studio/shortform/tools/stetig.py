"""Ruhe ueber die Zeit.

Jede Regel der Freistellung und der Haarfarbe entscheidet je Bild. An ihrer Schwelle kippt sie deshalb auch dort, wo der Film stillsteht: Ein Stueck Wand neben
dem Haar ist in einem Bild golden, im naechsten creme, eine Aermelkante bekommt fuer zwei Bilder eine Kerbe. Hier werden die Entscheidungen eines ganzen Schnitts
verglichen: Zeigen die Nachbarbilder an einer Stelle dasselbe, muessen sie auch dasselbe entscheiden. Verglichen wird entlang der Bewegung (optischer Fluss), also auch
auf langsam bewegtem Haar, und am unbewegten Ort, weil die Kamera steht; es zaehlt, was besser passt.

Graues Haar vor grauer Wand taeuscht den Vergleich: Der Fluss sieht die Kante nicht, und die Deckung der Nachbarn landete ein paar Pixel daneben. Schwingende Spitzen
wurden so zackig. Darum gilt eine zweite Bedingung: Die Bilder davor und die Bilder danach muessen sich einig sein. Nur dann ist das Bild dazwischen ein Ausreisser.
Laeuft eine Kante durch, sagen davor und danach Verschiedenes, und die Entscheidung des einzelnen Bildes bleibt. Bildpunkte werden nie veraendert, nur ihre Zuordnung.

Zwei Schritte: Erst zaehlt die Mehrheit (gewichteter Median), das nimmt Aussetzer weg, die kuerzer sind als die halbe Spanne. Dann das Mittel, damit ein Wechsel, der
bleibt, ueber ein paar Bilder laeuft, statt zu springen."""
import cv2, numpy as np
from look import smooth

WEIT, GLEICH = 3, (6., 14.)                                 # Bilder davor und danach; Abstand in Tonwertstufen, bis zu dem zwei Bilder dort dasselbe zeigen / ab dem nicht mehr
EINIG = .12, .4                                             # Abstand davor/danach, bis zu dem sich die Nachbarn einig sind / nicht mehr
TEMPO, STILL = (3., 8.), (.4, 1.2)                          # Bewegung in Pixeln je Bild: ab wann nichts mehr verglichen wird; bis wann eine Stelle als ganz still gilt


class Vergleich:
    """Was die Nachbarbilder an derselben Stelle zeigen. F = rohe Bilder eines Schnitts in Quellgroesse."""
    def __init__(self, F):
        self.F = [cv2.GaussianBlur(f, (0, 0), 1.5) for f in F]; self.g = [cv2.cvtColor(f, cv2.COLOR_BGR2GRAY) for f in self.F]; h, b = self.g[0].shape
        self.dis = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_FAST); self.x, self.y = np.meshgrid(np.arange(b, dtype=np.float32), np.arange(h, dtype=np.float32)); self.merk = {}

    def weg(self, k, q):
        """Karte: Wo steht im Bild q, was im Bild k hier steht? Dazu, wie gleich beide dort sind (0..1), und ob dort gar nichts in Bewegung ist (0..1)."""
        if (k, q) in self.merk: return self.merk[k, q]
        fl = self.dis.calc(self.g[k], self.g[q], None); mx, my = self.x + fl[..., 0], self.y + fl[..., 1]; ab = lambda v: cv2.GaussianBlur(cv2.absdiff(self.F[k], v).max(-1).astype(np.float32), (0, 0), 1.5)
        d0, d1 = ab(self.F[q]), ab(cv2.remap(self.F[q], mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)); steht = d0 <= d1 + 1; mx[steht], my[steht] = self.x[steht], self.y[steht]
        tempo = cv2.dilate(np.hypot(fl[..., 0], fl[..., 1]), np.ones((13, 13), np.uint8)) / abs(q - k)                # in der Naehe einer schnellen Kante gilt der Vergleich nicht
        self.merk[k, q] = mx.astype(np.float16), my.astype(np.float16), ((1 - smooth(np.where(steht, d0, d1), *GLEICH)) * (1 - smooth(tempo, *TEMPO))).astype(np.float16), (1 - smooth(tempo, *STILL)).astype(np.float16); return self.merk[k, q]

    def __call__(self, k, q, werte):
        mx, my, g, still = self.weg(k, q); w = cv2.remap(werte, mx.astype(np.float32), my.astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE); return (w[..., None] if w.ndim == 2 else w), g.astype(np.float32), still.astype(np.float32)

    def fertig(self, k):
        """Karten des Bilds k freigeben."""
        for z in [z for z in self.merk if z[0] == k]: del self.merk[z]


def einig(N, k):
    """Wie sehr stimmen davor und danach ueberein (je Reihe 0..1)? Am Rand eines Schnitts gibt es nur eine Seite: Dort muessen sich deren Bilder untereinander einig sein.
    Wo sich gar nichts bewegt, braucht es keine Einigkeit: Dort ist jeder Unterschied gemacht, auch ein Wechsel, der bleibt."""
    def seite(S):
        W = np.stack([g for _, _, g, _ in S])[..., None]; Y = np.stack([w for _, w, _, _ in S]); m = (W * Y).sum(0) / (W.sum(0) + 1e-4); return m, W.max(0), (np.abs(Y - m) * smooth(W, .1, .4)).max(0)
    v, d = [x for x in N if x[0] < k], [x for x in N if x[0] > k]; still = np.min([x[3] for x in N], 0)[..., None]
    if v and d:
        (a, ga, _), (b, gb, _) = seite(v), seite(d); return np.maximum(1 - smooth(np.abs(a - b), *EINIG), still) * np.minimum(ga, gb)
    m, g, s = seite(v or d); return np.maximum(1 - smooth(s, *EINIG), still) * g


def stetig(F, reihen, weit=WEIT, mittel=2):
    """reihen = Liste von Reihen (je Bild ein Feld 0..1, hoechstens vier Reihen). Gibt die beruhigten Reihen zurueck, in halber Genauigkeit (float16), das spart bei langen Schnitten ueber 1 GB."""
    n = len(F)
    if n < 3 or not weit: return reihen
    V = Vergleich(F); X = {}
    def bild(X, k, weit, median):
        N = [(q, *V(k, q, X[q])) for q in range(max(0, k - weit), min(n, k + weit + 1)) if q != k]; e = einig(N, k)
        W = np.stack([np.full(X[k].shape[:2], 1., np.float32)] + [g * np.exp(-((q - k) / (weit + 1.)) ** 2) for q, _, g, _ in N]); Y = np.stack([X[k]] + [w for _, w, _, _ in N])
        if not median: return (X[k] + e * ((W[..., None] * Y).sum(0) / W.sum(0)[..., None] - X[k])).astype(np.float32)
        neu = X[k].copy(); ys, xs, c = np.nonzero((Y.max(0) - Y.min(0) > .04) & (e > .02))              # nur wo sich die Bilder nicht einig sind
        if len(ys):
            y, w = Y[:, ys, xs, c], W[:, ys, xs]; o = np.argsort(y, 0); y, w = np.take_along_axis(y, o, 0), np.take_along_axis(w, o, 0); s = np.cumsum(w, 0); m = np.take_along_axis(y, (s >= .5 * s[-1]).argmax(0)[None], 0)[0]; neu[ys, xs, c] += e[ys, xs, c] * (m - neu[ys, xs, c])
        return neu
    M, aus = {}, []                                                                                          # beide Schritte laufen versetzt, damit nie mehr als ein paar Bilder im Speicher liegen
    for k in range(n + mittel):
        for q in range(max(0, k - weit), min(n, k + weit + 1)):
            if q not in X and k < n: X[q] = np.dstack([np.asarray(r[q], np.float32) for r in reihen])
        if k < n: M[k] = bild(X, k, weit, True); X.pop(k - weit, None)
        j = k - mittel
        if 0 <= j < n: aus.append(bild(M, j, mittel, False).astype(np.float16)); V.fertig(j); M.pop(j - mittel, None)
    return [[x[..., i] for x in aus] for i in range(len(reihen))]
