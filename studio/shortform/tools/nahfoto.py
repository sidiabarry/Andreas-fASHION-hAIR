"""nahfoto.py atelierfoto.jpg public/gemeinsam/nahfoto.jpg

Nahbild fuer Lupe, Riesenlinse und die Buchstaben HAAR im Haar-Reel: ein Ausschnitt aus dem echten Atelierfoto des Stuecks.
Das Foto wird nur gedreht (45 Grad im Uhrzeigersinn, damit das Haar wie im Film nach unten faellt) und beschnitten. Keine Retusche, keine Schaerfung, keine Farbaenderung: Was die Lupe zeigt, ist das Foto.
Das Atelierfoto ist nur in einem breiten Band von links oben nach rechts unten scharf. Drehung und Feld sind so gewaehlt, dass alles, was man sieht (Riesenlinse und das Wort HAAR), in diesem Band liegt und
ganz aus Haar besteht. Mit 20 Grad ragte die rechte obere Ecke heraus, und das R von HAAR war unscharf.
Massstab 1,5: Ein Pixel des Fotos fuellt anderthalb Pixel im Film, die Lupe vergroessert also wirklich.
"""
import sys, cv2, numpy as np
quelle, ziel = sys.argv[1], sys.argv[2]
DREH, FELD, BILD, RAND = -45, (301, 781, 720, 858), (1080, 1287), 40            # Feld im gedrehten Foto (x, y, b, h): nur scharfes Haar. Zielgroesse des Felds, Rand fuer die langsame Fahrt
b = cv2.imread(quelle); H, W = b.shape[:2]; s = BILD[0] / FELD[2]
M = cv2.getRotationMatrix2D((W / 2, H / 2), DREH, 1.0)
M = np.vstack([M, [0, 0, 1]]); T = np.array([[s, 0, -FELD[0] * s + RAND], [0, s, -FELD[1] * s + RAND], [0, 0, 1]])        # drehen, Feld nach (RAND, RAND) legen, skalieren
aus = cv2.warpAffine(b, (T @ M)[:2], (BILD[0] + 2 * RAND, BILD[1] + 2 * RAND), flags=cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_REFLECT_101)
cv2.imwrite(ziel, aus, [cv2.IMWRITE_JPEG_QUALITY, 96])
print(ziel, aus.shape[1], 'x', aus.shape[0], 'Massstab', round(s, 3), 'Rand', RAND)
