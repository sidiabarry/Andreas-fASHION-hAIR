"""Titelbild: Querformat (sauber, ohne Schrift) und Hochformat (Ausschnitt + Wand über dem Kopf für den Schriftzug)."""
import sys
import cv2
import numpy as np

S = sys.argv[1]
W = sys.argv[2]
img = cv2.imread(f"{S}/still/clean.png").astype(np.float32)
H0, W0 = img.shape[:2]

def unsharp(a, amt=0.3, sig=1.1):
    return np.clip(a + amt * (a - cv2.GaussianBlur(a, (0, 0), sig)), 0, 255)

# ---------- Querformat ----------
cv2.imwrite(f"{W}/hero-cover.jpg", img.astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 90, cv2.IMWRITE_JPEG_PROGRESSIVE, 1])

# ---------- Hochformat ----------
x0, x1 = 840, 1700
crop = img[:, x0:x1]
cw = x1 - x0
EXT = 300
# Wand oben: obere Zeilen weich gezogen, nach oben leicht dunkler (wie das Licht im Original links oben)
top_rows = crop[0:26]
wall = cv2.GaussianBlur(top_rows.mean(axis=0, keepdims=True), (0, 0), sigmaX=40, sigmaY=0.1)
wall = np.repeat(wall, EXT + 140, axis=0)
t = np.linspace(0, 1, EXT + 140)[:, None, None]
fall = 0.82 + 0.18 * t  # oben 82 % Helligkeit
wall = wall * fall
# Korn aus einem Wandstück ohne Haar
patch = img[300:420, 120:860]
hp = patch - cv2.GaussianBlur(patch, (0, 0), 3)
reps_y = int(np.ceil(wall.shape[0] / hp.shape[0])) + 1
reps_x = int(np.ceil(cw / hp.shape[1])) + 1
grain = np.tile(hp, (reps_y, reps_x, 1))[: wall.shape[0], :cw]
wall = wall + grain * 0.95
canvas = np.zeros((H0 + EXT, cw, 3), np.float32)
canvas[EXT:] = crop
# Übergang: oberste 140 Zeilen des Ausschnitts weich in die Wand blenden (Haar beginnt erst bei ~65)
canvas[:EXT] = wall[:EXT]
blend = 70
for i in range(blend):
    a = 0.5 - 0.5 * np.cos(np.pi * i / blend)  # 0 → 1
    y = EXT + i
    canvas[y] = wall[EXT + i] * (1 - a) + crop[i] * a
out = cv2.resize(canvas, (1080, int(round(canvas.shape[0] * 1080 / cw))), interpolation=cv2.INTER_LANCZOS4)
out = unsharp(out, 0.35, 1.2)
cv2.imwrite(f"{W}/hero-cover-mobile.jpg", out.astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 88, cv2.IMWRITE_JPEG_PROGRESSIVE, 1])
cv2.imwrite(f"{S}/still/mprev.jpg", cv2.resize(out, (540, int(out.shape[0] / 2))).astype(np.uint8))
print("mobile", out.shape, "head top at", round((EXT + 65) / canvas.shape[0], 3))
