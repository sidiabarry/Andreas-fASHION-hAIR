"""Schnittplatz fuer die ruhigen Reels: wenige lange Einstellungen, Kamerafahrt, Schrift an der echten Wand hinter dem Haar, geschlossene Schleife.
Aufruf: koenig.py reels/koenig/<id>.json bild|ton|liste [ausgabe]     Umgebung: FILME (Ordner mit v1.mp4 ...), HOCH (Ordner mit v1/hoch/oNNNNN.png; fehlt er: schneller Rohschnitt), KERNE
Liste (Sekunden im Rohfilm bzw. im Reel, Orte als Anteil 0..1 des Rohbilds):
 schnitte: in, out, kamera [[sekunde_in_der_einstellung, x, y, zoom], ...], tempo [[rohsekunde, faktor], ...] (nur >= 1), ton sync|stumm
 texte: text, kursiv, at, bis, x, y (Mitte auf 1080x1920 bzw. bei ort=wand im Rohbild 0..1), gr, ort: vorn|wand, links (x = linker Rand), farbe, folge [x, y] (Punkt im Rohbild, an dem die Schrift mitlaeuft)
 faden: goldener Faden, den eine Nadel zieht. at, zug (Sekunden zum Ziehen), bis, weg (Sekunden zum Herausziehen), ort wand|vorn, dicke, gerade (keine Kurve), stich [an, aus] (Naehstich), nadel 0|1,
  punkte [[x, y], ...] oder formen [[sekunde_nach_at, [[x, y], ...]], ...] (der Faden geht weich von Form zu Form)
 schnitte duerfen eigene video-Nummern haben; zweit {video, in, kamera} + kante [[sekunde, x 0..1], ...]: rechts vom Faden laeuft die zweite Aufnahme
 faden schreibt ein Wort mit: wort, x, y (linker Rand, Grundlinie), breite (Anteil der Bildbreite); Strichfuehrung: Hershey-Schreibschrift
 linien: von [x, y], nach [x, y], at, bis, folge [x, y] (alles im Rohbild)
 stimme: in, out, at, db     geraeusche: art, at, db     musik: art, ton, wende, db, stille [[von, bis]]"""
import sys, os, json, subprocess, bisect, wave
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from licht import licht
HIER = os.environ.get('SCHNITTPLATZ') or os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); W, H, FPS, SR = 1080, 1920, 30, 48000
SPRUNG = int(os.environ.get('SPRUNG', 1))           # Vorschau: nur jedes n-te Bild
FILME, HOCH = os.environ.get('FILME', '.'), os.environ.get('HOCH', ''); WEICH = lambda t: t * t * t * (t * (6 * t - 15) + 10)
cv2.setNumThreads(1)

def zeiten(film):
    z = film + '.pts.json'
    if not os.path.exists(z):
        r = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'frame=pts_time', '-of', 'csv=p=0', film], capture_output=True, text=True).stdout.split()
        json.dump(sorted(float(x.split(',')[0]) for x in r if x[0].isdigit()), open(z, 'w'))
    return json.load(open(z))

def plan(R):
    """je Ausgabebild: (Einstellung, Sekunde in der Einstellung, [Rohbild], Tempo)"""
    P = []; start = []; Z = {}
    def nah(t, v=None):
        v = v or R['video']; T = Z.setdefault(v, zeiten(f"{FILME}/v{v}.mp4")); return min((i for i in (bisect.bisect_left(T, t) - 1, bisect.bisect_left(T, t)) if 0 <= i < len(T)), key=lambda i: abs(T[i] - t))
    for s, c in enumerate(R['schnitte']):
        start.append(len(P)); t, k = c['in'], 0; K = c.get('tempo')
        while t < c['out'] - .5 / FPS:
            v = np.interp(t, *zip(*K)) if K else 1.
            P.append((s, k / FPS, [nah(t, c.get('video'))] + ([nah(c['zweit']['in'] + k / FPS, c['zweit']['video'])] if 'zweit' in c else []), v)); t += v / FPS; k += 1
    return P, start

class Quelle:
    haar = None                                     # haar(n, f) -> f: gleicht nur das Haar aus, bevor licht() das ganze Bild abgleicht; das Bild ohne diesen Schritt liegt dann in vor[n]
    def __init__(s, v):
        s.v = v; s.film = f'{FILME}/v{v}.mp4'; s.c = {}; s.r = {}; s.vor = {}; s.cap = None; s.pos = -1
    def roh(s, n):
        if n in s.r: return s.r[n]
        if s.cap is None or n <= s.pos: s.cap = cv2.VideoCapture(s.film); s.pos = -1
        while s.pos < n: s.cap.grab(); s.pos += 1
        while len(s.r) > 8: s.r.pop(next(iter(s.r)))
        s.r[n] = s.cap.retrieve()[1]; return s.r[n]
    def bild(s, n):
        if n not in s.c:
            p = f'{HOCH}/v{s.v}/hoch/o{n:05d}.png'; f = (cv2.imread(p) if os.path.exists(p) else cv2.imread(p[:-3] + 'jpg')) if HOCH else None
            if HOCH and f is None and not os.environ.get('ROHBILD'): raise RuntimeError('fehlt ' + p)
            if f is None: f = cv2.resize(s.roh(n), (1152, 2048), interpolation=cv2.INTER_CUBIC)
            if len(s.c) > 6: s.c.pop(next(iter(s.c)))
            if HOCH:                                                                  # 60 % Netz, 40 % Original, sanft geschaerft: Einzelheiten ohne gemalte Straehnen und ohne gebuegelte Haut
                g = .6 * f.astype(np.float32) + .4 * cv2.resize(s.roh(n), (1152, 2048), interpolation=cv2.INTER_LANCZOS4).astype(np.float32); f = np.clip(g + .45 * (g - cv2.GaussianBlur(g, (0, 0), 1.5)) + .5, 0, 255).astype(np.uint8)
            if s.haar:
                if len(s.vor) > 6: s.vor.pop(next(iter(s.vor)))
                s.vor[n] = licht(f); f = s.haar(n, f)
            s.c[n] = licht(f)
        return s.c[n]
    def wand(s):
        """leeres Zimmer: haeufigster Wert je Bildpunkt ueber den ganzen Film (die Kamera steht fest)"""
        z = f'{s.film}.wand4.png'                                                     # mit leerwand.py gerechnet: Alpha 0 = dort sitzt sie immer, da ist nie Wand
        if os.path.exists(z): b = cv2.resize(cv2.imread(z, -1), (1152, 2048), interpolation=cv2.INTER_CUBIC); return licht(b[..., :3].copy()), (b[..., 3] > 127).astype(np.float32)
        z = f'{s.film}.wand.png'
        if not os.path.exists(z):
            N = len(zeiten(s.film)); cv2.imwrite(z, np.percentile(np.stack([s.roh(i) for i in range(5, N - 5, N // 60)]), 62, axis=0).astype(np.uint8))
        return licht(cv2.resize(cv2.imread(z), (1152, 2048), interpolation=cv2.INTER_CUBIC)), np.ones((2048, 1152), np.float32)

def wischen(q, f, n, v):
    """schnellere Stelle: ein einziges echtes Bild, entlang der gemessenen Bewegung verwischt (Nachbarbilder zu mitteln gaebe Doppelkanten)"""
    a, b = (cv2.cvtColor(q.roh(i), cv2.COLOR_BGR2GRAY) for i in (n, n + 1)); F = cv2.calcOpticalFlowFarneback(a, b, None, .5, 4, 25, 3, 7, 1.5, 0); h, w = f.shape[:2]
    F = cv2.resize(cv2.GaussianBlur(F, (0, 0), 4), (w, h)) * np.float32(w / a.shape[1] * (v - 1) * .6); y, x = np.mgrid[0:h, 0:w].astype(np.float32); g = np.zeros_like(f, np.float32); l = f.astype(np.float32) ** 2.2
    for u in np.linspace(-.5, .5, 9): g += cv2.remap(l, x + F[..., 0] * np.float32(u), y + F[..., 1] * np.float32(u), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
    return (g / 9) ** (1 / 2.2)

def linie(o, a, b, u, deck):
    """feine Messlinie mit Endstrichen, waechst von der Mitte nach aussen"""
    a, b = np.float32(a), np.float32(b); m = (a + b) / 2; a, b = m + (a - m) * u, m + (b - m) * u; r = (b - a) / (np.linalg.norm(b - a) + 1e-6); s = np.float32([-r[1], r[0]]) * 13; A = np.zeros(o.shape[:2], np.uint8)
    for p, e in ((a, b), (a - s, a + s), (b - s, b + s)): cv2.line(A, *(tuple(int(round(v * 16)) for v in z) for z in (p, e)), 255, 3, cv2.LINE_AA, 4)
    A = A.astype(np.float32) / 255; S = np.clip(cv2.GaussianBlur(A, (0, 0), 7) * 2.2, 0, .4)[..., None] * deck; A = A[..., None] * deck; o = o * (1 - S); return o * (1 - A) + A * np.float32([.882, .949, .984])

def person(q, n, f):
    """Personenmaske eines Rohbilds (RobustVideoMatting, lokal; Pfad in RVM): helle Haut und helle Wand liegen farblich zu nah beieinander"""
    global NETZ
    z = f'{q.film}.maske/{n}.png'
    if os.path.exists(z) and (m := cv2.imread(z, 0)) is not None: return m.astype(np.float32) / 255
    if NETZ is None:
        import onnxruntime as ort
        so = ort.SessionOptions(); so.intra_op_num_threads = 1; NETZ = ort.InferenceSession(os.environ.get('RVM', HIER + '/models/rvm.onnx'), so, providers=['CPUExecutionProvider'])
    x = cv2.cvtColor(cv2.resize(f, (720, 1280), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2RGB).astype(np.float32).transpose(2, 0, 1)[None]; r = [np.zeros([1, 1, 1, 1], np.float32)] * 4
    for _ in range(2): _, a, *r = NETZ.run(None, {'src': np.clip(x, 0, 1), 'r1i': r[0], 'r2i': r[1], 'r3i': r[2], 'r4i': r[3], 'downsample_ratio': np.array([.5], np.float32)})
    m = (np.clip(a[0, 0], 0, 1) * 255).astype(np.uint8); os.makedirs(os.path.dirname(z), exist_ok=True); t = f'{z}.{os.getpid()}.png'; cv2.imwrite(t, m); os.replace(t, z); return m.astype(np.float32) / 255
NETZ = None

def kurve(p, form, gerade=False, n=560):
    """Stuetzpunkte (Anteile) -> n gleich weit entfernte Punkte auf einer weichen Kurve"""
    p = np.float64(p) * (form[1], form[0])
    if not gerade and len(p) > 2:
        q = np.vstack([2 * p[0] - p[1], p, 2 * p[-1] - p[-2]]); u = np.linspace(0, 1, 40, endpoint=False)[:, None]; k = []
        for a, b, c, d in zip(q, q[1:], q[2:], q[3:]): k.append(.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u ** 2 + (3 * b - a - 3 * c + d) * u ** 3))
        p = np.vstack(k + [p[-1:]])
    l = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]; s = np.linspace(0, l[-1], n); return np.stack([np.interp(s, l, p[:, i]) for i in (0, 1)], 1)

def schreibe(z):
    """ein Wort als ein einziger Fadenzug, der Querstrich des t als zweiter kurzer Zug danach"""
    from HersheyFonts import HersheyFonts
    h = HersheyFonts(); h.load_default_font('scripts'); s = [np.float64(list(x)) for x in h.strokes_for_text(z['wort'])]; quer = s.pop() if z['wort'][-1] == 't' else None
    p = np.vstack(s); m, k = p[:, 0].min(), z['breite'] / np.ptp(p[:, 0]); l = h.strokes_for_text('e'); g = max(y for x in l for _, y in x); ort_ = lambda q: [[z['x'] + (x - m) * k, z['y'] + (y - g) * k * 9 / 16] for x, y in q]
    r = {a: b for a, b in z.items() if a != 'wort'}; d = z.get('zug', 1.4); return [{**r, 'punkte': ort_(p), 'zug': d * .88}] + ([{**r, 'punkte': ort_(quer), 'at': z['at'] + d * .88, 'zug': d * .12, 'nadel': 0}] if quer is not None else [])

def faden(f, z, t, frei=None):
    """gedrehter Goldfaden mit Schatten; eine feine Nadel zieht ihn, am Ende laeuft er auf seinem eigenen Weg hinaus"""
    h, w = f.shape[:2]; d = z.get('dicke', 6) * w / 1152; r = t - z['at']
    if 'formen' in z:
        K = [(a, kurve(p, (h, w), z.get('gerade'))) for a, p in z['formen']]; i = max(0, min(len(K) - 2, next((j - 1 for j, k in enumerate(K) if k[0] > r), len(K) - 2))); u = np.clip((r - K[i][0]) / max(K[i + 1][0] - K[i][0], 1e-6), 0, 1); u = u if z.get('linear') else WEICH(u); p = K[i][1] * (1 - u) + K[i + 1][1] * u
    else: p = kurve(z['punkte'], (h, w), z.get('gerade'))
    n = len(p); g = np.gradient(p, axis=0); g /= np.linalg.norm(g, axis=1)[:, None] + 1e-9; q = np.stack([-g[:, 1], g[:, 0]], 1); l = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]
    p = p + q * (np.sin(l / (.16 * w) - 2.1 * t) * np.sin(np.linspace(0, np.pi, n)) * z.get('leben', 3) * w / 1152)[:, None]
    zug, weg = z.get('zug', 1.), z.get('weg', .6); u1 = WEICH(min(1, r / zug)) if zug else 1.; u0 = WEICH(float(np.clip((t - z['bis'] + weg) / weg, 0, 1))) if weg else 0.; a, b = int(u0 * (n - 1)), int(u1 * (n - 1))
    if b - a < 2: return f
    A = np.zeros((h, w), np.uint8); C = np.zeros((h, w, 3), np.float32); px = lambda v: np.round(v * 16).astype(np.int32); st = z.get('stich')
    teile = [(a, b)] if not st else [(max(a, int(np.searchsorted(l, x))), min(b, int(np.searchsorted(l, x + st[0] * w)))) for x in np.arange(0, l[-1], (st[0] + st[1]) * w)]
    ra, dk, mi, he = np.float32([.03, .12, .26]), np.float32([.10, .32, .58]), np.float32([.26, .60, .88]), np.float32([.62, .88, 1.])
    for x, y in teile:
        if y - x < 1: continue
        cv2.polylines(A, [px(p[x:y + 1])], False, 255, max(1, round(d)), cv2.LINE_AA, 4)
        cv2.polylines(C, [px(p[x:y + 1])], False, ra.tolist(), round(d) + 4, cv2.LINE_8, 4)                       # dunkler Rand: haelt den Faden auf heller Wand, der helle Kern auf dem Bild
        for j in range(x, y):
            k = .5 + .5 * np.sin(l[j] / (d * .42) + .8); glanz = np.exp(-((l[j] / l[-1] - (t * .45) % 1.3) / .035) ** 2); c = dk + (mi - dk) * (.62 + .38 * k) + (he - mi) * .85 * glanz
            cv2.line(C, tuple(px(p[j])), tuple(px(p[j + 1])), c.tolist(), max(1, round(d * .74)), cv2.LINE_AA, 4)
            if k > .45 or glanz > .3: m = q[j] * d * (-.2 if q[j][0] + q[j][1] > 0 else .2); cv2.line(C, tuple(px(p[j] + m)), tuple(px(p[j + 1] + m)), (mi + (he - mi) * min(1, .55 * k + glanz)).tolist(), max(1, round(d * .34)), cv2.LINE_AA, 4)
    if z.get('nadel', 1) and u1 < 1 and b < n - 1:
        L = .075 * w; s = p[b]; v = g[b]; m = q[b]; N = np.array([s - v * L * .1 + m * d * .5, s + v * L * .12 + m * d * .62, s + v * L, s + v * L * .12 - m * d * .62, s - v * L * .1 - m * d * .5]); cv2.fillPoly(A, [px(N)], 255, cv2.LINE_AA, 4)
        cv2.fillPoly(C, [px(s + (N - s) * 1.15)], [.62, .76, .86], cv2.LINE_8, 4); cv2.line(C, tuple(px(s + v * L * .05 - m * d * .1)), tuple(px(s + v * L * .9)), [.95, 1., 1.], max(1, round(d * .3)), cv2.LINE_AA, 4)
    A = A.astype(np.float32) / 255; sch = cv2.GaussianBlur(cv2.warpAffine(A, np.float32([[1, 0, d * 1.1], [0, 1, d * 1.9]]), (w, h)), (0, 0), d * .8) * (.62 if z.get('ort', 'wand') == 'wand' else .4)
    if frei is not None: A, sch = A * frei, sch * frei
    f = f * (1 - sch[..., None] * .8); return f * (1 - A[..., None]) + C * A[..., None]

def schrift(z):
    """Deckkraft-Ebene der Zeile, Woerter einzeln (fuer den Einzug)"""
    F = ImageFont.truetype(f"{HIER}/public/schrift/{'kursiv' if z.get('kursiv') else 'gerade'}.ttf", z.get('gr', 104)); sp = z.get('sperrung', 0); worte = []; x = 0
    for w in z['text'].split(' '):
        b = 0
        for ch in w: b += F.getlength(ch) + sp
        im = Image.new('L', (int(b) + 60, int(F.size * 1.6)), 0); d = ImageDraw.Draw(im); q = 30.
        if sp:
            for ch in w: d.text((q, F.size * 1.1), ch, 255, F, anchor='ls'); q += F.getlength(ch) + sp
        else: d.text((q, F.size * 1.1), w, 255, F, anchor='ls')
        worte.append((x, np.asarray(im, np.float32) / 255)); x += b + F.size * .24
    return worte, x - F.size * .24, F.size

def ebene(z, worte, t, form, cx, cy, mass=1.):
    """Zeile zur Reelzeit t: jedes Wort steigt ein kleines Stueck auf und wird scharf; raus als ruhige Blende"""
    teile, breite, gr = worte; cx += breite / 2 * mass if z.get('links') else 0; A = np.zeros(form, np.float32); raus = np.clip((z['bis'] - t) / .3, 0, 1)
    for i, (x, m) in enumerate(teile):
        e = float(np.clip((t - z['at'] - i * .09) / .55, 0, 1)); e = 1 - (1 - e) ** 3
        if e <= 0: continue
        if e < .98: m = cv2.GaussianBlur(m, (0, 0), .3 + 7 * (1 - e))
        M = np.float32([[mass, 0, cx + (x - 30 - breite / 2) * mass], [0, mass, cy + (gr * -.78 + 20 * (1 - e)) * mass]])
        A = np.maximum(A, cv2.warpAffine(m, M, (form[1], form[0]), flags=cv2.INTER_AREA if mass < 1 else cv2.INTER_LINEAR) * e * raus)
    return A

def verfolge(q, bilder, punkt):
    """Punkt am Produkt ueber die Einstellung mitfuehren (Lucas-Kanade auf den Rohbildern, geglaettet)"""
    alt = cv2.cvtColor(q.roh(bilder[0]), cv2.COLOR_BGR2GRAY); p = np.float32(punkt) * (alt.shape[1], alt.shape[0]); maske = np.zeros_like(alt); cv2.circle(maske, tuple(int(v) for v in p), 42, 255, -1)
    G = cv2.goodFeaturesToTrack(alt, 40, .01, 4, mask=maske); O = {bilder[0]: p.copy()}
    for n in bilder[1:]:
        neu = cv2.cvtColor(q.roh(n), cv2.COLOR_BGR2GRAY)
        if G is not None and len(G):
            N, ok, _ = cv2.calcOpticalFlowPyrLK(alt, neu, G, None, winSize=(25, 25), maxLevel=3); ok = ok[:, 0] == 1
            if ok.sum() >= 3: p = p + np.median((N - G)[ok][:, 0], 0); G = N[ok]
        O[n] = p.copy(); alt = neu
    K = np.array([O[n] for n in bilder]); g = np.exp(-.5 * (np.arange(-6, 7) / 2.5) ** 2); g /= g.sum(); K = np.stack([np.convolve(np.pad(K[:, i], 6, 'edge'), g, 'valid') for i in (0, 1)], 1)
    return {n: K[i] / (alt.shape[1], alt.shape[0]) for i, n in enumerate(bilder)}

def kamera(c, t):
    K = c['kamera']
    for a, b in zip(K, K[1:]):
        if t <= b[0]: u = np.clip((t - a[0]) / max(b[0] - a[0], 1e-6), 0, 1); u = u if c.get('linear') else WEICH(u); return [x + (y - x) * u for x, y in zip(a[1:], b[1:])]
    return K[-1][1:]

def stueck(a):
    """ein zusammenhaengender Teil der Ausgabebilder -> verlustarme Datei"""
    R, von, bis, ziel = a; P, start = plan(R); Q = {}; tx = [(z, schrift(z)) for z in R.get('texte', [])]; WD = {}; spur = {}; fd = [y for z in R.get('faden', []) for y in (schreibe(z) if 'wort' in z else [z])]
    quelle = lambda v: Q.setdefault(v, Quelle(v))
    ff = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-', '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '8', '-threads', '1', ziel], stdin=subprocess.PIPE)
    for i in range(von, bis, SPRUNG):
        s, ts, B, v = P[i]; c = R['schnitte'][s]; t = i / FPS; q = quelle(c.get('video', R['video'])); f = q.bild(B[0]); f = wischen(q, f, B[0], v) if v > 1.05 else f; h, w = f.shape[:2]; frei = None
        an_wand = [z for z in fd if z.get('ort', 'wand') == 'wand' and z['at'] <= t < z['bis']]; zeilen = [(z, wo) for z, wo in tx if z.get('ort') == 'wand' and z['at'] <= t < z['bis']]
        if an_wand or zeilen:                                                         # was an der echten Wand steht, liegt hinter Haar und Haenden
            if q.v not in WD: a_, b_ = q.wand(); WD[q.v] = cv2.cvtColor(a_.astype(np.float32), cv2.COLOR_BGR2LAB), b_
            d = np.sqrt((((cv2.cvtColor(f.astype(np.float32), cv2.COLOR_BGR2LAB) - WD[q.v][0]) * (.9, 1.5, .8)) ** 2).sum(2)); frei = (1 - np.clip((cv2.GaussianBlur(d, (0, 0), 1.2) - 9) / 9, 0, 1)) * WD[q.v][1] * (1 - cv2.resize(person(q, B[0], f), (w, h), interpolation=cv2.INTER_LINEAR))
        for z in an_wand: f = faden(f, z, t, frei)
        for z, wo in zeilen:
            A = (ebene(z, wo, t, (h, w), z['x'] * w, z['y'] * h, 1.0) * frei)[..., None]; f = f * (1 - A * (1 - np.float32([.13, .17, .24]) * .9))
        def fahrt(f, c):
            x, y, zo = kamera(c, ts); k = W / w * zo; bw, bh = W / k, H / k; x = np.clip(x * w, bw / 2, w - bw / 2); y = np.clip(y * h, bh / 2, h - bh / 2)
            M = np.float32([[k, 0, W / 2 - k * x], [0, k, H / 2 - k * y]]); return k, M, cv2.warpAffine(f.astype(np.float32), M, (W, H), flags=cv2.INTER_LANCZOS4 if k > 1 else cv2.INTER_AREA)
        k, M, o = fahrt(f, c)
        if 'zweit' in c:                                                              # zweite Aufnahme rechts vom Faden
            K = c['kante']; kx = kamera({'kamera': [[a, b, 0, 0] for a, b in K]}, ts)[0]
            if kx < 1.02:
                g = fahrt(quelle(c['zweit']['video']).bild(B[1]), c['zweit'])[2]; yy = np.arange(H); rand = kx * W + 9 * np.sin(yy / 260 - 2.4 * t) + 4 * np.sin(yy / 97 + 1.7 * t); m = np.clip(np.arange(W)[None] - rand[:, None] + .5, 0, 1).astype(np.float32)[..., None]; o = o * (1 - m) + g * m
                if kx > -.02: o = faden(o, {'punkte': [[rand[j] / W, j / H] for j in range(0, H, 60)] + [[rand[-1] / W, 1.01]], 'at': -9, 'bis': 1e9, 'zug': 0, 'weg': 0, 'leben': 0, 'ort': 'vorn', 'dicke': 9}, t)
        for z in fd:
            if z.get('ort') == 'vorn' and z['at'] <= t < z['bis']: o = faden(o, z, t)
        def mit(z, j):                                                            # Verschiebung des verfolgten Produktpunkts seit dem Einsatz
            if j not in spur:
                a0 = next(n for n in range(len(P)) if n / FPS >= z['at']); se = P[a0][0]; spur[j] = verfolge(q, sorted({p[2][0] for p in P[a0:] if p[0] == se}), z['folge'])
            return spur[j].get(B[0], list(spur[j].values())[-1])
        for j, z in enumerate(R.get('linien', [])):
            if z['at'] <= t < z['bis']:
                d = np.float32(mit(z, f'l{j}')) - np.float32(z['folge']) if 'folge' in z else np.float32([0, 0]); pk = [(k * (p[0] + d[0]) * w + M[0, 2], k * (p[1] + d[1]) * h + M[1, 2]) for p in (z['von'], z['nach'])]
                o = linie(o, *pk, 1 - (1 - min(1, (t - z['at']) / .47)) ** 3, min(1, (z['bis'] - t) / .27))
        for j, (z, wo) in enumerate(tx):
            if z.get('ort') == 'wand' or not z['at'] <= t < z['bis']: continue
            cx, cy = z['x'], z['y']
            if 'folge' in z:
                p = mit(z, j); cx, cy = k * p[0] * w + M[0, 2] + z.get('dx', 0), k * p[1] * h + M[1, 2] + z.get('dy', 0)
            A = ebene(z, wo, t, (H, W), cx, cy); S = cv2.GaussianBlur(cv2.resize(A, (W // 8, H // 8), interpolation=cv2.INTER_AREA), (0, 0), 3.2); S = np.clip(cv2.resize(S, (W, H)) * z.get('schatten', .95), 0, .6)[..., None]
            o = o * (1 - S); A = A[..., None]; o = o * (1 - A) + A * (np.float32(z.get('farbe', [.882, .949, .984])))
        ff.stdin.write((np.clip(o, 0, 1) * 255 + np.random.default_rng(i).random((H, W, 1))).clip(0, 255).astype(np.uint8).tobytes())
    ff.stdin.close(); ff.wait(); return ziel

def lies(p):
    w = wave.open(p); return np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float64) / 32768

def ton(R, ziel):
    """Stimme vorn, Musik weicht ihr aus; alles laeuft im Kreis, der letzte Ausklang liegt ueber dem Anfang"""
    import klang; P, start = plan(R); n = int(round(len(P) / FPS * SR)); m = R.get('musik', {}); mu = klang.musik(n / SR, m.get('wende', .7 * n / SR), m.get('ton', 0), m.get('art', 'harfe')); mu = np.resize(mu, (n, 2)) if len(mu) != n else mu
    V = {}; st = np.zeros(n); saetze = [dict(s) for s in R.get('stimme', [])] + [{'in': c['in'], 'out': c['out'], 'at': start[i] / FPS, 'video': c.get('video', R['video'])} for i, c in enumerate(R['schnitte']) if c.get('ton') == 'sync']
    for s in saetze:
        u = s.get('video', R['video']); v = V[u] if u in V else V.setdefault(u, lies(f"{FILME}/stimme{u}.wav")); x = v[int(s['in'] * SR):int(s['out'] * SR)].copy(); e = min(len(x) // 4, int(.05 * SR)); x[:e] *= np.linspace(0, 1, e) ** 2; x[-e:] *= np.linspace(1, 0, e) ** 2
        lau = np.sqrt(np.mean(np.sort(x ** 2)[-len(x) // 2:])); x *= .16 / (lau + 1e-6) * 10 ** (s.get('db', 0) / 20); i = (int(s['at'] * SR) + np.arange(len(x))) % n; np.add.at(st, i, x)
    kreis = lambda x, sek: np.fft.irfft(np.fft.rfft(x) * np.exp(-.5 * (2 * np.pi * np.fft.rfftfreq(n, 1 / SR) * sek) ** 2), n)
    da = np.clip(kreis((kreis(np.abs(st), .03) > .012).astype(float), .12), 0, 1); leise = 10 ** (-9 * da / 20)
    for a, b in m.get('stille', []): g = np.zeros(n); g[int(a * SR):int(b * SR)] = 1; leise *= 1 - m.get('tiefe', .97) * np.clip(kreis(g, .05), 0, 1)
    y = mu * leise[:, None] * 10 ** (m.get('db', -9) / 20) + st[:, None]
    for j, g in enumerate(R.get('geraeusche', [])): x = klang.geraeusch(g['art'], j); x = x if x.ndim == 2 else np.stack([x, x], 1); i = (int(g['at'] * SR) + np.arange(len(x))) % n; np.add.at(y, i, x * 10 ** (g.get('db', 0) / 20))
    y = np.tanh(y * 1.05); w = wave.open(ziel, 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(y, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()

if __name__ == '__main__':
    R = json.load(open(sys.argv[1])); was = sys.argv[2]; P, start = plan(R)
    print(R['id'], f'{len(P) / FPS:.2f} s', 'Schnitte bei', [round(s / FPS, 2) for s in start], 'Schleife', 'zu' if abs(R['schnitte'][-1]['out'] - R['schnitte'][0]['in']) < .03 else 'OFFEN')
    if was == 'liste': print(json.dumps({v: sorted({p[2][j] for p in P for j, u in enumerate((R['schnitte'][p[0]].get('video', R['video']), R['schnitte'][p[0]].get('zweit', {}).get('video'))) if u == v}) for v in {u for c in R['schnitte'] for u in (c.get('video', R['video']), c.get('zweit', {}).get('video')) if u}}))
    if was == 'ton': ton(R, sys.argv[3])
    if was == 'bild':
        from multiprocessing import Pool
        [Quelle(v).wand() for v in {c.get('video', R['video']) for c in R['schnitte']}]; k = int(os.environ.get('KERNE', 4)); aus = sys.argv[3]; g = [i * len(P) // k for i in range(k + 1)]
        with Pool(k) as p: T = p.map(stueck, [(R, g[i], g[i + 1], f'{aus}.{i}.mp4') for i in range(k)])
        open(aus + '.txt', 'w').write(''.join(f"file '{os.path.abspath(t)}'\n" for t in T)); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', aus + '.txt', '-c', 'copy', aus], check=True); [os.remove(t) for t in T + [aus + '.txt']]
