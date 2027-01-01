"""Natuerliches Licht: Hintergrund, Haut, Helligkeit und Kontrast bleiben wie gefilmt. Nur der blaue Fensterstich im dunklen Haar geht zur Haelfte zurueck."""
import numpy as np, cv2

def glatt(x, a, b):
    t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)

def licht(bgr, mass=.5):
    """bgr uint8 -> float32 0..1 (BGR). Helligkeit L wird nie veraendert; nur kuehle, dunkle Stellen (b < 0, L < 70) laufen ein Stueck auf Neutral zu."""
    f = bgr.astype(np.float32) / 255; L, a, b = cv2.split(cv2.cvtColor(f, cv2.COLOR_BGR2LAB))
    k = mass * (1 - glatt(L, 50, 70)); neu = b - k * np.minimum(b, 0)
    return np.clip(cv2.cvtColor(cv2.merge([L, a, neu]).astype(np.float32), cv2.COLOR_LAB2BGR), 0, 1)
