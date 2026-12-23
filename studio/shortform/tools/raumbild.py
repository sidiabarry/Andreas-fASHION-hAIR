"""Der leere Atelierraum als stark unscharfes Standbild fuer Abspann und Karten (Milchglas statt flacher Flaeche).
Nimmt nur den Teil des Raums, den die Kamera wirklich frei gesehen hat (Tuer und Bild, oberhalb von Andrea).
Aufruf: raumbild.py ordner_quelle public/gemeinsam/raum-weich.jpg [radius in Quellpixeln] [x0 des Ausschnitts]"""
import sys, os
import cv2, numpy as np
sys.path.insert(0, os.path.dirname(__file__))
from natur import Raum
from look import W, H
src, aus = sys.argv[1:3]; radius = float(sys.argv[3]) if len(sys.argv) > 3 else 14; x0 = int(sys.argv[4]) if len(sys.argv) > 4 else 110
r = Raum(f'{src}/platte.png', radius); b = r(np.ones(3, np.float32))
h = 560; w = round(h * W / H); b = b[:h, x0:x0 + w]                      # 9:16 aus dem oberen Teil
b = cv2.GaussianBlur(cv2.resize(b, (W, H), interpolation=cv2.INTER_CUBIC), (0, 0), 12)
cv2.imwrite(aus, np.clip(b, 0, 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 93]); print(aus, b.shape, b.reshape(-1, 3).mean(0).round(1))
