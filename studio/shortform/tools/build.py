"""Schnitt + Look + Freistellung fuer ein Reel.
Aufruf: build.py reels/<id>.json ordner_quelle public [woerter.json]

Erzeugt in public/<id>/, fertig fuer 1080x1920:
  raum.mp4   der leere Raum, unscharf wie hinter einer offenen Blende (ohne Person)
  fg/*.webp  Andrea und Haarteil im Naturlook (tools/natur.py), freigestellt, damit Schrift hinter ihnen stehen kann
und src/data/<id>.json mit Schnittpunkten, Wortzeiten und der Kamerafahrt je Bild.

Schaerfe: Gerechnet wird in Ebenengroesse 1152x2048 (doppelte Quelle). Bildquelle je Frame ist <quelle>/hoch/NNNNN.png (hochgerechnet,
tools/hochrechnen.py), sonst die entblockte Quelle klassisch vergroessert. Masken, Haargewichte und Farbstich kommen immer aus der rohen
Quelle in 576x1024. Die Kamerafahrt ("kamera" je Schnitt in reels/<id>.json: Zoom von/nach, Zielpunkt) wird hier mit Lanczos eingerechnet:
Der Browser skaliert beim Rendern nur bilinear, das kostet rund ein Viertel der Feinzeichnung. Remotion zeigt die Ebenen deshalb 1:1.
"""
import sys, os, json, subprocess, glob
import cv2, numpy as np
sys.path.insert(0, os.path.dirname(__file__))
from look import upscale, smooth, W, H
from natur import Natur, Raum
from frei import Frei
import zwickel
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

def clip(path, f0, n, gray=False):
    c = cv2.VideoCapture(path); c.set(cv2.CAP_PROP_POS_FRAMES, f0); letzt = None
    for _ in range(n):
        ok, f = c.read()
        if ok: letzt = f
        elif letzt is None: raise SystemExit(f'{path}: Frame fehlt')          # hinter dem Filmende bleibt das letzte Bild stehen (nur unter der Blende)
        yield letzt[..., 0] if gray else letzt

def matte(f0, n):
    """Personenmaske aus den Teilstuecken in <quelle>/matte (Name = Startsekunde)."""
    parts = sorted((float(os.path.basename(p)[:-4]), p) for p in glob.glob(src + '/matte/*.mkv'))
    k = f0
    while k < f0 + n:
        s, p = [q for q in parts if round(q[0] * FPS) <= k][-1]
        nxt = [round(q[0] * FPS) for q in parts if q[0] > s]; end = min(f0 + n, nxt[0] if nxt else 10**9)
        yield from clip(p, k - round(s * FPS), end - k, True); k = end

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
    look = Natur(**LOOK); frei = Frei(f'{src}/platte.png', mehr=c.get('mehr', False)); extra, arm, fx = c.get('haar'), c.get('arm'), None
    if c.get('farbe'):
        from haircolor import HairColor
        fx = HairColor(c['farbe'])
    F, M = hol(clip(src + '/base30.mp4', f0, n)), hol(matte(f0, n)); leer = [None] * len(w)
    FD = hol(clip(src + '/base30d.mp4', f0, n)) if os.path.exists(src + '/base30d.mp4') else F        # entblockte Quelle fuer das Bild, die rohe fuer die Masken
    HM = hol(clip(f"{src}/{extra['datei']}", off(extra), n, True)) if extra else leer
    PM = hol(clip(f"{src}/{extra['person'] if isinstance(extra['person'], str) else extra['datei'][:-4] + 'p.mkv'}", off(extra), n, True)) if extra and extra.get('person') else leer
    AM = hol(clip(f"{src}/{arm['datei']}", off(arm), n, True)) if arm else leer      # Hand, die der Freistellung fehlt
    if extra and off(extra) == 0 and w[:2] == [0, 1]: HM[0], PM[0] = HM[1], PM[1]          # das erste Bild der Verfolgung ist nur grob
    if extra and extra.get('spitzen'):                                                # die beiden oberen Spitzen der V-Montur samt Clips gehoeren zum Haarteil
        t = json.load(open(os.path.dirname(os.path.abspath(__file__)) + '/../src/data/spur-v-topper.json'))['back']; q = lambda n, k: np.array(t['pts'][n][min(len(t['pts'][n]) - 1, max(0, f0 + k - t['start']))]) * .5333
        for i, k in enumerate(w):
            h = HM[i].copy()
            for o_, u_, vz in (('c1', 'c4', -1), ('c3', 'c5', 1)):
                a, b = q(o_, k), q(u_, k); r = a + (a - b) / np.linalg.norm(a - b) * 17
                cv2.line(h, tuple(int(v) for v in r), tuple(int(v) for v in a * .35 + b * .65), 255, 33, cv2.LINE_AA)
            HM[i] = h
    if c.get('ohne'):                                                                 # Vieleck, in dem kein Haar liegt (Moebelkante neben dem Arm)
        raum = cv2.imread(src + '/platte.png').astype(np.float32)
        zu = cv2.fillPoly(np.zeros_like(M[0]), [np.array(c['ohne'], np.int32)], 255); HM = [h if h is None else np.minimum(h, 255 - zu) for h in HM]
    A0 = [frei(f, m, h, p) / 255 for f, m, h, p in zip(F, M, HM, PM)]
    def ohne(f, a, h, r):
        """Im gesperrten Vieleck faellt weg, was dem leeren Raum gleicht oder weder Haut noch schwarze Kleidung ist."""
        if not c.get('ohne'): return a
        g = cv2.GaussianBlur(f.astype(np.float32), (0, 0), 1.6); lum, rot = g @ np.array([.114, .587, .299], np.float32), g[..., 2] - g[..., 1]
        gleich = np.abs(g - cv2.GaussianBlur(raum, (0, 0), 1.6)).max(2) < 30; weg = (zu > 0) & (lum > 50) & (rot < 24) & (gleich | (lum > 150) & (rot < 12))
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
        a = np.where(zu > 0, a * gut, a).astype(np.float32); _, l, st, _ = cv2.connectedComponentsWithStats((a < .5).astype(np.uint8), connectivity=4)      # Splitter weg, kleine Loecher zu
        loch = np.isin(l, [k for k in range(1, len(st)) if st[k, 4] < 900]) & (zu > 0)
        return np.maximum(a, cv2.GaussianBlur(cv2.dilate(loch.astype(np.uint8), np.ones((3, 3), np.uint8)).astype(np.float32), (0, 0), .8))
    voll = lambda a, h: a * 255 if h is None else np.maximum(a * 255, h)
    def fertig(f, a, h8, r, k):
        h = 0 if h8 is None else h8.astype(np.float32) / 255
        if h8 is not None: a = np.maximum(a, smooth(h, .35, .75))
        if r is not None: a = np.maximum(a, smooth(r.astype(np.float32) / 255, .35, .75))
        a = ohne(f, a, h, r)
        return a if h8 is None else zwickel.weg(f, a, h8, frei, c, k)
    tief = Raum(f'{src}/platte.png', float(spec.get('unschaerfe', 5)))                # der leere Raum, unscharf
    G = np.array([tief.licht(f, voll(a, h).astype(np.uint8)) for f, a, h in zip(F, A0, HM)], np.float32)
    if nur is None: G = glatt(G)
    if c.get('haut'):                                                                 # Rechtecke, in denen Hand oder Arm in der Haarmaske liegt
        look.streng = np.zeros(M[0].shape[:2], np.float32)
        for x0, y0, x1, y1 in c['haut']: look.streng[y0:y1, x0:x1] = 1
        look.streng = cv2.GaussianBlur(look.streng, (0, 0), 4)
    for j, f, fd, a, h8, r, g in zip(w, F, FD, A0, HM, AM, G):
        O = look(f, voll(a, h8), h8, gross(f0 + j, fd))
        if h8 is not None and fx is not None:                                         # simulierte Farbe: in Quellgroesse rechnen, als Verhaeltnis auf das grosse Bild legen (die Feinheit bleibt)
            klein = cv2.resize(O, (f.shape[1], f.shape[0]), interpolation=cv2.INTER_AREA)
            neu = fx(klein, h8.astype(np.float32) / 255 * (1 if look.hand is None else 1 - look.hand), j)
            if neu is not klein: O = np.clip(O * cv2.resize((neu + 6) / (klein + 6), (LW, LH), interpolation=cv2.INTER_LINEAR), 0, 255)
        yield O, fertig(f, a, h8, r, j), tief(g)

ZEIT = json.load(open(src + '/zeit.json'))['o'] if os.path.exists(src + '/zeit.json') else None      # Arbeitsbild -> Bild der Originaldatei (tools/zuordnung.py)

def gross(k, fd):
    """Das Bild zum Zeigen in Ebenengroesse: hochgerechnet aus dem Original (tools/hochrechnen.py), wenn es das Bild gibt, sonst klassisch vergroessert."""
    p = f"{src}/hoch/o{ZEIT[min(k, len(ZEIT) - 1)]:05d}.png" if ZEIT else f'{src}/hoch/{k:05d}.png'
    if os.path.exists(p):
        b = cv2.imread(p)
        return b if b.shape[:2] == (LH, LW) else cv2.resize(b, (LW, LH), interpolation=cv2.INTER_AREA)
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
        cv2.imwrite(f'{out}/fg/{k:04d}.webp', np.dstack([fahrt(O, k), fahrt(A, k) * 255]).clip(0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 96])
    vr.stdin.close(); vr.wait()
    return f"{c['id']} {n}"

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
    with Pool(int(os.environ.get('KERNE', 3))) as pool:
        for r in pool.imap_unordered(schneide, sorted([j for j in jobs if not nur or j[1]['id'] in nur], key=lambda j: -j[4])): print(spec['id'], r, flush=True)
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
