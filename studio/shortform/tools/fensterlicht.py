"""Fensterlicht fuer die Papierwand: helle Scheiben mit Blattschatten, sehr weich. Aufruf: fensterlicht.py ausgabe.webp"""
import sys, cv2, numpy as np
W, H = 1500, 2300; rng = np.random.default_rng(58642)
hell = np.zeros((H, W), np.float32)
def pane(cx, cy, w, h, sk=.42):
    p = np.array([[cx - w/2 + sk*(h/2), cy - h/2], [cx + w/2 + sk*(h/2), cy - h/2 + w*.16], [cx + w/2 - sk*(h/2), cy + h/2 + w*.16], [cx - w/2 - sk*(h/2), cy + h/2]], np.int32)
    cv2.fillConvexPoly(hell, p, 1.0)
for r in range(3):
    for c in range(2): pane(520 + c*300 - r*190, 420 + r*470 + c*50, 262, 430)
hell = cv2.GaussianBlur(hell, (0, 0), 24)
blatt = np.zeros((H, W), np.float32)
for _ in range(46):
    x, y = rng.uniform(100, 1200), rng.uniform(80, 1700); L = rng.uniform(70, 190); a = rng.uniform(-70, 10)
    cv2.ellipse(blatt, (int(x), int(y)), (int(L), int(L*rng.uniform(.13, .24))), a, 0, 360, 1.0, -1)
blatt = cv2.GaussianBlur(blatt, (0, 0), 15)
al = .115 * (1 - hell) + .075 * blatt * hell
al = cv2.GaussianBlur(al, (0, 0), 6); y = np.linspace(0, 1, H)[:, None]; al *= np.clip(1.25 - y * .9, .25, 1)
al8 = al * 255 + rng.uniform(-.9, .9, al.shape)          # Rauschen gegen Streifen im Verlauf
cv2.imwrite(sys.argv[1], np.dstack([np.full((H, W), v, np.float32) for v in (44, 78, 118)] + [al8]).clip(0, 255).astype(np.uint8))
