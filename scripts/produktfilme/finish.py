"""Produktfilme rendern (Remotion) und als Web-Fassung ablegen.

Je Film: Remotion-Master (crf 12, bt709) → Web-Fassung H.264 yuv420p, ohne Ton, +faststart, höchstens LIMIT Bytes
(crf wird so lange erhöht, bis die Größe passt) → Standbild = erstes Bild mit Material (Ende der Überblendung aus der Karte).
Ausgabe: public/assets/video/<id>-film-v2.mp4 und <id>-film-v2-poster.jpg im Shop.

Aufruf (aus scripts/produktfilme, nach prepare.py):  python3 -I finish.py [<id> ...]
"""
import json
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
VIDEO = HERE.parents[1] / "public" / "assets" / "video"
OUT = HERE / "out"
LIMIT = 2_500_000
INTRO = 72  # wie src/cuts.ts: erstes Bild, auf dem nur noch Material zu sehen ist
COLOR = ["-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv"]


def run(args):
    subprocess.run(args, check=True)


def finish(film):
    OUT.mkdir(exist_ok=True)
    master = OUT / f"{film}-master.mp4"
    run(["npx", "remotion", "render", "src/index.ts", f"film-{film}", str(master), "--codec=h264", "--crf=12", "--color-space=bt709", "--log=error"])
    web, poster = VIDEO / f"{film}-film-v2.mp4", VIDEO / f"{film}-film-v2-poster.jpg"
    for crf in range(21, 34):
        run(["ffmpeg", "-v", "error", "-y", "-i", str(master), "-an", "-c:v", "libx264", "-preset", "veryslow", "-tune", "film", "-crf", str(crf),
             "-profile:v", "high", "-pix_fmt", "yuv420p", *COLOR, "-movflags", "+faststart", str(web)])
        if web.stat().st_size <= LIMIT:
            break
    run(["ffmpeg", "-v", "error", "-y", "-i", str(master), "-vf", f"select=eq(n\\,{INTRO})", "-frames:v", "1", "-q:v", "3", str(poster)])
    print(f"{web.name}: crf {crf}, {web.stat().st_size / 1e6:.2f} MB; {poster.name}: {poster.stat().st_size / 1e3:.0f} kB", flush=True)


films = sys.argv[1:] or list(json.loads((HERE / "src" / "films.json").read_text())["films"])
for film in films:
    finish(film)
