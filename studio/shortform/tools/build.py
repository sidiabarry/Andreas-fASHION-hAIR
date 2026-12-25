"""Schnitt + Look + Freistellung fuer ein Reel.
Aufruf: build.py reels/<id>.json ordner_quelle public [woerter.json]

Erzeugt in public/<id>/, fertig fuer 1080x1920:
  raum.mp4   der leere Raum, unscharf wie hinter einer offenen Blende (ohne Person)
  fg/*.png   Andrea und Haarteil im Naturlook (tools/natur.py), freigestellt, damit Schrift hinter ihnen stehen kann. Verlustfrei:
             Ein WebP der Guete 96 kostet an dieser Stelle gemessen 4 % der Feinzeichnung, und danach kommen noch zwei Videokodierungen.
und src/data/<id>.json mit Schnittpunkten, Wortzeiten und der Kamerafahrt je Bild.

Schaerfe: Gerechnet wird in Ebenengroesse 1152x2048 (doppelte Quelle). Bildquelle je Frame ist <quelle>/hoch/oNNNNN.png (aus der Originaldatei
hochgerechnet, tools/hochrechnen.py; die Nummer ist die des Originalbilds, <quelle>/zeit.json ordnet zu) und wird zurueckhaltend nachgeschaerft
(look.scharf), sonst die entblockte Quelle klassisch vergroessert. Masken, Haargewichte und Farbstich kommen immer aus der rohen
Quelle in 576x1024. Die Kamerafahrt ("kamera" je Schnitt in reels/<id>.json: Zoom von/nach, Zielpunkt) wird hier mit Lanczos eingerechnet:
Der Browser skaliert beim Rendern nur bilinear, das kostet rund ein Viertel der Feinzeichnung. Remotion zeigt die Ebenen deshalb 1:1.
"""
import sys, os, json, subprocess, glob
import cv2, numpy as np
sys.path.insert(0, os.path.dirname(__file__))
from look import upscale, scharf, smooth, W, H
from natur import Natur, Raum, lin, srgb
from frei import Frei
from stetig import stetig
import zwickel
from mund import zaehne
cv2.setNumThreads(1)
FPS = 30
LW, LH = 1152, 2048                                     # Ebenengroesse: doppelte Quelle

def bezier(x1, y1, x2, y2):
    """CSS-Zeitkurve cubic-bezier(x1, y1, x2, y2)"""
    def f(x):
        lo, hi = 0., 1.
        for _ in range(48):
            u = (lo + hi) / 2
            if 3 * (1 - u) ** 2 * u * x1 + 3 * (1 - u) * u * u * x2 + u ** 3 < x: lo = u
            else: hi = u
        return 3 * (1 - u) ** 2 * u * y1 + 3 * (1 - u) * u * u * y2 + u ** 3
    return lambda x: 0. if x <= 0 else 1. if x >= 1 else f(x)
EASE_IO = bezier(.65, 0, .35, 1)

def kamera(f):
    """Kamera fuer Reel-Bild f: Zoom, Versatz x, Versatz y in Endpixeln (transform: translate(x, y) scale(zoom), Ursprung oben links).
    Dieselben Werte stehen in src/data/<id>.json, damit Grafik, die am Bild haengt, in Remotion mitfaehrt."""
    c = next((c for c in reversed(cuts) if f >= c['start']), cuts[0]); k = spec['cuts'][cuts.index(c)].get('kamera', {})
    z, (ox, oy) = k.get('z', [1, 1.03]), k.get('at', [W / 2, 900]); t = (f - c['start']) / max(1, c['frames'] - 1)
    s = z[0] + (z[1] - z[0]) * (.5 * EASE_IO(min(1, max(0, t))) + .5 * min(1, t))
    return round(s, 6), round(ox * (1 - s), 4), round(oy * (1 - s), 4)

def fahrt(bild, f, weich=False):
    """Legt eine Ebene beliebiger Groesse mit der Kamera von Reel-Bild f auf 1080x1920 (Pixelmitten wie im Browser)."""
    s, tx, ty = kamera(f); k = s * W / bild.shape[1]
    M = np.float32([[k, 0, tx + (k - 1) / 2], [0, k, ty + (k - 1) / 2]])
    return cv2.warpAffine(bild, M, (W, H), flags=cv2.INTER_CUBIC if weich else cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_REPLICATE)
_Y = np.float32([.114, .587, .299])
spec = json.load(open(sys.argv[1])); src, pub = sys.argv[2], sys.argv[3]
out = f"{pub}/{spec['id']}"; seg = out + '/seg'; os.makedirs(out + '/fg', exist_ok=True); os.makedirs(seg, exist_ok=True)
LOOK = {**spec.get('look', {}), **json.loads(os.environ.get('LOOK', '{}'))}            # LOOK='{"farbe": .8}' zum Ausprobieren

def clip(path, f0, n, gray=False, streng=False):
    c = cv2.VideoCapture(path); c.set(cv2.CAP_PROP_POS_FRAMES, f0); letzt = None
    for _ in range(n):
        ok, f = c.read()
        if ok: letzt = f
        elif streng: return                                                   # streng: am Dateiende ist Schluss
        elif letzt is None: raise SystemExit(f'{path}: Frame fehlt')          # sonst bleibt hinter dem Filmende das letzte Bild stehen (nur unter der Blende)
        yield letzt[..., 0] if gray else letzt

def matte(f0, n, streng=False):
    """Personenmaske aus den Teilstuecken in <quelle>/matte (Name = Startsekunde)."""
    parts = sorted((float(os.path.basename(p)[:-4]), p) for p in glob.glob(src + '/matte/*.mkv'))
    k = f0
    while k < f0 + n:
        s, p = [q for q in parts if round(q[0] * FPS) <= k][-1]
        nxt = [round(q[0] * FPS) for q in parts if q[0] > s]; end = min(f0 + n, nxt[0] if nxt else 10**9)
        yield from clip(p, k - round(s * FPS), end - k, True, streng and not nxt); k = end

def original(a, b):
    """Die Bilder a..b der Originaldatei als {Nummer: Bild}. Gezaehlt wird in der Reihenfolge der Datei; ihre ungleichmaessigen Zeitstempel spielen keine Rolle."""
    a = max(0, a); g = cv2.VideoCapture(ORIGINAL); bw, bh = int(g.get(cv2.CAP_PROP_FRAME_WIDTH)), int(g.get(cv2.CAP_PROP_FRAME_HEIGHT)); g.release(); m = bw * bh * 3
    roh = subprocess.run(['ffmpeg', '-v', 'error', '-i', ORIGINAL, '-an', '-vf', f"select='between(n\\,{a}\\,{b})'", '-fps_mode', 'passthrough', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'], capture_output=True).stdout
    if len(roh) < m: raise SystemExit(f'{ORIGINAL}: Bild {a} fehlt')
    return {a + i: np.frombuffer(roh, np.uint8, m, i * m).reshape(bh, bw, 3).copy() for i in range(len(roh) // m)}

class Umzug:
    """Masken liegen je Bild der Arbeitskopie vor (30 Bilder je Sekunde, dafuer wiederholt sie manche Originalbilder und laesst andere aus).
    Gezeigt wird aber jedes Originalbild genau einmal. Hier bekommt jedes Originalbild seine Maske: die des Arbeitsbilds, das es zeigt,
    oder, wenn die Arbeitskopie es auslaesst (jedes 21. Bild), die Masken der beiden Nachbarbilder, entlang der Bewegung auf das Bild gezogen."""
    def __init__(self, f0, J, Or):
        self.f0, self.J, self.fluss = f0, J, {}; self.dis = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
        self.grau = {j: cv2.GaussianBlur(cv2.cvtColor(b, cv2.COLOR_BGR2GRAY), (0, 0), 1) for j, b in Or.items()}
        h, w_ = next(iter(self.grau.values())).shape; self.x, self.y = np.meshgrid(np.arange(w_, dtype=np.float32), np.arange(h, dtype=np.float32))

    def zieh(self, m, j, q):
        """Maske m des Bilds q auf das Bild j ziehen."""
        if (j, q) not in self.fluss: self.fluss[j, q] = self.dis.calc(self.grau[j], self.grau[q], None)
        fl = self.fluss[j, q]
        return cv2.remap(m, self.x + fl[..., 0], self.y + fl[..., 1], cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)

    def tempo(self, wahl):
        """Wie schnell sich das Bild an jeder Stelle bewegt, in Quellpixeln je Bild (Mittel aus dem Fluss zu beiden Nachbarbildern), in halber Groesse."""
        g = {j: cv2.resize(b, None, fx=.5, fy=.5, interpolation=cv2.INTER_AREA) for j, b in self.grau.items()}; R = []
        for k in wahl:
            j = self.J[k]; T = [2 * np.hypot(*cv2.split(self.dis.calc(g[j], g[q], None))) for q in (j - 1, j + 1) if q in g]
            R.append(np.mean(T, 0).astype(np.float32) if T else None)
        return R

    def __call__(self, lesen, wahl, grob=False):
        """lesen(n) liefert die Masken der Arbeitsbilder ab f0. Ergebnis: die Masken zu den Originalbildern J[k] fuer k in wahl."""
        Mw = list(lesen(len(self.J) + 3))
        if grob and len(Mw) > 1:                                              # das erste Bild einer Verfolgung ist nur grob: die Maske des zweiten, entlang der Bewegung zurueckgezogen
            i = {INV[j] - self.f0: j for j in self.grau if j in INV}; Mw[0] = self.zieh(Mw[1], i[0], i[1]) if 0 in i and 1 in i else Mw[1]
        da = lambda j: j in INV and 0 <= INV[j] - self.f0 < len(Mw); R = []
        for k in wahl:
            j = self.J[k]
            if da(j): R.append(Mw[INV[j] - self.f0]); continue
            T = [self.zieh(Mw[INV[q] - self.f0], j, q) for q in (j - 1, j + 1) if da(q) and q in self.grau and j in self.grau]
            R.append(np.mean(T, 0).astype(np.uint8) if T else Mw[min(len(Mw) - 1, k)])
        return R

def pipe(path, crf):
    return subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
        '-c:v', 'libx264', '-preset', 'veryfast', '-crf', str(crf), '-g', '12', '-bf', '0', '-pix_fmt', 'yuv420p', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709',
        '-vf', 'scale=out_color_matrix=bt709:out_range=tv', path], stdin=subprocess.PIPE)

def glatt(G, s=5):
    """Messwerte je Bild ueber die Zeit glaetten (Spalten einzeln), damit nichts flackert."""
    if len(G) < 3: return G
    k = np.exp(-.5 * (np.arange(-3 * s, 3 * s + 1) / s) ** 2); k /= k.sum()
    return np.stack([np.convolve(np.pad(G[:, i], 3 * s, mode='edge'), k, mode='valid') for i in range(G.shape[1])], 1).astype(np.float32)

def bilder(c, f0, n, nur=None):
    """Je Bild: fertiges Bild in Ebenengroesse, Freistellung in Quellgroesse, leerer Raum unscharf in Quellgroesse.
    nur = Liste einzelner Bilder (fuer die Probe)."""
    w = list(range(n)) if nur is None else nur; off = lambda x: f0 - round(x['start'] * FPS)
    hol = lambda it: [x for k, x in enumerate(it) if k in w]
    licht = {q: np.float32(c[q]) for q in ('tiefe', 'weiss') if q in c}; gleitet = {q: v for q, v in licht.items() if v.ndim == 2}      # "tiefe" [[Bild, Wert], ...] und "weiss" [[Bild, a, b], ...] duerfen in der Szene gleiten: Das Haar wandert durch verschiedenes Licht
    look = Natur(**{**LOOK, **{q: c[q] for q in licht if q not in gleitet}}); frei = Frei(f'{src}/platte.png', mehr=c.get('mehr', False)); extra, arm, fx = c.get('haar'), c.get('arm'), None
    if c.get('farbe'):
        from haircolor import HairColor
        fx = HairColor(c['farbe'])
    leer = [None] * len(w); person = f"{src}/{extra['person'] if isinstance(extra['person'], str) else extra['datei'][:-4] + 'p.mkv'}" if extra and extra.get('person') else None
    if ORIGINAL:                                                                      # jedes Originalbild genau einmal: nichts ruckelt, was nicht schon die Kamera ausgelassen hat
        Or = original(f0 - 1, f0 + n); J = [min(f0 + k, max(Or)) for k in range(n)]; zu = Umzug(f0, J, Or); nr = lambda k: J[k]
        F = FD = [Or[J[k]] for k in w]; M = zu(lambda m: matte(f0, m, True), w)
        HM = zu(lambda m: clip(f"{src}/{extra['datei']}", off(extra), m, True, True), w, off(extra) == 0) if extra else leer
        PM = zu(lambda m: clip(person, off(extra), m, True, True), w, off(extra) == 0) if person else leer
        AM = zu(lambda m: clip(f"{src}/{arm['datei']}", off(arm), m, True, True), w) if arm else leer      # Hand, die der Freistellung fehlt
        TP = zu.tempo(w) if extra and SCHWUNG else leer
        del Or, zu
    else:                                                                             # ohne Originaldatei: die Bilder der Arbeitskopie
        nr = lambda k: f0 + k; F, M = hol(clip(src + '/base30.mp4', f0, n)), hol(matte(f0, n))
        FD = hol(clip(src + '/base30d.mp4', f0, n)) if os.path.exists(src + '/base30d.mp4') else F        # entblockte Quelle fuer das Bild, die rohe fuer die Masken
        HM = hol(clip(f"{src}/{extra['datei']}", off(extra), n, True)) if extra else leer
        PM = hol(clip(person, off(extra), n, True)) if person else leer
        AM = hol(clip(f"{src}/{arm['datei']}", off(arm), n, True)) if arm else leer; TP = leer  # Hand, die der Freistellung fehlt
        if extra and off(extra) == 0 and w[:2] == [0, 1]: HM[0], PM[0] = HM[1], PM[1]      # das erste Bild der Verfolgung ist nur grob
    if extra and extra.get('spitzen'):                                                # die beiden oberen Spitzen der V-Montur samt Clips gehoeren zum Haarteil
        t = json.load(open(os.path.dirname(os.path.abspath(__file__)) + '/../src/data/spur-v-topper.json'))['back']; q = lambda n, k: np.array(t['pts'][n][min(len(t['pts'][n]) - 1, max(0, f0 + k - t['start']))]) * .5333
        for i, k in enumerate(w):
            h = HM[i].copy()
            for o_, u_, vz in (('c1', 'c4', -1), ('c3', 'c5', 1)):
                a, b = q(o_, k), q(u_, k); r = a + (a - b) / np.linalg.norm(a - b) * 17
                cv2.line(h, tuple(int(v) for v in r), tuple(int(v) for v in a * .35 + b * .65), 255, 33, cv2.LINE_AA)
            HM[i] = h
    def vieleck(name, k, weich=2):
        """Feld `name` des Schnitts fuer Bild k, am Rand weich: ein Vieleck an Schluesselbildern [[k, [x, y], ...], ...], alle mit gleich vielen Ecken. Dazwischen wandert es gleichmaessig mit, davor und danach gibt es None.
        "lampe": Haar, das die Deckenlampe trifft (Natur, "lampe"). "fehlt": Haar, das der verfolgten Maske fehlt. "ohne": Wand, die sie faelschlich mitnimmt.
        "haerchen": ein einzelnes Haar von Andrea, das seine Regel sonst verliert. "kontur": alles darin faellt weg, eine von Hand gezogene Kante.
        "bleibt": Hier steht das Rohbild, samt der echten Wand darin: Eine Straehne vor gleich heller Wand laeuft so aus, wie sie gefilmt ist."""
        z = c.get(name) or [[0]]
        if len(z[0]) < 4 or not z[0][0] <= k <= z[-1][0]: return None
        i = max(n for n, q in enumerate(z) if q[0] <= k); u, v = z[i], z[min(i + 1, len(z) - 1)]; t = (k - u[0]) / max(v[0] - u[0], 1)
        d = np.zeros(M[0].shape[:2], np.float32); cv2.fillPoly(d, [np.round((1 - t) * np.float32(u[1:]) + t * np.float32(v[1:])).astype(np.int32)], 1)
        return cv2.GaussianBlur(d, (0, 0), weich)
    def kreise(name, k):
        """Feld "clips": [[Halbmesser, [k, x, y], [k, x, y], ...], ...]. Jeder Kreis wandert von Schluesselbild zu Schluesselbild mit, davor und danach gibt es ihn nicht."""
        d = None
        for r, *z in c.get(name) or ():
            if not z[0][0] <= k <= z[-1][0]: continue
            x, y = (np.interp(k, [q[0] for q in z], [q[i] for q in z]) for i in (1, 2)); d = np.zeros(M[0].shape[:2], np.float32) if d is None else d
            cv2.circle(d, (round(x * 8), round(y * 8)), round(r * 8), 1, -1, cv2.LINE_8, 3)
        return None if d is None else cv2.GaussianBlur(d, (0, 0), 2)
    steht = bool(c.get('ohne')) and not isinstance(c['ohne'][0][1], list); wandert, sanft = 'wand' if c.get('wand') else 'ohne' if c.get('ohne') and not steht else None, c.get('ohne_weich', WAND)      # "wand" = wanderndes "ohne" in einem Schnitt, der schon ein festes hat
    if steht:                                                                          # Vieleck, in dem kein Haar liegt (Moebelkante neben dem Arm)
        raum = cv2.imread(src + '/platte.png').astype(np.float32)
        zu = cv2.fillPoly(np.zeros_like(M[0]), [np.array(c['ohne'], np.int32)], 255); HM = [h if h is None or k < c.get('ohne_ab', 0) else np.minimum(h, 255 - zu) for k, h in zip(w, HM)]
    if extra and nur is None and c.get('zimmer') is not False:                        # was unter der Haarmaske stehendes Zimmer ist, wird nicht wie Haar gefaerbt (braucht die Nachbarbilder). false: im ganzen Schnitt aus, "zimmer_aus": in diesen Bildern (dort steht die Wandlinie von Hand, "ohne")
        aus = c.get('zimmer_aus', ()); HM = [h if k in aus else z for k, h, z in zip(w, HM, zwickel.zimmer(F, HM, PM, M, c.get('zimmer', ())))]
    if c.get('fehlt'):                                                                # Haar, das die Verfolgung verloren hat, kommt zur Haarmaske dazu. Nach `zimmer`: Was von Hand eingetragen ist, nimmt die Raumregel nicht wieder heraus
        HM = [h if h is None or v is None else np.maximum(h, (v * 255).astype(np.uint8)) for h, v in zip(HM, (vieleck('fehlt', k, 4) for k in w))]
    if ORIGINAL: c = {**c, 'ohren': {k: OHR.get(str(nr(k)), ()) for k in w}}           # wo in diesem Bild ein Ohrring sitzt (zwickel.weg stellt ihn frei)
    A0 = [frei(f, m, h, p) / 255 for f, m, h, p in zip(F, M, HM, PM)]
    def ohne(f, a, h, r, k):
        """Im gesperrten Vieleck faellt weg, was dem leeren Raum gleicht oder weder Haut noch schwarze Kleidung ist."""
        if not steht or k < c.get('ohne_ab', 0): return a
        g = cv2.GaussianBlur(f.astype(np.float32), (0, 0), 1.6); lum, rot = g @ np.array([.114, .587, .299], np.float32), g[..., 2] - g[..., 1]
        gleich = np.abs(g - cv2.GaussianBlur(raum, (0, 0), 1.6)).max(2) < 30; sicher = frei.motiv(f, (a * 255).astype(np.uint8)); weg = (zu > 0) & (lum > 50) & (rot < 24) & (gleich | (lum > 150) & (rot < 12)) & ~sicher
        ell = lambda k: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (k, k)); nah = lambda x, k: cv2.dilate(x, ell(k)) > 0
        if r is not None:
            hand = cv2.morphologyEx(((r > 127) & (cv2.medianBlur(gleich.astype(np.uint8), 15) == 0)).astype(np.uint8), cv2.MORPH_OPEN, ell(9)); _, l, st, _ = cv2.connectedComponentsWithStats(hand)
            hand = np.isin(l, [k for k in range(1, len(st)) if st[k, 4] > 700]).astype(np.uint8); weg &= ~nah(hand, 5)   # die Hand selbst bleibt immer stehen
            daumen = nah((h > .5).astype(np.uint8), 41) & nah(hand, 41) & ~gleich & (lum > 50)                          # liegt zwischen Haar und Hand, fehlt in beiden Masken
            daumen = cv2.morphologyEx(daumen.astype(np.uint8), cv2.MORPH_OPEN, ell(5)); a = np.maximum(a, smooth(cv2.GaussianBlur(daumen.astype(np.float32), (0, 0), 1.4), .3, .7))
        weg = cv2.dilate(cv2.morphologyEx(weg.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)), np.ones((5, 5), np.uint8)).astype(np.float32)
        a = a * (1 - smooth(cv2.GaussianBlur(weg, (0, 0), 1.2), .25, .75))
        b = cv2.morphologyEx((a > .35).astype(np.uint8), cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7))); _, l, st, _ = cv2.connectedComponentsWithStats(b)
        gut = cv2.GaussianBlur(cv2.dilate(np.isin(l, [k for k in range(1, len(st)) if st[k, 4] > 900]).astype(np.uint8), np.ones((5, 5), np.uint8)).astype(np.float32), (0, 0), 1)
        gut = np.maximum(gut, smooth(cv2.GaussianBlur(sicher.astype(np.float32), (0, 0), 1), .2, .6)); a = np.where(zu > 0, a * gut, a).astype(np.float32); _, l, st, _ = cv2.connectedComponentsWithStats((a < .5).astype(np.uint8), connectivity=4)      # Splitter weg, kleine Loecher zu
        loch = np.isin(l, [k for k in range(1, len(st)) if st[k, 4] < 900]) & (zu > 0)
        return np.maximum(a, cv2.GaussianBlur(cv2.dilate(loch.astype(np.uint8), np.ones((3, 3), np.uint8)).astype(np.float32), (0, 0), .8))
    def wand(f, k):
        """Wanderndes "ohne": Wand, die im Rohfilm so hellgrau ist wie das Haar daneben und deshalb in der Haarmaske steckt. Alles Helle und Farblose im Vieleck ist Wand; schwarze Kleidung,
        Leder und Haut bleiben. Wirkt als Letztes auf die fertige Deckung, damit das Haar so allmaehlich in die Wand uebergeht, wie es gefilmt ist ("ohne_weich" = Weichheit des Randes in Quellpixeln)."""
        v = vieleck(wandert, k, sanft) if wandert else None
        if v is None: return None
        g = cv2.GaussianBlur(f.astype(np.float32), (0, 0), 1.6); return v * smooth(g @ np.array([.114, .587, .299], np.float32), 55, 105) * (1 - smooth(g[..., 2] - g[..., 1], 16, 28))
    voll = lambda a, h: a * 255 if h is None else np.maximum(a * 255, h)
    def fertig(f, a, h8, r, k, g=None, m=None):
        """Deckung ohne geschlossene Spalten, dazu aus zwickel.spalt: die Spalten, die dieses Bild schliessen wuerde, und wo es eine Fuellung zulaesst."""
        h = 0 if h8 is None else h8.astype(np.float32) / 255
        if h8 is not None: a = np.maximum(a, smooth(h, .35, .75))
        if r is not None: a = np.maximum(a, smooth(r.astype(np.float32) / 255, .35, .75))
        a = ohne(f, a, h, r, k)
        if h8 is None: return a, None, None
        a = zwickel.weg(f, a, h8, frei, c, k, m)
        return (a, *zwickel.spalt(f, a, h8, None if g is None else srgb(lin(tief.klar) * g), tief.v)) if SPALT else (a, None, None)
    tief = Raum(f'{src}/platte.png', float(spec.get('unschaerfe', 5)))                # der leere Raum, unscharf
    G = np.array([tief.licht(f, voll(a, h).astype(np.uint8)) for f, a, h in zip(F, A0, HM)], np.float32)
    if nur is None: G = glatt(G)
    def feld(name, k, weich, wert=None):
        """Felder `name` des Schnitts fuer Bild k als Karte mit weichem Rand: 1 im Feld, mit `wert` der siebte Eintrag des Feldes (`wert` gilt, wenn er fehlt). Ohne Feld None."""
        z = [q for q in c.get(name, ()) if len(q) < 6 or q[4] <= k <= q[5]]
        if not z: return None
        d = np.zeros(M[0].shape[:2], np.float32)
        for x0, y0, x1, y1, *t in z: d[y0:y1, x0:x1] = 1 if wert is None else t[2] if len(t) > 2 else wert
        return cv2.GaussianBlur(d, (0, 0), weich)
    def kasten(q, weich=8):
        d = np.zeros(M[0].shape[:2], np.float32); d[q[1]:q[3], q[0]:q[2]] = 1; return cv2.GaussianBlur(d, (0, 0), weich)
    def haarteil(k):
        """Felder "haarteil" des Schnitts fuer Bild k, am Rand weich, dazu ihre Farbgrenze und ob dort auch Fliederfarbenes zaehlt: Stuecke des Haarteils, die der verfolgten Haarmaske fehlen (Natur._nachtrag).
        Dazu "straehne": dasselbe als Vieleck [von, bis, Farbgrenze, [x, y], ...], fuer eine gezogene Straehne, die schraeg durchs Bild laeuft."""
        z = [q for q in c.get('haarteil', ()) if len(q) < 6 or q[4] <= k <= q[5]]; vieleck = [q for q in c.get('straehne', ()) if q[0] <= k <= q[1]]
        if not z and not vieleck: return None
        d = np.zeros(M[0].shape[:2], np.float32); g = np.full_like(d, 4); b = np.zeros_like(d)
        for x0, y0, x1, y1, *t in z:
            d[y0:y1, x0:x1] = 1; g[y0:y1, x0:x1] = np.maximum(g[y0:y1, x0:x1], t[2] if len(t) > 2 else 4)
            if len(t) > 3 and t[3]: b[y0:y1, x0:x1] = 1
        for _, _, grenze, *ecken in vieleck:
            v = cv2.fillPoly(np.zeros(d.shape, np.uint8), [np.array(ecken, np.int32)], 1) > 0; d[v] = b[v] = 1; g[v] = np.maximum(g[v], grenze)
        return cv2.GaussianBlur(d, (0, 0), 3), g, b
    R = [fertig(f, a, h8, r, j, g, m) for j, f, a, h8, r, g, m in zip(w, F, A0, HM, AM, G, M)]
    SP = [x[1] for x in R] if nur is not None else zwickel.ruhig([x[1] for x in R], [x[2] for x in R], [x[0] for x in R])      # ueber die Zeit beruhigt: keine Spalte, die von Bild zu Bild auf- und zugeht
    R = [x[0] for x in R]
    DW = [None] * len(w) if nur is not None else zwickel.gewicht([zwickel.ring(f, tief.klar, tief.v) for f in F])       # wie frei der Knopf am Sofa steht, ueber den Schnitt beruhigt
    L = []
    for j, f, a, h8, af, sp, dw, tp in zip(w, F, A0, HM, R, SP, DW, TP):              # erster Durchgang: was ist Motiv, was ist Haar
        m8 = voll(a, h8)
        if sp is not None: af, sp = zwickel.schliesse(af, sp); m8 = np.maximum(m8, sp * 255)   # geschlossene Spalten gehoeren zum Motiv; ob dort Haar steht, entscheidet der Look an der Farbe (Natur._bis_zur_hand)
        af, zu_ = zwickel.schwung(f, af, h8, frei, tp, c.get('auslauf', ()) if SCHWUNG else (), j)      # im Schwung verwischtes Haar laeuft weich aus; zu_: die Wand aus den Spitzen herausgerechnet
        af = zwickel.dinge(f, af, tief.klar, tief.v, dw)                              # der schwarze Knopf am Sofa gehoert zum Raum, auch wenn Haar oder Stoff daneben liegt
        if HAERCHEN:                                                                  # Andreas feine Haare ueber dem Scheitel, gemessen am leeren Raum
            af, zh = zwickel.haerchen(f, af, frei, c.get('ohren', {}).get(j, ()), vieleck('haerchen', j, 1))
            if zh is not None: zu_ = zh if zu_ is None else np.where(np.abs(zh) > np.abs(zu_), zh, zu_)
        da, wd = vieleck('bleibt', j, 4), wand(f, j)
        if wd is not None: af = (af * (1 - wd)).astype(np.float32)
        ko = vieleck('kontur', j, 1.2)
        if ko is not None: af = (af * (1 - ko)).astype(np.float32)
        if da is not None: af, m8 = np.maximum(af, da), np.maximum(m8, da * 255); zu_ = None if zu_ is None else zu_ * (1 - da)[..., None]
        look.streng, look.dazu = feld('haut', j, 4), haarteil(j)                      # "haut": hier liegt eine Hand oder ein Arm in der Haarmaske oder direkt daneben
        look.clips = kreise('clips', j); look.montur, look.lauf, look.lampe = feld('montur', j, 4), feld('verlauf', j, 8, 24), vieleck('lampe', j); look.wand = None if da is None or wd is None else vieleck(wandert, j, sanft)       # "montur": helle Kante der Montur, keine Haut. "verlauf": Haar endet vor gleich grauer Wand
        karten = look.gewichte(f if zu_ is None else np.clip(f + zu_, 0, 255), m8, h8); L.append([af.astype(np.float16), None if zu_ is None else zu_.astype(np.float16), {q: v if v is None or np.isscalar(v) else v.astype(np.float16) for q, v in karten.items()}, None if fx is None else look.hand])
    A0 = R = SP = DW = TP = PM = AM = None; M = M[:1]                                # ab hier zaehlen nur noch L, F, HM und G: Ein langer Schnitt braucht sonst ueber 5 GB
    if nur is None and STETIG:                                                        # ueber den ganzen Schnitt beruhigt: Wo der Film dasselbe zeigt, faellt auch dieselbe Entscheidung
        null = lambda v: np.zeros(M[0].shape[:2], np.float16) if v is None else v; Q = stetig(F, [[x[0] for x in L], *([null(x[2][q]) for x in L] for q in ('w', 'naht', 'hell'))], STETIG)
        for x, af, w_, naht, hell in zip(L, *Q):
            x[0] = af.astype(np.float16); x[2].update(w=w_.astype(np.float16), **{q: v.astype(np.float16) for q, v in (('naht', naht), ('hell', hell)) if x[2][q] is not None})
        del Q, x, af, w_, naht, hell
    for i, (j, f, fd, h8, g) in enumerate(zip(w, F, FD, HM, G)):                      # zweiter Durchgang: Farbe
        af, zu_, karten, hand = L[i]; L[i] = None; af = af.astype(np.float32); karten = {q: v if v is None or np.isscalar(v) else v.astype(np.float32) for q, v in karten.items()}
        for q in c.get('faser', ()):                                                  # Haarspitzen vor einer Wandluecke laufen Straehne fuer Straehne lang aus, statt rund ausgestanzt zu enden. Jedes Feld hat seine eigene Straehnenrichtung
            if q[4] <= j <= q[5]: af, karten['w'] = zwickel.faser(f, af, karten['w'], kasten(q), *q[6:])
        b = gross(nr(j), fd, f, karten['w'])
        if zu_ is not None: zu_ = zu_.astype(np.float32); f, b = np.clip(f + zu_, 0, 255), np.clip(b + cv2.resize(zu_, (LW, LH), interpolation=cv2.INTER_LINEAR), 0, 255)
        if gleitet: look.belichten(**{q: [float(np.interp(j, v[:, 0], x)) for x in v.T[1:]] for q, v in gleitet.items()})
        O = look.faerben(f, b, karten); tn = feld('wandton', j, 4, 4); da = None if tn is None else vieleck('bleibt', j, 4)
        if da is not None:                                                            # "wandton": Die echte Wand in "bleibt" hat neben grauem Haar ihr Rot verloren (Kompression), hier bekommt sie es zurueck
            tn = cv2.resize((tn * da * (1 - karten['w'])).astype(np.float32), (LW, LH), interpolation=cv2.INTER_LINEAR) * smooth(O @ _Y, 90, 130); wo = tn > .02
            if wo.any(): q = cv2.cvtColor(O[wo][:, None].astype(np.float32) / 255, cv2.COLOR_BGR2LAB); q[:, 0, 1] += tn[wo]; O[wo] = np.clip(cv2.cvtColor(q, cv2.COLOR_LAB2BGR)[:, 0] * 255, 0, 255)
        if h8 is not None and fx is not None:                                         # simulierte Farbe: in Quellgroesse rechnen, als Verhaeltnis auf das grosse Bild legen (die Feinheit bleibt)
            klein = cv2.resize(O, (f.shape[1], f.shape[0]), interpolation=cv2.INTER_AREA)
            neu = fx(klein, h8.astype(np.float32) / 255 * (1 if hand is None else 1 - hand), j, look.w)
            if neu is not klein: O = np.clip(O * cv2.resize((neu + 6) / (klein + 6), (LW, LH), interpolation=cv2.INTER_LINEAR), 0, 255)
        yield O, af, tief(g)

ZEIT = json.load(open(src + '/zeit.json'))['o'] if os.path.exists(src + '/zeit.json') else None      # Arbeitsbild -> Bild der Originaldatei (tools/zuordnung.py)
ORIGINAL = src + '/original.mp4' if ZEIT and os.path.exists(src + '/original.mp4') and not os.environ.get('ARBEITSKOPIE') else None   # liegt das Original da, laufen seine Bilder der Reihe nach
INV = {}
for _w, _j in enumerate(ZEIT or []): INV.setdefault(_j, _w)                                          # Originalbild -> erstes Arbeitsbild, das es zeigt

_ohr = os.path.dirname(os.path.abspath(__file__)) + '/../src/data/ohrring.json'
OHR = json.load(open(_ohr))['bahn'] if os.path.exists(_ohr) else {}         # Bild der Originaldatei -> Mittelpunkte der Ohrringe (tools/ohrring.py)
_mund = os.path.dirname(_ohr) + '/mund.json'
MUND = json.load(open(_mund)) if os.path.exists(_mund) and os.environ.get('MUND', '1') != '0' else {}      # Bild der Originaldatei -> Mundwinkel (tools/mund.py); MUND=0 = Zaehne wie der Rest geschaerft
SPALT = os.environ.get('SPALT', '1') != '0'                                 # schmale Spalten zwischen Haar und Hand schliessen (zwickel.spalt); SPALT=0 = aus
WAND = float(os.environ.get('WAND', 6))                                     # so weich (Quellpixel) geht das Haargold am Rand eines wandernden "ohne" in die Wand ueber
STETIG = int(os.environ.get('STETIG', 3))                                    # so viele Bilder davor und danach zaehlen beim Beruhigen mit (stetig.py); STETIG=0 = aus
HAERCHEN = os.environ.get('HAERCHEN', '1') != '0'                           # Andreas feine abstehende Haare aus dem Vergleich mit dem leeren Raum (zwickel.haerchen); HAERCHEN=0 = aus
SCHWUNG = os.environ.get('SCHWUNG', '1') != '0'                             # verwischte Haarspitzen gehen weich in den Raum ueber (zwickel.schwung); SCHWUNG=0 = aus
SCHAERFE = json.loads(os.environ.get('SCHAERFE', '[0.8, 0.3, 1.5]'))      # Schaerfe der hochgerechneten Bilder (look.scharf): fein, mittel, Schwelle; [0, 0, 0] = aus

def gross(k, fd, roh=None, haar=None):
    """Das Bild zum Zeigen in Ebenengroesse: hochgerechnet aus dem Original (tools/hochrechnen.py), wenn es das Bild gibt, sonst klassisch vergroessert.
    Mit dem Rohbild `roh` und dem Haargewicht `haar` bleiben die Zaehne von der Schaerfe ausgenommen (tools/mund.py)."""
    p = f"{src}/hoch/o{k if ORIGINAL else ZEIT[min(k, len(ZEIT) - 1)]:05d}.png" if ZEIT else f'{src}/hoch/{k:05d}.png'
    if os.path.exists(p):
        b = cv2.imread(p).astype(np.float32)
        if b.shape[:2] != (LH, LW): b = cv2.resize(b, (LW, LH), interpolation=cv2.INTER_AREA)
        s, ecken = scharf(b, *SCHAERFE), MUND.get(str(k)) if ORIGINAL and roh is not None else None
        return s if ecken is None else zaehne(s, b, roh, ecken, haar if isinstance(haar, np.ndarray) else None)
    if os.path.isdir(src + '/hoch'): print('hochgerechnetes Bild fehlt, klassisch vergroessert:', p, flush=True)
    return upscale(fd.astype(np.float32), LW, LH)

def fuehre(I, p, r, eps):
    """Kantentreues Glaetten von p entlang der Kanten des Bildes I (guided filter)."""
    b = lambda x: cv2.boxFilter(x, -1, (r, r)); mI, mp = b(I), b(p); a = (b(I * p) - mI * mp) / (b(I * I) - mI * mI + eps)
    return b(a) * I + b(mp - a * mI)

def freistellung(a, O=None):
    """Freistellung in Ebenengroesse. Mit dem fertigen Bild O legt sich die Kante auf die echte Kontur im grossen Bild, statt zwei Pixel breit zu verlaufen."""
    A = smooth(cv2.resize(a, (LW, LH), interpolation=cv2.INTER_CUBIC), .07, .93)
    if O is None: return A
    g = smooth(fuehre(O @ _Y / 255, A, 11, 3e-4), .12, .88)
    k = cv2.GaussianBlur(cv2.dilate(((A > .03) & (A < .97)).astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9))).astype(np.float32), (0, 0), 2)
    return np.clip(A * (1 - k) + g * k, 0, 1)

def schneide(job):
    i, c, start, f0, n = job; vr = pipe(f'{seg}/{i:02d}-raum.mp4', 15)
    for j, (O, a, r) in enumerate(bilder(c, f0, n)):
        A = freistellung(a, O); k = start + j                                        # Farbe und Deckung einzeln durch die Kamera: das Bild ist ueberall gueltig, nichts saeumt
        vr.stdin.write(fahrt(r, k, weich=True).clip(0, 255).astype(np.uint8).tobytes())
        e = (np.dstack([fahrt(O, k), fahrt(A, k) * 255]) + .5).clip(0, 255).astype(np.uint8)
        e[cv2.dilate(e[..., 3], np.ones((9, 9), np.uint8)) == 0, :3] = 0                # wo nichts zu sehen ist, steht Schwarz: kleinere Datei, gleiches Bild
        cv2.imwrite(f'{out}/fg/{k:04d}.png', e, [cv2.IMWRITE_PNG_COMPRESSION, 1])
    vr.stdin.close(); vr.wait()
    return f"{c['id']} {n}"

def verteile(f, jobs, kerne):
    """Jeder Schnitt laeuft in einem eigenen Prozess, hoechstens `kerne` zugleich: Danach gehoert sein Speicher wieder dem Rechner (ein langer Schnitt braucht 3 bis 4 GB).
    Nimmt das System einem Prozess das Leben, weil der Speicher nicht reicht, laufen die anderen Schnitte zu Ende, und der Bau bricht mit den Namen der fehlenden ab."""
    from multiprocessing import get_context
    from multiprocessing.connection import wait
    ctx = get_context('fork'); offen, laeuft, fehlt = list(jobs), {}, []
    while offen or laeuft:
        while offen and len(laeuft) < kerne: j = offen.pop(0); p = ctx.Process(target=f, args=(j,)); p.start(); laeuft[p.sentinel] = p, j
        for s in wait(list(laeuft)):
            p, j = laeuft.pop(s); p.join()
            if p.exitcode: fehlt.append(j[1]['id']); print(f"{j[1]['id']} abgebrochen, Code {p.exitcode}", '(zu wenig Speicher?)' if p.exitcode == -9 else '', flush=True)
            else: yield j
    if fehlt: raise SystemExit(f"Diese Schnitte fehlen: {', '.join(fehlt)}. Nur sie neu bauen: NUR={','.join(fehlt)}, mit weniger KERNE.")

def probe(job):
    """Drei Bilder je Schnitt: oben vor dem unscharfen Raum, unten auf Pink (Freistellung)."""
    i, c, start, f0, n = job; R = []
    ks = sorted({1, n // 2, n - 2})
    for k, (O, a, r) in zip(ks, bilder(c, f0, n, ks)):
        A = freistellung(a, O)[..., None]; z = [np.clip(O * A + g * (1 - A), 0, 255).astype(np.uint8)[340:] for g in (cv2.resize(r, (LW, LH), interpolation=cv2.INTER_CUBIC), np.array((200, 120, 220), np.float32))]
        t = np.vstack(z); cv2.putText(t, f"{c['id']} {(f0 + k) / FPS:.2f}", (16, 60), 0, 2, (0, 0, 0), 4); R.append(cv2.resize(t, None, fx=.24, fy=.24, interpolation=cv2.INTER_AREA))
    return i, np.hstack(R)

jobs, cuts, k = [], [], 0
for ci, c in enumerate(spec['cuts']):
    f0, n = round(c['in'] * FPS), round(c['out'] * FPS) - round(c['in'] * FPS)
    cuts.append(dict(id=c['id'], start=k, frames=n, src=f0))
    jobs.append((ci, c, k, f0, n + (spec.get('nachlauf', 0) if ci == len(spec['cuts']) - 1 else 0))); k += n   # Bild laeuft unter der Blende weiter
if __name__ == '__main__' and not os.environ.get('NUR_META'):
    from multiprocessing import Pool
    nur = os.environ.get('NUR', '').split(',') if os.environ.get('NUR') else None      # NUR=hook,joker baut nur diese Schnitte neu
    if os.environ.get('PROBE'):                                                         # PROBE=bild.jpg zeigt nur drei Bilder je Schnitt
        with Pool(int(os.environ.get('KERNE', 3))) as pool: R = [r for _, r in sorted(pool.imap_unordered(probe, [j for j in jobs if not nur or j[1]['id'] in nur]), key=lambda x: x[0])]
        while len(R) % 4: R.append(np.zeros_like(R[0]))
        R = [r if r.shape[1] == R[0].shape[1] else cv2.copyMakeBorder(r, 0, 0, 0, R[0].shape[1] - r.shape[1], cv2.BORDER_CONSTANT) for r in R]
        cv2.imwrite(os.environ['PROBE'], np.vstack([np.hstack(R[i:i + 4]) for i in range(0, len(R), 4)])); sys.exit()
    for j in verteile(schneide, sorted([j for j in jobs if not nur or j[1]['id'] in nur], key=lambda j: -j[4]), int(os.environ.get('KERNE', 3))): print(spec['id'], j[1]['id'], j[4], flush=True)
    open(f'{seg}/raum.txt', 'w').write(''.join(f"file '{i:02d}-raum.mp4'\n" for i in range(len(jobs))))
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-i', f'{seg}/raum.txt', '-c', 'copy', '-movflags', '+faststart', f'{out}/raum.mp4'], check=True)
words = []
if len(sys.argv) > 4:
    for a, b, w, *_ in json.load(open(sys.argv[4])):
        for c in cuts:
            f = a * FPS - c['src']
            if -2 <= f < c['frames'] - 1: words.append(dict(w=w, f0=max(c['start'], round(c['start'] + f)), f1=round(c['start'] + min(c['frames'], b * FPS - c['src'])), cut=c['id'])); break
n0 = cuts[-1]['start'] + cuts[-1]['frames']
if __name__ == '__main__':
    meta = json.dumps(dict(id=spec['id'], fps=FPS, frames=n0, bild=n0 + spec.get('nachlauf', 0), abspann=spec.get('abspann', 0), cuts=cuts, words=words, kamera='@K@'), ensure_ascii=False, indent=1)
    open(os.path.dirname(__file__) + f"/../src/data/{spec['id']}.json", 'w').write(meta.replace('"@K@"', json.dumps([kamera(f) for f in range(n0 + spec.get('nachlauf', 0))], separators=(',', ':'))))
print('fertig', spec['id'], n0, 'Frames', '+', spec.get('nachlauf', 0))
