"""Schnitt + Look + Freistellung fuer ein Reel.
Aufruf: build.py reels/<id>.json ordner_quelle public [woerter.json]

Erzeugt in public/<id>/:
  bg.mp4     Bild im korrigierten Look, 1080x1920
  paper.mp4  derselbe Raum als Papierwand (ohne Person)
  fg/*.webp  Andrea und Haarteil freigestellt, mit weichem Wandschatten
und src/data/<id>.json mit Schnittpunkten und Wortzeiten in Reel-Frames.
"""
import sys, os, json, subprocess, glob
import cv2, numpy as np
sys.path.insert(0, os.path.dirname(__file__))
from look import Look, upscale, straehnen, smooth, W, H
from frei import Frei
import zwickel
cv2.setNumThreads(1)
FPS = 30
spec = json.load(open(sys.argv[1])); src, pub = sys.argv[2], sys.argv[3]
out = f"{pub}/{spec['id']}"; seg = out + '/seg'; os.makedirs(out + '/fg', exist_ok=True); os.makedirs(seg, exist_ok=True)
CREAM = np.array([241, 247, 251], np.float32); SH = np.array([28, 42, 60], np.float32)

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

yy, xx = np.mgrid[0:480, 0:270].astype(np.float32)
glow = np.exp(-(((xx - 70) / 190) ** 2 + ((yy - 90) / 230) ** 2))[..., None]

def paper(o, a):
    s = cv2.resize(o, (270, 480), interpolation=cv2.INTER_AREA); m = cv2.resize(a, (270, 480), interpolation=cv2.INTER_AREA)
    m = cv2.dilate(m, np.ones((9, 9), np.uint8)); k = (1 - m)[..., None]
    n = cv2.GaussianBlur(k, (0, 0), 7)[..., None]; w = cv2.GaussianBlur(k, (0, 0), 60)[..., None]
    near = cv2.GaussianBlur(s * k, (0, 0), 7) / (n + 1e-3); far = cv2.GaussianBlur(s * k, (0, 0), 60) / (w + 1e-3)
    q = smooth(n, .05, .5); room = near * q + far * (1 - q)
    p = room * .17 + CREAM * .83
    p = p + glow * 5 - (1 - glow) * 5
    return cv2.resize(np.clip(p, 0, 255), (W, H), interpolation=cv2.INTER_CUBIC)

def bilder(c, f0, n, nur=None, nur_maske=False):
    """Je Bild: fertiges Bild in Endgroesse und Freistellung in Quellgroesse. nur = Liste einzelner Bilder (fuer die Probe)."""
    w = list(range(n)) if nur is None else nur; off = lambda x: f0 - round(x['start'] * FPS)
    hol = lambda it: [x for k, x in enumerate(it) if k in w]
    look = Look(); frei = Frei(f'{src}/platte.png', mehr=c.get('mehr', False)); extra, arm, fx = c.get('haar'), c.get('arm'), None
    if c.get('farbe'):
        from haircolor import HairColor
        fx = HairColor(c['farbe'])
    F, M = hol(clip(src + '/base30.mp4', f0, n)), hol(matte(f0, n)); leer = [None] * len(w)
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
    if nur_maske:
        for k, f, a, h8, r in zip(w, F, A0, HM, AM): yield None, fertig(f, a, h8, r, k), None
        return
    look.eichen(F, [voll(a, h) for a, h in zip(A0, HM)])
    for j, f, a, h8, r in zip(w, F, A0, HM, AM):
        o = look(f, voll(a, h8), h8)
        if h8 is not None and fx is not None: o = fx(o, h8.astype(np.float32) / 255, j)
        a = fertig(f, a, h8, r, j); ab = look.ab
        if fx is not None and fx.bunt is not None:          # simulierte Farbe bekommt keine goldenen Originalstraehnen
            q = look.w > .5; ab = ab + ((np.median(ab[q], 0) if q.any() else 0) - ab) * fx.bunt[..., None]
        yield straehnen(upscale(o), look.w, ab), a, o

def freistellung(a): return smooth(cv2.resize(a, (W, H), interpolation=cv2.INTER_CUBIC), .07, .93)

def schneide(job):
    i, c, start, f0, n = job; schnell = bool(os.environ.get('MASKE'))        # MASKE=1 erneuert nur Freistellung und Papier, die Farbe kommt aus dem letzten Bau
    alt = clip(f'{seg}/{i:02d}-bg.mp4', 0, n) if schnell else None
    vb, vp = None if schnell else pipe(f'{seg}/{i:02d}-bg.mp4', 13), pipe(f'{seg}/{i:02d}-paper.mp4', 15)
    for j, (O, a, o) in enumerate(bilder(c, f0, n, nur_maske=schnell)):
        A = freistellung(a)
        if schnell: O = o = next(alt).astype(np.float32)
        else: vb.stdin.write(O.astype(np.uint8).tobytes())
        vp.stdin.write(paper(o, a).astype(np.uint8).tobytes())
        small = cv2.resize(A, (W // 4, H // 4), interpolation=cv2.INTER_AREA)
        sh = cv2.GaussianBlur(cv2.warpAffine(small, np.float32([[1, 0, 5], [0, 1, 8]]), (W // 4, H // 4), borderMode=cv2.BORDER_REPLICATE), (0, 0), 9)
        sh = cv2.resize(sh, (W, H), interpolation=cv2.INTER_LINEAR) * .24 * (1 - A)
        al = A + sh; rgb = (O * A[..., None] + SH * sh[..., None]) / (al[..., None] + 1e-4)
        cv2.imwrite(f'{out}/fg/{start + j:04d}.webp', np.dstack([rgb, al * 255]).clip(0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 90])
    for v in (vb, vp):
        if v: v.stdin.close(); v.wait()
    return f"{c['id']} {n}"

def probe(job):
    """Drei Bilder je Schnitt: oben auf Papier (Farbe), unten auf Pink (Freistellung)."""
    i, c, start, f0, n = job; R = []
    ks = sorted({1, n // 2, n - 2})
    for k, (O, a, _) in zip(ks, bilder(c, f0, n, ks)):
        A = freistellung(a)[..., None]; z = [np.clip(O * A + np.array(g, np.float32) * (1 - A), 0, 255).astype(np.uint8)[340:] for g in ((230, 240, 247), (200, 120, 220))]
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
    for w in ('bg', 'paper'):
        open(f'{seg}/{w}.txt', 'w').write(''.join(f"file '{i:02d}-{w}.mp4'\n" for i in range(len(jobs))))
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-i', f'{seg}/{w}.txt', '-c', 'copy', '-movflags', '+faststart', f'{out}/{w}.mp4'], check=True)
words = []
if len(sys.argv) > 4:
    for a, b, w, *_ in json.load(open(sys.argv[4])):
        for c in cuts:
            f = a * FPS - c['src']
            if -2 <= f < c['frames'] - 1: words.append(dict(w=w, f0=max(c['start'], round(c['start'] + f)), f1=round(c['start'] + min(c['frames'], b * FPS - c['src'])), cut=c['id'])); break
os.makedirs(os.path.dirname(__file__) + '/../src/data', exist_ok=True)
n0 = cuts[-1]['start'] + cuts[-1]['frames']
json.dump(dict(id=spec['id'], fps=FPS, frames=n0, bild=n0 + spec.get('nachlauf', 0), abspann=spec.get('abspann', 0), cuts=cuts, words=words), open(os.path.dirname(__file__) + f"/../src/data/{spec['id']}.json", 'w'), ensure_ascii=False, indent=1)
print('fertig', spec['id'], n0, 'Frames', '+', spec.get('nachlauf', 0))
