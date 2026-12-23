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
from look import Look, upscale, smooth, W, H
from frei import Frei
cv2.setNumThreads(1)
FPS = 30
spec = json.load(open(sys.argv[1])); src, pub = sys.argv[2], sys.argv[3]
out = f"{pub}/{spec['id']}"; seg = out + '/seg'; os.makedirs(out + '/fg', exist_ok=True); os.makedirs(seg, exist_ok=True)
CREAM = np.array([241, 247, 251], np.float32); SH = np.array([28, 42, 60], np.float32)

def clip(path, f0, n, gray=False):
    c = cv2.VideoCapture(path); c.set(cv2.CAP_PROP_POS_FRAMES, f0)
    for _ in range(n):
        ok, f = c.read()
        if not ok: raise SystemExit(f'{path}: Frame fehlt')
        yield f[..., 0] if gray else f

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

def schneide(job):
    i, c, start, f0, n = job
    look = Look(); frei = Frei(f'{src}/platte.png', mehr=c.get('mehr', False)); extra = c.get('haar'); vb, vp = pipe(f'{seg}/{i:02d}-bg.mp4', 13), pipe(f'{seg}/{i:02d}-paper.mp4', 15)
    ex = clip(f"{src}/{extra['datei']}", f0 - round(extra['start'] * FPS), n, True) if extra else None
    arm = clip(f"{src}/{c['arm']['datei']}", f0 - round(c['arm']['start'] * FPS), n, True) if c.get('arm') else None      # Hand, die der Freistellung fehlt
    fx = None
    if c.get('farbe'):
        from haircolor import HairColor
        fx = HairColor(c['farbe'])
    for j, (f, m) in enumerate(zip(clip(src + '/base30.mp4', f0, n), matte(f0, n))):
        h8 = next(ex) if ex is not None else None
        a = frei(f, m, h8) / 255; o = look(f, a * 255 if h8 is None else np.maximum(a * 255, h8))
        if ex is not None:
            h = h8.astype(np.float32) / 255
            if fx is not None: o = fx(o, h, j)
            a = np.maximum(a, smooth(h, .35, .75))
        if arm is not None: a = np.maximum(a, smooth(next(arm).astype(np.float32) / 255, .35, .75))
        O = upscale(o); A = smooth(cv2.resize(a, (W, H), interpolation=cv2.INTER_CUBIC), .07, .93)
        vb.stdin.write(O.astype(np.uint8).tobytes()); vp.stdin.write(paper(o, a).astype(np.uint8).tobytes())
        small = cv2.resize(A, (W // 4, H // 4), interpolation=cv2.INTER_AREA)
        sh = cv2.GaussianBlur(cv2.warpAffine(small, np.float32([[1, 0, 5], [0, 1, 8]]), (W // 4, H // 4), borderMode=cv2.BORDER_REPLICATE), (0, 0), 9)
        sh = cv2.resize(sh, (W, H), interpolation=cv2.INTER_LINEAR) * .24 * (1 - A)
        al = A + sh; rgb = (O * A[..., None] + SH * sh[..., None]) / (al[..., None] + 1e-4)
        cv2.imwrite(f'{out}/fg/{start + j:04d}.webp', np.dstack([rgb, al * 255]).clip(0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 90])
    for v in (vb, vp): v.stdin.close(); v.wait()
    return f"{c['id']} {n}"

jobs, cuts, k = [], [], 0
for ci, c in enumerate(spec['cuts']):
    f0, n = round(c['in'] * FPS), round(c['out'] * FPS) - round(c['in'] * FPS)
    cuts.append(dict(id=c['id'], start=k, frames=n, src=f0))
    jobs.append((ci, c, k, f0, n + (spec.get('nachlauf', 0) if ci == len(spec['cuts']) - 1 else 0))); k += n   # Bild laeuft unter der Blende weiter
if __name__ == '__main__' and not os.environ.get('NUR_META'):
    from multiprocessing import Pool
    nur = os.environ.get('NUR', '').split(',') if os.environ.get('NUR') else None      # NUR=hook,joker baut nur diese Schnitte neu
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
