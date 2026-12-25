"""nahfoto.py atelierfoto.jpg public/gemeinsam/nahfoto.jpg

Nahbild fuer Lupe, Riesenlinse und die Buchstaben HAAR im Haar-Reel: ein Ausschnitt aus dem echten Atelierfoto des Stuecks.
Das Foto wird nur gedreht (20 Grad im Uhrzeigersinn, damit das Haar wie im Film nach unten faellt) und auf das groesste Feld
beschnitten, das ganz aus Haar besteht (ohne die Spitze des V oben und ohne die duenne Stelle links unten, durch die das Laken scheint). Keine Retusche, keine Schaerfung, keine Farbaenderung: Was die Lupe zeigt, ist das Foto.
Massstab 1,4: Ein Pixel des Fotos fuellt knapp anderthalb Pixel im Film, die Lupe vergroessert also wirklich.
"""
import sys, cv2, numpy as np
quelle, ziel = sys.argv[1], sys.argv[2]
DREH, FELD, BILD, RAND = -20, (560, 660, 770, 918), (1080, 1287), 40            # Feld im gedrehten Foto (x, y, b, h): ohne die Spitze des V und ohne Laken. Zielgroesse des Felds, Rand fuer die langsame Fahrt
b = cv2.imread(quelle); H, W = b.shape[:2]; s = BILD[0] / FELD[2]
M = cv2.getRotationMatrix2D((W / 2, H / 2), DREH, 1.0)
M = np.vstack([M, [0, 0, 1]]); T = np.array([[s, 0, -FELD[0] * s + RAND], [0, s, -FELD[1] * s + RAND], [0, 0, 1]])        # drehen, Feld nach (RAND, RAND) legen, skalieren
aus = cv2.warpAffine(b, (T @ M)[:2], (BILD[0] + 2 * RAND, BILD[1] + 2 * RAND), flags=cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_REFLECT_101)
cv2.imwrite(ziel, aus, [cv2.IMWRITE_JPEG_QUALITY, 96])
print(ziel, aus.shape[1], 'x', aus.shape[0], 'Massstab', round(s, 3), 'Rand', RAND)
