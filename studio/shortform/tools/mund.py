"""Zaehne ohne Kompressionsflecken.
Aufruf: mund.py original.mp4 yunet.onnx src/data/mund.json reels/*.json

Zaehne sind im Handyvideo der schwierigste Fleck im Gesicht: klein, hell, staendig in Bewegung. Der Codec streut dort dunkle Koerner hinein. Beim Hochrechnen
(tools/hochrechnen.py) werden aus den Koernern scharfe dunkle Dreiecke, die wie Zahnluecken aussehen. Hier wird nichts gezeichnet und nichts gebleicht: Zwischen den
Lippen zaehlt die Helligkeit des weichgezeichneten Rohbilds zur Haelfte mit, kleine dunkle Flecken verlieren die halbe Tiefe, und nachgeschaerft wird dort nicht.

mund.json: {Bild der Originaldatei: [x, y, x, y]} = Mundwinkel in Quellpixeln, ueber die Zeit geglaettet. Gefunden mit YuNet (OpenCV Zoo, MIT-Lizenz,
https://huggingface.co/opencv/face_detection_yunet). Neues Video: neu aufrufen. Fehlt ein Bild in der Datei, bleibt der Mund, wie er ist."""
import sys, json
import cv2, numpy as np
from look import smooth

_ell = lambda k: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (k, k))

def zaehne(b, weich, roh, ecken, haar=None):
    """b = hochgerechnetes, geschaerftes Bild (BGR, doppelte Quellgroesse), weich = dasselbe ohne Schaerfe, roh = Rohbild in Quellgroesse, ecken = Mundwinkel in Quellpixeln,
    haar = Gewicht der Haarfarbe (dort gilt nichts davon). Aendert nur, was im Mund hell und farblos ist, und die dunklen Flecken dazwischen; Lippen und Haut bleiben, wie sie sind."""
    s = b.shape[1] / roh.shape[1]; p, q = np.float32(ecken[:2]), np.float32(ecken[2:]); l = float(np.hypot(*(q - p)))
    if l < 12: return b
    u = (q - p) / l; v = np.float32([-u[1], u[0]]); m = (p + q) / 2 + v * l * .17; r = int(l * .85) + 6                       # YuNet setzt die Winkel etwas zu hoch
    x0, y0 = max(0, int(m[0]) - r), max(0, int(m[1]) - r); x1, y1 = min(roh.shape[1], int(m[0]) + r), min(roh.shape[0], int(m[1]) + r)
    if x1 - x0 < 16 or y1 - y0 < 16: return b
    X0, Y0, X1, Y1 = (int(round(t * s)) for t in (x0, y0, x1, y1)); g, w = b[Y0:Y1, X0:X1], weich[Y0:Y1, X0:X1]; hw = (X1 - X0, Y1 - Y0)
    yy, xx = np.mgrid[Y0:Y1, X0:X1].astype(np.float32); xx, yy = (xx + .5) / s - .5 - m[0], (yy + .5) / s - .5 - m[1]
    innen = 1 - smooth(np.hypot((xx * u[0] + yy * u[1]) / (.72 * l), (xx * v[0] + yy * v[1]) / (.42 * l)), .8, 1.05)
    if haar is not None: innen = innen * (1 - smooth(cv2.resize(cv2.dilate(haar[y0:y1, x0:x1], _ell(5)), hw, interpolation=cv2.INTER_LINEAR), .1, .5))
    lab = cv2.cvtColor(np.clip(w, 0, 255).astype(np.float32) / 255, cv2.COLOR_BGR2LAB); L, A, B = lab[..., 0], lab[..., 1], lab[..., 2]
    z = ((L > 48) & (np.hypot(A, B) < 17) & (A < 7) & (innen > .3)).astype(np.uint8)
    z = cv2.morphologyEx(cv2.morphologyEx(z, cv2.MORPH_CLOSE, _ell(15)), cv2.MORPH_OPEN, _ell(5)); t = cv2.GaussianBlur(z.astype(np.float32), (0, 0), 2) * innen
    if t.max() < .05: return b
    rand = (cv2.GaussianBlur(cv2.dilate(z, _ell(9)).astype(np.float32), (0, 0), 2) * innen)[..., None]                      # die Lippenkante direkt an den Zaehnen ebenfalls ohne Schaerfe, sonst steht dort ein dunkler Strich
    ruhig = cv2.cvtColor(np.clip(cv2.resize(cv2.GaussianBlur(roh[y0:y1, x0:x1].astype(np.float32), (0, 0), 1.5), hw, interpolation=cv2.INTER_CUBIC), 0, 255) / 255, cv2.COLOR_BGR2LAB)
    lab[..., 0] += .5 * t * (ruhig[..., 0] - L); lab[..., 1:] += .3 * t[..., None] * (ruhig[..., 1:] - lab[..., 1:])
    hell = cv2.GaussianBlur(cv2.morphologyEx(L, cv2.MORPH_CLOSE, _ell(13)), (0, 0), 1.5); lab[..., 0] = L + .5 * t * np.maximum(hell - L, 0)
    b = b.copy(); b[Y0:Y1, X0:X1] = g * (1 - rand) + np.clip(cv2.cvtColor(lab, cv2.COLOR_LAB2BGR), 0, 1) * 255 * rand; return b


def glatt(E):
    """Mundwinkel ueber die Zeit beruhigt, nur ueber lueckenlose Folgen."""
    aus, folge = {}, []
    def fertig():
        P = np.float32([E[f] for f in folge]); n = len(P); M = np.stack([np.median(P[max(0, i - 2):i + 3], 0) for i in range(n)]); k = np.exp(-.5 * (np.arange(-4, 5) / 1.6) ** 2)
        for i, f in enumerate(folge): j = np.clip(np.arange(i - 4, i + 5), 0, n - 1); aus[f] = [round(float(v), 1) for v in (M[j] * k[:, None]).sum(0) / k.sum()]
    for f in sorted(E):
        if folge and f != folge[-1] + 1: fertig(); folge = []
        folge.append(f)
    if folge: fertig()
    return aus

if __name__ == '__main__':
    cv2.setNumThreads(1); film, modell, ziel, *reels = sys.argv[1:]; v = cv2.VideoCapture(film); fps = v.get(cv2.CAP_PROP_FPS); noetig = set()
    for r in reels:
        for k in json.load(open(r.replace('reels/', 'src/data/')))['cuts']: noetig.update(range(k['src'], k['src'] + k['frames'] + 20))
    d = cv2.FaceDetectorYN.create(modell, '', (int(v.get(3)), int(v.get(4))), .6, .3, 50); E = {}
    for f in range(max(noetig) + 1):                                                                 # der Reihe nach: Springen landet wegen der ungleichen Zeitstempel ein Bild daneben
        if not v.grab(): break
        if f not in noetig: continue
        g = d.detect(v.retrieve()[1])[1]
        if g is not None: g = max(g, key=lambda x: x[14]); E[f] = [float(x) for x in g[10:14]]       # das sicherste Gesicht: Eine Faust sieht fuer YuNet manchmal auch wie eines aus
    E = glatt(E); json.dump({str(f): E[f] for f in sorted(E)}, open(ziel, 'w'), separators=(',', ':')); print(len(E), 'Bilder mit Mund von', len(noetig))
