"""Atelierfoto (weisses Tuch) so aufbereiten, dass es ohne Kasten auf Papier liegt: Tuch wird transparent, weicher Schatten bleibt.
Aufruf: produktfoto.py foto.jpg ausgabe.webp breite"""
import sys, cv2, numpy as np
im = cv2.imread(sys.argv[1]).astype(np.float32); w = int(sys.argv[3]); h = round(im.shape[0] * w / im.shape[1])
im = cv2.resize(im, (w, h), interpolation=cv2.INTER_AREA)
mx, mn = im.max(2), im.min(2); lum = im @ np.array([.114, .587, .299], np.float32); sat = (mx - mn)
hair = np.clip((sat - 20) / 26, 0, 1); hair = np.maximum(hair, np.clip((150 - lum) / 40, 0, 1))
core = cv2.morphologyEx((hair > .5).astype(np.uint8), cv2.MORPH_CLOSE, np.ones((15, 15), np.uint8))
n, lab, st, _ = cv2.connectedComponentsWithStats(core); big = (lab == 1 + np.argmax(st[1:, 4])).astype(np.uint8)
near = cv2.GaussianBlur(cv2.dilate(big, np.ones((41, 41), np.uint8)).astype(np.float32), (0, 0), 12)
inner = cv2.GaussianBlur(cv2.erode(big, np.ones((9, 9), np.uint8)).astype(np.float32), (0, 0), 3)
a = np.maximum(hair * near, inner)
sh = np.clip((228 - lum) / 150, 0, .35) * (1 - a) * near
# Farbe: Das Atelierfoto ist gegen die vier zusammengefuehrten Messwege rund 5,6 Einheiten b* zu gelb und 0,7 a* zu gruen (docs/HAARFARBE-422.md)
lab = cv2.cvtColor(im / 255, cv2.COLOR_BGR2LAB); L = lab[..., 0]; farbig = np.clip((cv2.GaussianBlur(lab[..., 2], (0, 0), 2) - 6) / 8, 0, 1)
lab[..., 1] += farbig * np.interp(L, [0, 30, 45, 60, 70, 85, 100], [0, .1, .7, 1.1, 1.8, 1, 0]).astype(np.float32)
lab[..., 2] += farbig * np.interp(L, [0, 10, 30, 60, 70, 85, 100], [0, -2, -5.6, -5.8, -3.6, -1.5, 0]).astype(np.float32)
im = np.clip(cv2.cvtColor(lab, cv2.COLOR_LAB2BGR), 0, 1) * 255
al = a + sh; rgb = (im * a[..., None] + np.array([40, 60, 84]) * sh[..., None]) / (al[..., None] + 1e-4)
cv2.imwrite(sys.argv[2], np.dstack([rgb, al * 255]).clip(0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 92])
