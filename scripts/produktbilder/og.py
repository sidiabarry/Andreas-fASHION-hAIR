"""
Vorschaubilder für geteilte Produktlinks (WhatsApp, Instagram, iMessage; Strang H, M11).

Erzeugt je sichtbarem Stück public/assets/og/<id>.jpg im Querformat 1200 × 630 (JPEG, Qualität 82, unter 200 KB):
Elfenbein-Grund #fbf7f1, das Hauptbild vollständig eingepasst (höchstens 590 px hoch, mittig), feine Goldlinie als
Rahmen (1 px, 20 px Abstand). Kein Eingriff ins Haar, keine Schrift (Titel und Preis zeigt der Dienst aus og:title
und og:description). Vorhandene Dateien werden neu geschrieben, damit Bildwechsel im Katalog ankommen.

Aufruf (aus dem Projektordner):
  python3 scripts/produktbilder/og.py            # alle sichtbaren Stücke
  python3 scripts/produktbilder/og.py --pruefen  # nur prüfen, dass jede Datei existiert und 1200 × 630 misst

Abhängigkeit: Pillow mit WebP-Unterstützung.
"""
import io
import json
import sys
from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[2]
CATALOG = ROOT / "src" / "data" / "catalog.json"
OUT = ROOT / "public" / "assets" / "og"
W, H = 1200, 630
IMAGE_H = 590
FRAME_INSET = 20
IVORY = (0xFB, 0xF7, 0xF1)
GOLD = (0x8C, 0x5E, 0x06)
QUALITY = 82
MAX_BYTES = 200 * 1024


def render(src: Path) -> bytes:
    canvas = Image.new("RGB", (W, H), IVORY)
    # Rahmen zuerst: Das Bild liegt darüber und unterbricht die Linie oben und unten (kein Strich quer durchs Haar)
    draw = ImageDraw.Draw(canvas)
    draw.rectangle([FRAME_INSET, FRAME_INSET, W - 1 - FRAME_INSET, H - 1 - FRAME_INSET], outline=GOLD, width=1)
    with Image.open(src) as img:
        img = img.convert("RGB")
        scale = min(IMAGE_H / img.height, (W - 2 * FRAME_INSET - 40) / img.width)
        size = (round(img.width * scale), round(img.height * scale))
        img = img.resize(size, Image.LANCZOS)
        canvas.paste(img, ((W - size[0]) // 2, (H - size[1]) // 2))
    quality = QUALITY
    while True:
        buf = io.BytesIO()
        canvas.save(buf, "JPEG", quality=quality, optimize=True, progressive=True)
        if buf.tell() <= MAX_BYTES or quality <= 60:
            return buf.getvalue()
        quality -= 4


def main() -> int:
    check = "--pruefen" in sys.argv
    products = [p for p in json.loads(CATALOG.read_text(encoding="utf-8")) if not p.get("hidden")]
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
