"""
Technik-Ausschnitte der Extensions-Produkte (Strang D, 30.11.2026).

Schneidet aus vorhandenen Produktbildern Hochformat-Ausschnitte (3:4) heraus:
ohne Skalierung, ohne Retusche, nur neu als WebP gespeichert (Qualität 95).
Eine vorhandene Zieldatei wird nie überschrieben (Browser und CDN halten alte Fassungen).

Aufruf (aus dem Projektordner):
  python3 scripts/produktbilder/ausschnitte.py           # fehlende Ausschnitte anlegen
  python3 scripts/produktbilder/ausschnitte.py --pruefen # nur prüfen, nichts schreiben

Prüft außerdem, dass jeder Bildpfad der Produkte 423–435 in src/data/catalog.json
auf eine vorhandene Datei zeigt.

Abhängigkeit: Pillow mit WebP-Unterstützung.
"""
import json
import sys
from pathlib import Path

from PIL import Image, ImageChops, ImageStat

ROOT = Path(__file__).resolve().parents[2]
PRODUCTS = ROOT / "public" / "assets" / "products"
CATALOG = ROOT / "src" / "data" / "catalog.json"

# Ziel, Quelle, x, y, Breite, Höhe (Pixel der Quelle), Inhalt
AUSSCHNITTE = [
    ("423-technik-1.webp", "423-3.webp", 34, 0, 768, 1024, "ein Clip ganz, mit Tressenkante"),
    ("429-technik-1.webp", "429-1.webp", 267, 280, 720, 960, "die drei Tressenkanten"),
    # 435-technik-1: ab y = 456, damit Kartenecke und ihr Schatten (bis y ≈ 455) nicht im Bild sind;
    # die Quelle ist nur 1402 px hoch, deshalb 708 × 944 statt 720 × 960 (freigegeben 29.11.2026).
    ("435-technik-1.webp", "435-1.webp", 338, 456, 708, 944, "die vollen Spitzen"),
    ("435-technik-2.webp", "435-1.webp", 0, 0, 720, 960, "Karte und Bindung am Bündel"),
]
MIN_BREITE, MIN_HOEHE = 720, 960
# Freigegebene Ausnahmen vom Mindestmaß (sauberer Rand wichtiger als 12 px Breite)
AUSNAHMEN_MINDESTMASS = {"435-technik-1.webp": (708, 944)}
BILDFELDER = ("image", "secondImage", "extraImages", "atelierImages")


def ausschnitt(quelle: Path, x: int, y: int, b: int, h: int) -> Image.Image:
    im = Image.open(quelle)
    im.load()
    if x < 0 or y < 0 or x + b > im.width or y + h > im.height:
        raise SystemExit(f"{quelle.name}: Ausschnitt {x},{y} {b}x{h} liegt außerhalb von {im.size}")
    return im.convert("RGB").crop((x, y, x + b, y + h))


def abweichung(a: Image.Image, b: Image.Image) -> float:
    """Mittlere absolute Abweichung je Kanal (0–255)."""
    return sum(ImageStat.Stat(ImageChops.difference(a, b)).mean) / 3


def pruefe_ausschnitt(ziel: Path, soll: Image.Image) -> list[str]:
    fehler = []
    ist = Image.open(ziel).convert("RGB")
    if ist.size != soll.size:
        fehler.append(f"{ziel.name}: Maße {ist.size}, erwartet {soll.size}")
        return fehler
    d = abweichung(ist, soll)
    if d > 2.0:
        fehler.append(f"{ziel.name}: weicht vom Quellausschnitt ab (mittlere Abweichung {d:.2f})")
    print(f"  {ziel.name}: {ist.size[0]}x{ist.size[1]}, Abweichung zur Quelle {d:.2f} (nur WebP-Kodierung)")
    return fehler


def pruefe_katalog() -> list[str]:
    fehler = []
    for p in json.loads(CATALOG.read_text(encoding="utf-8")):
        if not 423 <= p["id"] <= 435:
            continue
        pfade = []
        for feld in BILDFELDER:
            wert = p.get(feld)
            if isinstance(wert, str):
                pfade.append(wert)
            elif isinstance(wert, list):
                pfade.extend(wert)
        if len(pfade) != len(set(pfade)):
            fehler.append(f"{p['id']}: Bild doppelt in der Galerie")
        for pfad in pfade:
            if not (ROOT / "public" / pfad.lstrip("/")).is_file():
                fehler.append(f"{p['id']}: {pfad} fehlt")
    return fehler


def main() -> None:
    nur_pruefen = "--pruefen" in sys.argv[1:]
    fehler: list[str] = []
    for ziel_name, quelle_name, x, y, b, h, _inhalt in AUSSCHNITTE:
        min_b, min_h = AUSNAHMEN_MINDESTMASS.get(ziel_name, (MIN_BREITE, MIN_HOEHE))
        if b < min_b or h < min_h or b * 4 != h * 3:
            fehler.append(f"{ziel_name}: {b}x{h} ist nicht 3:4 oder kleiner als {min_b}x{min_h}")
            continue
        ziel = PRODUCTS / ziel_name
        soll = ausschnitt(PRODUCTS / quelle_name, x, y, b, h)
        if not ziel.exists():
            if nur_pruefen:
                fehler.append(f"{ziel_name} fehlt")
                continue
            soll.save(ziel, "WEBP", quality=95, method=6)
            print(f"  angelegt: {ziel_name} aus {quelle_name} ({x},{y} {b}x{h})")
        fehler += pruefe_ausschnitt(ziel, soll)
    fehler += pruefe_katalog()
    if fehler:
        print("\n".join(["Fehler:"] + fehler))
        raise SystemExit(1)
    print("Ausschnitte und Bildpfade 423–435 in Ordnung.")


if __name__ == "__main__":
    main()
