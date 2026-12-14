"""Entfernt den eingebrannten Schriftzug aus dem Titelbild (Wand ist ruhig, Text hell)."""
import sys
import cv2
import numpy as np

S = sys.argv[1]
img = cv2.imread(f"{S}/still/src.png")  # BGR
h, w = img.shape[:2]
x0, y0, x1, y1 = 90, 430, 860, 700
roi = img[y0:y1, x0:x1].astype(np.float32)
gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY).astype(np.float32)
g = gray[y0:y1, x0:x1]
bg = cv2.medianBlur(g.astype(np.uint8), 51).astype(np.float32)
mask = ((g - bg) > 14).astype(np.uint8) * 255
mask = cv2.dilate(mask, np.ones((3, 3), np.uint8), iterations=2)
full = np.zeros((h, w), np.uint8)
full[y0:y1, x0:x1] = mask
cv2.imwrite(f"{S}/still/mask.png", full)
# glatte Füllung
filled = cv2.inpaint(img, full, 11, cv2.INPAINT_TELEA)
# noch glatter: in der Maske eine weiche Wand aus der Umgebung (großer Blur der gefüllten Fläche)
soft = cv2.GaussianBlur(filled, (0, 0), 9)
m = cv2.GaussianBlur(full.astype(np.float32) / 255.0, (0, 0), 2.0)[..., None]
base = filled.astype(np.float32) * (1 - m) + soft.astype(np.float32) * m
# Korn der Wand: Hochpass aus einem unbeschriebenen Wandstück, gekachelt
patch = img[300:420, 120:860].astype(np.float32)
hp = patch - cv2.GaussianBlur(patch, (0, 0), 3)
reps_y = int(np.ceil(h / hp.shape[0])); reps_x = int(np.ceil(w / hp.shape[1]))
grain = np.tile(hp, (reps_y, reps_x, 1))[:h, :w]
out = base + grain * m * 0.95
out = np.clip(out, 0, 255).astype(np.uint8)
cv2.imwrite(f"{S}/still/clean.png", out)
cv2.imwrite(f"{S}/still/clean_crop.png", out[y0 - 10:y1 + 20, x0 - 30:x1 + 40])
print("ok", int((full > 0).sum()))
