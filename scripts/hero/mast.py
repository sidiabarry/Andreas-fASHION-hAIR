"""Schriftzug „ANDRÉIA’S / FASHION HAIR“ als Pfade (Bodoni Moda, OFL, opsz 96) für ein schriftfreies SVG."""
import sys
import uharfbuzz as hb
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen

S = sys.argv[1]

def shape(path, text, tracking=0.0):
    blob = hb.Blob.from_file_path(path)
    face = hb.Face(blob)
    font = hb.Font(face)
    buf = hb.Buffer()
    buf.add_str(text)
    buf.guess_segment_properties()
    hb.shape(font, buf, {"kern": True, "liga": False})
    tt = TTFont(path)
    gs = tt.getGlyphSet()
    order = tt.getGlyphOrder()
    upm = tt["head"].unitsPerEm
    glyphs = []
    x = 0.0
    for info, pos in zip(buf.glyph_infos, buf.glyph_positions):
        glyphs.append((order[info.codepoint], x + pos.x_offset, pos.y_offset))
        x += pos.x_advance + tracking * upm
    return gs, glyphs, upm, x - tracking * upm

def outline(path, text, size, ox, baseline, tracking=0.0, width=None):
    gs, glyphs, upm, adv = shape(path, text, tracking)
    if width is not None and len(glyphs) > 1:
        # gleichmäßig sperren, bis die Zeile genau `width` breit ist (Tinte, nicht Vorschub)
        b = ink_bounds(gs, glyphs)
        ink = (b[2] - b[0]) * size / upm
        extra = (width - ink) / (len(glyphs) - 1) * upm / size
        glyphs = [(n, x + i * extra, y) for i, (n, x, y) in enumerate(glyphs)]
    b = ink_bounds(gs, glyphs)
    pen = SVGPathPen(gs)
    k = size / upm
    for name, x, y in glyphs:
        tp = TransformPen(pen, (k, 0, 0, -k, ox + (x - b[0]) * k, baseline - y * k))
        gs[name].draw(tp)
    return pen.getCommands(), (b[2] - b[0]) * k, b[3] * k, -b[1] * k

def ink_bounds(gs, glyphs):
    bp = BoundsPen(gs)
    for name, x, y in glyphs:
        tp = TransformPen(bp, (1, 0, 0, 1, x, y))
        gs[name].draw(tp)
    return bp.bounds

f500 = f"{S}/font/bodoni-" + (sys.argv[2] if len(sys.argv) > 2 else "48") + "-500.ttf"
f400 = f"{S}/font/bodoni-" + (sys.argv[3] if len(sys.argv) > 3 else "24") + "-500.ttf"
size1 = 200.0
d1, w1, asc1, desc1 = outline(f500, "ANDRÉIA’S", size1, 0, 0)
# Zeile 1: Oberkante (inkl. Akzent) bei y = 0
top = asc1
d1, w1, asc1, desc1 = outline(f500, "ANDRÉIA’S", size1, 0, top)
size2 = size1 * float(sys.argv[4] if len(sys.argv) > 4 else 0.5)
gap = size1 * 0.16
# Versalhöhe der Grundzeile für den Abstand
_, _, cap1, _ = outline(f500, "ANDRIS", size1, 0, 0)
base2 = top + gap
_, _, cap2, _ = outline(f400, "FASHION HAIR", size2, 0, 0)
base2 = top + gap + cap2
d2, w2, _, _ = outline(f400, "FASHION HAIR", size2, 0, base2, width=w1)
H = base2
print(f"W={w1:.1f} H={H:.1f} top={top:.1f} cap1={cap1:.1f} cap2={cap2:.1f}")
open(f"{S}/still/mast.json", "w").write(__import__("json").dumps({"w": round(w1, 1), "h": round(H, 1), "d1": d1, "d2": d2}))
