"""Zwischenmaterial für die Produktfilme: jede Szene aus src/films.json einzeln stabilisieren (vidstab), leicht schärfen,
ohne Ton, 576×1024, 30 fps, bt709, hohe Qualität (crf 11). Kein Farbfilter: Das Haar bleibt 1:1.
Außerdem die Schriften der Marke aus dem Next-Build kopieren (next/font, SIL OFL), damit Remotion nichts aus dem Netz lädt.

Aufruf (aus scripts/produktfilme):  python3 -I prepare.py <ordner-mit-rohvideos> [<.next-ordner>]
Ausgabe: public/clips/<film>-<n>.mp4, public/fonts/*.woff2 und public/phoenix.svg (nicht eingecheckt). Vorhandene Clips werden übersprungen.
"""
import json
import re
import shutil
import subprocess
import sys
import tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

HERE = Path(__file__).resolve().parent
SRC_DIR = Path(sys.argv[1])
NEXT_DIR = Path(sys.argv[2]) if len(sys.argv) > 2 else HERE.parents[1] / ".next"
CLIPS = HERE / "public" / "clips"
FONTS = HERE / "public" / "fonts"
COLOR = ["-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv"]


def ffmpeg(args):
    subprocess.run(["ffmpeg", "-v", "error", "-y", *args], check=True)


def source(key):
    found = sorted(SRC_DIR.glob(f"*{key}*.mp4"))
    if len(found) != 1:
        raise SystemExit(f"Rohvideo {key}: {len(found)} Treffer in {SRC_DIR}")
    return found[0]


def stabilize(job):
    out, src, a, b = job
    if out.exists():
        return f"{out.name} (vorhanden)"
    tmp = Path(tempfile.mkdtemp())
    raw, trf = tmp / "raw.mp4", tmp / "t.trf"
    ffmpeg(["-ss", f"{a}", "-t", f"{b - a}", "-i", str(src), "-an", "-vf", "fps=30,scale=576:1024:flags=lanczos,format=yuv420p",
            "-c:v", "libx264", "-crf", "8", *COLOR, str(raw)])
    ffmpeg(["-i", str(raw), "-vf", f"vidstabdetect=shakiness=5:accuracy=15:result={trf}", "-f", "null", "-"])
    ffmpeg(["-i", str(raw), "-an", "-vf", f"vidstabtransform=input={trf}:smoothing=18:optzoom=1:interpol=bicubic,unsharp=5:5:0.45:5:5:0.0,format=yuv420p",
            "-c:v", "libx264", "-crf", "11", "-g", "15", *COLOR, str(out)])
    shutil.rmtree(tmp)
    return out.name


def fonts():
    """Lateinische Schnitte von Cormorant Garamond (normal) und Pinyon Script aus dem CSS des Next-Builds suchen."""
    FONTS.mkdir(parents=True, exist_ok=True)
    wanted = {"Cormorant Garamond": "cormorant.woff2", "Pinyon Script": "pinyon.woff2"}
    for css in (NEXT_DIR / "static" / "chunks").glob("*.css"):
        for face in re.findall(r"@font-face\{[^}]*\}", css.read_text(errors="ignore")):
            family = re.search(r"font-family:([^;]+);", face).group(1).strip("'\" ")
            if family in wanted and "font-style:normal" in face and "unicode-range:U+??" in face:
                media = re.search(r"url\(\.\./media/([^)]+)\)", face).group(1)
                shutil.copyfile(NEXT_DIR / "static" / "media" / media, FONTS / wanted.pop(family))
        if not wanted:
            return
    raise SystemExit(f"Schriften nicht im Next-Build gefunden ({', '.join(wanted)}): erst `npm run build` im Shop ausführen")


def main():
    plan = json.loads((HERE / "src" / "films.json").read_text())["films"]
    CLIPS.mkdir(parents=True, exist_ok=True)
    fonts()
    shutil.copyfile(HERE.parents[1] / "public" / "assets" / "brand" / "phoenix.svg", HERE / "public" / "phoenix.svg")
    # Vorhandene Clips brauchen ihr Rohvideo nicht mehr: So genügt für einen neuen Film der Ordner mit seinen eigenen Rohvideos.
    jobs = [(CLIPS / f"{film}-{n}.mp4", source(scene[0]), float(scene[1]), float(scene[2]))
            for film, spec in plan.items() for n, scene in enumerate(spec["scenes"], start=1)
            if not (CLIPS / f"{film}-{n}.mp4").exists()]
    with ThreadPoolExecutor(max_workers=4) as pool:
        for name in pool.map(stabilize, jobs):
            print("fertig:", name, flush=True)


main()
