"""Die echte V-Kante der Montur, Bild fuer Bild, fuer die goldene Linie (src/lib/Spur.tsx).

Aufruf: vkante.py original.mp4 src/data/spur-v-topper.json src/data/v-kante.json [kontrolle.jpg]

Verfolgt sind nur die Clips und die Spitze des V (track.py). Eine Gerade dazwischen liegt bis zu 40 Pixel neben der Kante, mitten im Gesicht: Die Schenkel sind
gebogen, und die Clips sitzen ein Stueck daneben. Hier wird die Kante selbst gesucht: An jeder Stelle eines Schenkels quer hinausgehen, bis Haarteil in Haut, Haar oder
Wand uebergeht. Durch die Fundstellen geht eine glatte Kurve (Ausreisser zaehlen wenig), und die Kurven werden ueber die Zeit beruhigt, damit die Linie nicht zittert.
Ergebnis je Bild der Originaldatei: Punkte in Reelpixeln vom linken Ende ueber die Spitze zum rechten Ende."""
import sys, json, subprocess
import cv2, numpy as np
Q = 1080 / 576; T = np.linspace(.06, 1, 26)
SEITEN = dict(back=dict(links='c1', rechts='c3', von=246, bis=348, innen=(-3, 34), ende=1.04), front=dict(links='vl', rechts='vr', von=911, bis=941, innen=(-24, 24), ende=1.))


def bilder(datei, a, b):
    m = 576 * 1024 * 3; roh = subprocess.run(['ffmpeg', '-v', 'error', '-i', datei, '-an', '-vf', f"select='between(n\\,{a}\\,{b})'", '-fps_mode', 'passthrough', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'], capture_output=True).stdout
    return [np.frombuffer(roh, np.uint8, m, i * m).reshape(1024, 576, 3) for i in range(len(roh) // m)]


def teil_(L, A, B, vorn):
    """Haarteil oder nicht. Hinten ist die Montur grau. Vorn ist ihr Rand rosa: Da trennt die Helligkeit und das Gelb der Haut, nicht das Rot."""
    return (A < 16) & (L > 46) & (B < 13) if vorn else (A < 7.5) & (L > 40) & (B < 9)


def kurve(t, s, grad=3):
    """Glatte Abweichung s(t) von der Geraden, an der Spitze (t = 0) fast null. Ausreisser bekommen wenig Gewicht."""
    A = np.stack([t ** g for g in range(1, grad + 1)] + [np.ones_like(t)], 1); w = np.ones_like(t); R = np.diag([.0, .02, .05][:grad] + [.4])
    for _ in range(12): c = np.linalg.solve(A.T @ (A * w[:, None]) + R, A.T @ (w * s)); w = 1 / (1 + ((A @ c - s) / 2.) ** 2)
    return c


def schenkel(lab, spitze, oben, innen, ende, vorn):
    """Abweichung der Kante von der Geraden Spitze -> oben, quer nach innen (zum Gesicht) gemessen."""
    d = oben - spitze; n = np.array([-d[1], d[0]]) / np.hypot(*d); n = n if n[0] * (1 if d[0] < 0 else -1) > 0 else -n      # links zeigt innen nach rechts, rechts nach links
    s = np.arange(innen[0], innen[1] + .01, .5); t = T * ende; P = spitze + t[:, None, None] * d + s[None, :, None] * n
    L, A, B = (cv2.remap(lab[..., i], P[..., 0].astype(np.float32), P[..., 1].astype(np.float32), cv2.INTER_LINEAR) for i in range(3))
    teil = teil_(L, A, B, vorn).astype(np.float32); G, S = [], []
    for i in range(len(t)):                                                  # beste Trennstelle: davor Haarteil, danach etwas anderes
        v = np.cumsum(np.r_[0, teil[i]]); m = np.arange(len(s) + 1); g = v + ((len(s) - m) - (v[-1] - v)); j = int(np.argmax(g))
        if 3 < j < len(s) - 3 and teil[i, max(0, j - 8):j].mean() > .7 and teil[i, j:j + 8].mean() < .3: G.append(t[i]); S.append(s[min(j, len(s) - 1)] - .25)
    return d, n, (kurve(np.array(G), np.array(S)) if len(G) >= 8 else None), len(G)


def tiefste(lab, spitze):
    """Wie weit das V unter die verfolgte Spitze reicht: nach unten gehen, bis nur noch Haarteil kommt (in Quellpixeln)."""
    y = np.arange(-6, 14.01, .5); x = np.arange(-5, 5.01, 1.); P = np.stack(np.meshgrid(spitze[0] + x, spitze[1] + y), -1).astype(np.float32)
    L, A, B = (cv2.remap(lab[..., i], P[..., 0], P[..., 1], cv2.INTER_LINEAR) for i in range(3)); frei = ~((A < 7.5) & (L > 40) & (B < 9)); q = frei.any(1); j = np.flatnonzero(q)
    if not len(j) or j[-1] > len(y) - 4: return np.array([np.nan, np.nan])
    k = j[-1]; return np.array([float(x[frei[max(0, k - 2):k + 1].any(0)].mean()), float(y[k]) + .25])


def glatt(X, s):
    k = np.exp(-.5 * (np.arange(-3 * int(np.ceil(s)), 3 * int(np.ceil(s)) + 1) / s) ** 2); k /= k.sum(); p = len(k) // 2; X = np.pad(X, ((p, p),) + ((0, 0),) * (X.ndim - 1), mode='edge')
    return np.stack([(k.reshape(-1, *([1] * (X.ndim - 1))) * X[i:i + len(k)]).sum(0) for i in range(len(X) - 2 * p)])


if __name__ == '__main__':
    datei, spur, ziel = sys.argv[1:4]; D = json.load(open(spur)); aus = {}; Z = []
    for name, c in SEITEN.items():
        F = bilder(datei, c['von'], c['bis']); pt = lambda n, r: np.array(D[name]['pts'][n][min(len(D[name]['pts'][n]) - 1, max(0, r - D[name]['start']))]) / Q; K = []
        for i, f in enumerate(F):
            r = c['von'] + i; lab = cv2.cvtColor(cv2.GaussianBlur(f.astype(np.float32), (0, 0), 1.) / 255, cv2.COLOR_BGR2LAB); K.append([schenkel(lab, pt('vb', r), pt(c[s], r), c['innen'], c['ende'], name == 'front') for s in ('links', 'rechts')])
        P = np.zeros((len(F), 2, len(T), 2)); U = np.array([tiefste(cv2.cvtColor(cv2.GaussianBlur(f.astype(np.float32), (0, 0), .8) / 255, cv2.COLOR_BGR2LAB), pt('vb', c['von'] + i)) for i, f in enumerate(F)]); ok = np.isfinite(U[:, 0]); print('Spitze gefunden in', int(ok.sum()), 'von', len(F), 'Bildern, Versatz Median', np.round(np.median(U[ok], 0), 1))
        for a in (0, 1): U[~ok, a] = np.interp(np.flatnonzero(~ok), np.flatnonzero(ok), U[ok, a])
        U = glatt(np.stack([np.median(U[max(0, i - 2):i + 3], 0) for i in range(len(U))]), 2.); print(name, 'gefundene Stellen je Schenkel', [min(k[j][3] for k in K) for j in (0, 1)], 'von', len(T))
        for j in (0, 1):
            C = np.array([k[j][2] if k[j][2] is not None else [np.nan] * 4 for k in K]); ok = np.isfinite(C[:, 0])
            for a in range(4): C[~ok, a] = np.interp(np.flatnonzero(~ok), np.flatnonzero(ok), C[ok, a])
            med = np.stack([np.median(C[max(0, i - 2):i + 3], 0) for i in range(len(C))]); t = T * c['ende']; s = np.stack([t, t ** 2, t ** 3, np.ones_like(t)], 1) @ glatt(med, 2.).T      # Stellen x Bilder
            for i, k in enumerate(K): d, n = k[j][:2]; P[i, j] = pt('vb', c['von'] + i) + t[:, None] * d + s[:, i][:, None] * n
        for i, f in enumerate(F):                                            # Spitze: wo sich die beiden Kurven unten treffen
            sp = pt('vb', c['von'] + i) + U[i]; zu = lambda q: q + np.maximum(0, 1 - np.arange(len(q))[:, None] / 5) ** 1.5 * .5 * (sp - q[:1]) * [0, 1]      # die untersten Punkte laufen auf die Spitze zu
            l, r = zu(P[i, 0])[::-1], zu(P[i, 1]); w = np.vstack([l[np.r_[0:25:4]], sp[None], r[np.r_[1:26:4]]])
            aus.setdefault(name, dict(start=c['von'], pts=[]))['pts'].append([[round(float(x) * Q + (Q - 1) / 2, 1), round(float(y) * Q + (Q - 1) / 2, 1)] for x, y in w])
            if len(sys.argv) > 4 and i % max(1, len(F) // 7) == 0:
                x0, y0 = np.floor(w.min(0)).astype(int) - 40; x1, y1 = np.ceil(w.max(0)).astype(int) + 40; x0, y0 = max(0, x0), max(0, y0); z = cv2.resize(f[y0:y1, x0:x1], None, fx=3, fy=3, interpolation=cv2.INTER_CUBIC)
                cv2.polylines(z, [np.int32((w - [x0, y0] + .5) * 3 * 8)], False, (0, 220, 255), 1, cv2.LINE_AA, 3); cv2.putText(z, f'{name} {c["von"] + i}', (8, 22), 0, .7, (0, 0, 0), 4); cv2.putText(z, f'{name} {c["von"] + i}', (8, 22), 0, .7, (255, 255, 255), 1); Z.append(z)
    json.dump(aus, open(ziel, 'w'), separators=(',', ':'))
    if Z:
        h, b = max(z.shape[0] for z in Z), max(z.shape[1] for z in Z); Z = [np.pad(z, ((0, h - z.shape[0]), (0, b - z.shape[1] + 6), (0, 0))) for z in Z]
        while len(Z) % 4: Z.append(np.zeros_like(Z[0]))
        cv2.imwrite(sys.argv[4], np.vstack([np.hstack(Z[i:i + 4]) for i in range(0, len(Z), 4)]), [1, 88])
