"""Leeres Hintergrundbild aus einer Aufnahme mit fester Kamera: je Pixel der Median aller Momente, in denen nichts davor ist.
Aufruf: platte.py quelle   (liest base30.mp4 und matte/*.mkv, schreibt platte.png; Alpha 0 = nie frei gesehen)"""
import sys, glob, os, cv2, numpy as np
src = sys.argv[1]; F, M = [], []
for p in sorted(glob.glob(src + '/matte/*.mkv'), key=lambda p: int(os.path.basename(p)[:-4])):
    t0 = int(os.path.basename(p)[:-4]); a, b = cv2.VideoCapture(src + '/base30.mp4'), cv2.VideoCapture(p); b.set(cv2.CAP_PROP_CONVERT_RGB, 0)
    a.set(cv2.CAP_PROP_POS_FRAMES, t0 * 30); k = 0
    while True:
        ok1, m = b.read(); ok2 = a.grab()
        if not (ok1 and ok2): break
        if k % 22 == 0:
            _, f = a.retrieve(); m = m if m.ndim == 2 else m[..., 0]
            F.append(f); M.append(cv2.dilate(m, np.ones((15, 15), np.uint8)) < 12)
        k += 1
F, M = np.array(F), np.array(M); n = M.sum(0); print(len(F), 'Bilder', f'{(n > 6).mean():.0%} der Flaeche frei gesehen')
P = np.zeros(F.shape[1:], np.float32)
for y in range(0, F.shape[1], 64):
    f = np.where(M[:, y:y+64, :, None], F[:, y:y+64].astype(np.float32), np.nan)
    with np.errstate(all='ignore'):
        import warnings; warnings.simplefilter('ignore'); P[y:y+64] = np.nan_to_num(np.nanmedian(f, 0))
cv2.imwrite(src + '/platte.png', np.dstack([P, (n > 6) * 255]).clip(0, 255).astype(np.uint8))
