"""
Vorschaubilder für geteilte Produktlinks (WhatsApp, Instagram, iMessage; Strang H, M11).

Erzeugt je sichtbarem Stück public/assets/og/<id>.jpg im Querformat 1200 × 630 (JPEG, Qualität 86, unter 200 KB).
Das Hauptbild steht in voller Höhe in der Mitte; die Studiowand des Fotos läuft nach links und rechts weiter, ohne
sichtbaren Kasten (dunkle Atelierfotos bleiben dunkel, helle Extensions-Fotos hell). So bleibt das Stück auch im
quadratischen Ausschnitt (WhatsApp) ganz sichtbar.

Wie die Wand verlängert wird:
- Wandfarbe je Bildzeile aus dem Median der äußersten Spalten, durch eine robuste Kurve (Grad 3) geglättet:
  Haar oder Büste, die bis an den Rand reichen, fallen als Ausreißer heraus und ziehen keine Streifen.
- Am Bildrand läuft die glatte Wand breit in die Verlängerung über (bis 110 px), Haar und Ware (erkannt an ihrer
  Struktur) bleiben deckend und blenden nur auf den letzten 22 px aus. Lichtverläufe der Aufnahme enden so weich.
- Die verlängerte Wand bekommt die gemessene Körnung des Fotos, damit sie nicht glatter wirkt als die Aufnahme.
Kein Eingriff ins Haar, keine Schrift (Titel und Preis zeigt der Dienst aus og:title und og:description).
Vorhandene Dateien werden neu geschrieben, damit Bildwechsel im Katalog ankommen; das Ergebnis ist reproduzierbar.

Aufruf (aus dem Projektordner):
  python3 scripts/produktbilder/og.py            # alle sichtbaren Stücke
  python3 scripts/produktbilder/og.py 422 435    # nur diese Stücke
  python3 scripts/produktbilder/og.py --pruefen  # nur prüfen, dass jede Datei existiert und 1200 × 630 misst

Abhängigkeiten: Pillow mit WebP-Unterstützung, numpy, opencv-python (wie grund-elfenbein.py).
"""
import io
import json
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
CATALOG = ROOT / "src" / "data" / "catalog.json"
OUT = ROOT / "public" / "assets" / "og"
W, H = 1200, 630
FEATHER_WIDE = 110  # glatte Wand: breiter Übergang in die Verlängerung
FEATHER_MIN = 22  # Haar und Ware am Rand: nur ein kurzes Ausblenden
QUALITY = 86
MAX_BYTES = 200 * 1024


def smoother(t: np.ndarray) -> np.ndarray:
    t = np.clip(t, 0, 1)
    return t * t * t * (t * (t * 6 - 15) + 10)


def backdrop(cols: np.ndarray) -> np.ndarray:
    """Wandfarbe je Zeile (h, 3) aus den Randspalten (h, k, 3): robuste Kurve, Ausreißer (Haar, Büste) zählen kaum."""
    p = np.median(cols, axis=1).astype(np.float64)
    y = np.linspace(-1, 1, len(p))
    weights = np.ones(len(p))
    for _ in range(8):
        fit = np.stack([np.polyval(np.polyfit(y, p[:, c], 3, w=weights), y) for c in range(3)], 1)
        resid = np.linalg.norm(p - fit, axis=1)
        scale = 1.4826 * np.median(resid) + 0.5
        weights = 1.0 / (1.0 + (resid / (2.5 * scale)) ** 4)
    return fit.astype(np.float32)


def blend_edge(zone: np.ndarray, wall: np.ndarray) -> np.ndarray:
    """zone (h, F, 3) mit Spalte 0 am äußeren Rand: glatte Wand läuft breit aus, strukturierte Teile bleiben deckend."""
    width = zone.shape[1]
    lum = zone.mean(axis=2)
    mean = cv2.blur(lum, (9, 9))
    texture = np.sqrt(np.maximum(cv2.blur(lum * lum, (9, 9)) - mean * mean, 0))
    deviation = np.linalg.norm(zone - wall[:, None, :], axis=2)
    content = ((texture > 5) & (deviation > 16)).astype(np.float32)
    content = np.clip(cv2.GaussianBlur(cv2.dilate(content, np.ones((9, 9), np.uint8)), (0, 0), 6), 0, 1)
    d = np.arange(width, dtype=np.float32)
    wide = smoother((d + 1) / (width + 1))[None, :]
    short = smoother((d + 1) / (FEATHER_MIN + 1))[None, :]
    alpha = np.maximum(wide, content * short)[:, :, None]
    return alpha * zone + (1 - alpha) * wall[:, None, :]


def compose(src: Path) -> Image.Image:
    with Image.open(src) as img:
        img = img.convert("RGB")
        scale = min(H / img.height, W / img.width)
        w, h = round(img.width * scale), round(img.height * scale)
        arr = np.asarray(img.resize((w, h), Image.LANCZOS)).astype(np.float32)
    x0, y0 = (W - w) // 2, (H - h) // 2
    k = max(4, w // 80)
    left, right = backdrop(arr[:, :k]), backdrop(arr[:, -k:])
    feather = min(FEATHER_WIDE, w // 4)
    photo = arr.copy()
    photo[:, :feather] = blend_edge(arr[:, :feather], left)
    photo[:, w - feather:] = blend_edge(arr[:, w - feather:][:, ::-1], right)[:, ::-1]
    resid = arr[:, :k] - left[:, None, :]
    grain = float(np.clip(1.4826 * np.median(np.abs(resid - np.median(resid))), 0.6, 2.4))

    canvas = np.empty((H, W, 3), np.float32)
    if y0 > 0:  # Querformat: oben und unten die Randzeilen fortsetzen (bei den heutigen Fotos nicht nötig)
        canvas[:y0] = np.median(arr[:k], axis=0)[None, :, :].mean(axis=1, keepdims=True)
        canvas[y0 + h:] = np.median(arr[-k:], axis=0)[None, :, :].mean(axis=1, keepdims=True)
    canvas[y0:y0 + h, :x0] = left[:, None, :]
    canvas[y0:y0 + h, x0 + w:] = right[:, None, :]
    canvas[y0:y0 + h, x0:x0 + w] = photo
    band = np.ones((H, W), bool)
    band[y0:y0 + h, x0:x0 + w] = False
    rng = np.random.default_rng(7)
    canvas[band] += rng.normal(0, grain, (H, W, 1)).astype(np.float32)[band]
    return Image.fromarray(np.clip(canvas + 0.5, 0, 255).astype(np.uint8))


def render(src: Path) -> bytes:
    canvas = compose(src)
    quality = QUALITY
    while True:
        buf = io.BytesIO()
        canvas.save(buf, "JPEG", quality=quality, optimize=True, progressive=True)
        if buf.tell() <= MAX_BYTES or quality <= 60:
            return buf.getvalue()
        quality -= 4


def main() -> int:
    check = "--pruefen" in sys.argv
    only = {int(a) for a in sys.argv[1:] if a.isdigit()}
    products = [p for p in json.loads(CATALOG.read_text(encoding="utf-8")) if not p.get("hidden")]
    if only:
        products = [p for p in products if p["id"] in only]
    OUT.mkdir(parents=True, exist_ok=True)
    problems = 0
    for p in products:
        target = OUT / f"{p['id']}.jpg"
        if check:
            if not target.exists():
                print(f"fehlt: {target.relative_to(ROOT)}")
                problems += 1
                continue
            with Image.open(target) as img:
                if img.size != (W, H):
                    print(f"falsches Maß {img.size}: {target.relative_to(ROOT)}")
                    problems += 1
            continue
        src = ROOT / "public" / p["image"].lstrip("/")
        data = render(src)
        target.write_bytes(data)
        print(f"{target.relative_to(ROOT)}  {len(data) // 1024} KB")
    if check:
        print("ok" if not problems else f"{problems} Probleme")
    return 1 if problems else 0


if __name__ == "__main__":
    sys.exit(main())
