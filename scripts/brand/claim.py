"""Claim „HaarManufaktur“ (Pinyon Script, OFL) als SVG-Datei: dieselbe Zeile wie im Browser, ohne Webschrift.

Aufruf: python scripts/brand/claim.py <PinyonScript.woff2|ttf> [public/assets/brand/claim.svg]
Die Schriftdatei liegt nach einem Build mit Pinyon Script unter .next/static/media (Familie „Pinyon Script“,
Teilmenge latin) oder bei Google Fonts (OFL).

Nachgebaut wird die Textzeile, wie der Browser sie setzt: font-size 1em, line-height 1, letter-spacing 0.01em
(Chrome gibt jedem Zeichen den Zusatzabstand, auch dem letzten, und lässt bei Sperrung die Ligaturen weg),
Grundlinie im 1-em-Zeilenkasten nach den hhea-Werten. Die Datei umfasst nur die Tinte; die Ränder, mit denen das
Bild genau den Zeilenkasten einnimmt, gibt das Skript aus (in em, für .af-logo__claim-art in globals.css).
Farbe: --af-gold (#8c5e06); der Claim steht nur auf hellem Grund (Kopf, Kasse, Fußzeile).
"""
import io
import sys

import uharfbuzz as hb
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

TEXT = "HaarManufaktur"
EM = 1000.0  # Einheiten je em in der Datei
TRACKING = 0.01  # em, wie .af-logo__claim
GOLD = "#8c5e06"

src = sys.argv[1]
out = sys.argv[2] if len(sys.argv) > 2 else "public/assets/brand/claim.svg"
tt = TTFont(src)
tt.flavor = None
raw = io.BytesIO()
tt.save(raw)
data = raw.getvalue()
tt = TTFont(io.BytesIO(data))

upm = tt["head"].unitsPerEm
k = EM / upm
asc = tt["hhea"].ascent * k
desc = -tt["hhea"].descent * k
baseline = (EM + asc - desc) / 2  # Grundlinie im 1-em-Kasten (line-height: 1)

font = hb.Font(hb.Face(hb.Blob(data)))
buf = hb.Buffer()
buf.add_str(TEXT)
buf.guess_segment_properties()
hb.shape(font, buf, {"liga": False, "clig": False, "dlig": False})

gs = tt.getGlyphSet()
order = tt.getGlyphOrder()
placed = []
x = 0.0
for info, pos in zip(buf.glyph_infos, buf.glyph_positions):
    placed.append((order[info.codepoint], (k, 0, 0, -k, (x + pos.x_offset) * k, baseline - pos.y_offset * k)))
    x += pos.x_advance + TRACKING * upm
width = x * k

bp = BoundsPen(gs)
for name, m in placed:
    gs[name].draw(TransformPen(bp, m))
x0, y0, x1, y1 = bp.bounds
x0, y0, x1, y1 = int(x0) - 2, int(y0) - 2, int(x1) + 3, int(y1) + 3

pen = SVGPathPen(gs, ntos=lambda v: str(round(v)))
for name, m in placed:
    a, b, c, d, e, f = m
    gs[name].draw(TransformPen(pen, (a, b, c, d, e - x0, f - y0)))

w, h = x1 - x0, y1 - y0
svg = (
    f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}">'
    f'<path fill="{GOLD}" d="{pen.getCommands()}"/></svg>\n'
)
with open(out, "w", encoding="utf-8") as fh:
    fh.write(svg)

em = lambda v: f"{v / EM:.4f}em"
print(f"Datei {out}: {w}×{h} ({len(svg)} Bytes)")
print(f"Ränder für den Zeilenkasten (Breite {width:.0f} = {em(width)}): "
      f"oben {em(y0)}, rechts {em(width - x1)}, unten {em(EM - y1)}, links {em(x0)}; Höhe {em(h)}")
