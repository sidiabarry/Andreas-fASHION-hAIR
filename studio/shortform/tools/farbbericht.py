"""Farbbericht als Grafik: farbbericht.py ordner_quelle public proben.json atelierfoto.jpg ausgabe.html
Zeigt (1) dasselbe Haar in Foto, Rohvideo und Reel, (2) den Gelbanteil je Messweg, (3) rekonstruierte Reflexionskurven.
Die Kurven sind aus Kamerafarben zurueckgerechnet (Jakob und Hanika 2019), keine Spektrometermessung. Das steht auch in der Grafik.
Der Bildvergleich zeigt dasselbe Originalbild roh und fertig gerechnet (build.bilder, vor Kamerafahrt und Freistellung), also dieselbe Stelle im Haar.
Die Zahlen der Reels kommen aus der fertigen Datei, wenn farbprobe_fertig.py gelaufen ist (Feld "datei"), sonst aus dem Bild vor dem Rendern ("fertig")."""
from decimal import Decimal, ROUND_HALF_UP
import sys, os, json, base64, warnings, runpy
import cv2, numpy as np
warnings.filterwarnings('ignore'); import colour
colour.utilities.filter_warnings(True)
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER); from bildlesen import lies; quelle, pub, proben, foto, aus = sys.argv[1:6]
SH = colour.SpectralShape(400, 700, 5); WL = SH.wavelengths
C = colour.MSDS_CMFS['CIE 1931 2 Degree Standard Observer'].copy().align(colour.SpectralShape(360, 780, 5)); I = colour.SDS_ILLUMINANTS['D65'].copy().align(colour.SpectralShape(360, 780, 5))
w = colour.CCS_ILLUMINANTS['CIE 1931 2 Degree Standard Observer']['D65']
def kurve(lab, L=49.):
    """Reflexion (0..1) eines Farbtons, auf gleiche Helligkeit L gerechnet, damit nur der Farbton verglichen wird."""
    X = colour.Lab_to_XYZ(np.array(lab, float), w); X = X * (colour.Lab_to_XYZ(np.array([L, 0, 0.]), w)[1] / X[1])
    return np.interp(WL, C.shape.wavelengths, colour.recovery.XYZ_to_sd_Jakob2019(X, C, I).copy().align(C.shape).values)
P = json.load(open(proben)); DATEI = all('datei' in p for p in P); FE = [p['datei' if DATEI else 'fertig'] for p in P]; F = np.median(FE, 0); R = np.median([p['roh'] for p in P], 0); FB = [f[2] for f in FE]; RB = [p['roh'][2] for p in P]
WEGE = [('Atelierfotos', 'zwei Fotos, auf neutrales Weiß gerechnet', 25.9, 4.0, (48.8, 3.6, 25.9)), ('Nahfilm ohne Fensterglanz', 'kühler Lichtreflex herausgerechnet', 15.0, 3.0, (49, 4.5, 15.0)),
        ('Nahfilm, Montur als Bezug', 'dieselbe Tüllbasis in beiden Bildern', 20.9, 3.7, (48, 4.4, 20.9)), ('Handyvideo, Clips als Bezug', 'Clips und Basis als Weiß- und Tonwert', 22.2, 3.2, (54.5, 4.0, 22.2))]
ZIEL, ZU = 21.0, 3.0
K = np.array([kurve(x[4]) for x in WEGE]); kr, kf = kurve(R), kurve(F)
INK, MUT, LIN, PAP, GOLD, BLAU, BAND = '#1e1813', '#6d5f50', '#e2d6c4', '#fbf7f1', '#a8720c', '#3a72b8', '#e9dcc6'
de = lambda x, n=1: str(Decimal(str(round(float(x), 4))).quantize(Decimal(1).scaleb(-n), ROUND_HALF_UP)).replace('.', ',').replace('-', '−')      # kaufmaennisch gerundet wie im Farbdokument
def uri(b): return 'data:image/jpeg;base64,' + base64.b64encode(cv2.imencode('.jpg', b, [cv2.IMWRITE_JPEG_QUALITY, 92])[1]).decode()
# ---- 1. Ausschnitte: gleiche Stelle im Video roh und fertig, dazu das Atelierfoto
SCHNITT, k, x, y, b, h = 'termine', 4, 305, 1440, 300, 400
arg, sys.argv = sys.argv, [HIER + '/build.py', HIER + '/../reels/joker.json', quelle, pub]; os.environ['NUR_META'] = '1'
bau = runpy.run_path(HIER + '/build.py', run_name='bau'); sys.argv = arg                  # nur die Funktionen, ohne zu bauen
_, c0, _, f0, n0 = [q for q in bau['jobs'] if q[1]['id'] == SCHNITT][0]
r0 = lies(bau['ORIGINAL'] or quelle + '/base30.mp4', [f0 + k])[f0 + k]                    # dasselbe Originalbild, das das Reel zeigt
roh = cv2.resize(r0, (1080, 1920), interpolation=cv2.INTER_CUBIC)
f = cv2.resize(np.clip(next(iter(bau['bilder'](c0, f0, n0, [k])))[0], 0, 255).astype(np.uint8), (1080, 1920), interpolation=cv2.INTER_AREA)
at = cv2.imread(foto); ah, aw = at.shape[:2]
ab = at[int(.50 * ah):int(.86 * ah), int(.30 * aw):int(.30 * aw) + int(.36 * ah * b / h)]
BILD = [('Im Atelier fotografiert', 'das echte Stück, Mittel aus zwei Fotos', uri(cv2.resize(ab, (b * 2, h * 2), interpolation=cv2.INTER_AREA if ab.shape[0] > h * 2 else cv2.INTER_CUBIC)), WEGE[0][4]),
        ('Handyvideo, unbearbeitet', f'silbergrau, Median aus {len(P)} Szenen', uri(roh[y:y + h, x:x + b]), R), ('Unser Reel', f'farbkorrigiert, Median aus {len(P)} Szenen', uri(f[y:y + h, x:x + b]), F)]
karten = ''.join(f'<figure><div class="b" style="background-image:url({u})"></div><figcaption><b>{t}</b><span>{s}</span><i>L* {de(l[0],0)} &nbsp;a* {de(l[1])} &nbsp;b* {de(l[2])}</i></figcaption></figure>' for t, s, u, l in BILD)
# ---- 2. Punkte mit Unsicherheit auf der Blau-Gelb-Achse
W2, x0, x1 = 1360, 470, 1330; X = lambda q: x0 + (q + 6) / 38 * (x1 - x0); zeilen = []; y = 46; Z = 66; H2 = y + Z * 6 + 78
s = f'<rect x="{X(ZIEL-ZU):.1f}" y="20" width="{X(ZIEL+ZU)-X(ZIEL-ZU):.1f}" height="{Z*6+26}" fill="{BAND}"/>'
for t in (0, 10, 20, 30): s += f'<line x1="{X(t):.1f}" x2="{X(t):.1f}" y1="20" y2="{Z*6+46}" stroke="{LIN}"/><text x="{X(t):.1f}" y="{Z*6+76}" class="t" text-anchor="middle">{t}</text>'
s += f'<line x1="{X(ZIEL):.1f}" x2="{X(ZIEL):.1f}" y1="20" y2="{Z*6+46}" stroke="{MUT}" stroke-width="1.5" stroke-dasharray="6 4"/><text x="{X(ZIEL):.1f}" y="8" class="t" text-anchor="middle" style="fill:{INK}">Zielwert 21 ± 3</text>'
def zeile(i, n, u, m, lo, hi, f, wert, voll=True):
    yy = y + Z * i + 12
    return (f'<text x="0" y="{yy-3}" class="n">{n}</text><text x="0" y="{yy+23}" class="u">{u}</text><line x1="{X(lo):.1f}" x2="{X(hi):.1f}" y1="{yy}" y2="{yy}" stroke="{f}" stroke-width="2" stroke-linecap="round"/>'
            f'<circle cx="{X(m):.1f}" cy="{yy}" r="9" fill="{f}" stroke="{PAP}" stroke-width="2"/>' + ('' if not voll else f'<text x="{X(lo)-16:.1f}" y="{yy+8}" class="w" text-anchor="end">{wert}</text>' if X(hi) + 70 > X(ZIEL) > X(hi) else f'<text x="{X(hi)+16:.1f}" y="{yy+8}" class="w">{wert}</text>'))
s += zeile(0, 'Handyvideo, unbearbeitet', f'{len(P)} Szenen, Median und Spanne', float(np.median(RB)), min(RB), max(RB), BLAU, de(float(np.median(RB))))
for i, (n, u, m, d, _) in enumerate(WEGE): s += zeile(i + 1, n, u, m, m - d, m + d, '#857565', de(m))
s += zeile(5, 'Unsere Reels, fertig' if DATEI else 'Unsere Reels vor dem Rendern', f'{len(P)} Szenen' + (' in den fertigen Dateien' if DATEI else '') + ', Median und Spanne', float(np.median(FB)), min(FB), max(FB), GOLD, '').replace('</circle>', '') + f'<text x="{X(max(ZIEL+ZU, max(FB)))+16:.1f}" y="{y+Z*5+20}" class="w">{de(float(np.median(FB)))}</text>'
# ---- 3. Reflexionskurven bei gleicher Helligkeit
W3, H3, l, r_, o, u_ = 1360, 470, 64, 250, 16, 60; hi = 40.; XX = lambda q: l + (q - 400) / 300 * (W3 - l - r_); YY = lambda q: H3 - u_ - q * 100 / hi * (H3 - o - u_)
pf = lambda k_: 'M' + ' L'.join(f'{XX(a_):.1f} {YY(b_):.1f}' for a_, b_ in zip(WL, k_)); g = ''
for t in (0, 10, 20, 30, 40): g += f'<line x1="{l}" x2="{W3-r_}" y1="{YY(t/100):.1f}" y2="{YY(t/100):.1f}" stroke="{LIN}"/><text x="{l-12}" y="{YY(t/100)+7:.1f}" class="t" text-anchor="end">{t}{" %" if t==40 else ""}</text>'
for t, n in ((450, 'Blau'), (550, 'Grün'), (650, 'Rot')): g += f'<text x="{XX(t):.1f}" y="{H3-14}" class="t" text-anchor="middle">{n}, {t} nm</text>'
g += '<path d="' + pf(K.max(0)) + ' L' + ' L'.join(f'{XX(a_):.1f} {YY(b_):.1f}' for a_, b_ in zip(WL[::-1], K.min(0)[::-1])) + f' Z" fill="{BAND}"/><path d="{pf(kr)}" fill="none" stroke="{BLAU}" stroke-width="3" stroke-linejoin="round"/><path d="{pf(kf)}" fill="none" stroke="{GOLD}" stroke-width="3" stroke-linejoin="round"/>'
ye, yr, yb = YY(kf[-1]), YY(kr[-1]), YY((K.max(0)[-1] + K.min(0)[-1]) / 2)
def ende(yy, f, t, u): return f'<circle cx="{XX(700):.1f}" cy="{yy:.1f}" r="7" fill="{f}" stroke="{PAP}" stroke-width="2"/><text x="{XX(700)+18:.1f}" y="{yy+2:.1f}" class="n">{t}</text><text x="{XX(700)+18:.1f}" y="{yy+28:.1f}" class="u">{u}</text>'
g += ende(ye, GOLD, 'Unsere Reels', 'im Bereich der Messwege') + ende(yr, BLAU, 'Handyvideo', 'fast gerade: grau')
html = f'''<!doctype html><html lang="de"><meta charset="utf-8"><title>Haarfarbe V-Topper</title><style>
@font-face{{font-family:CG;src:url(file://{HIER}/../node_modules/@fontsource/cormorant-garamond/files/cormorant-garamond-latin-600-normal.woff2)}}
@font-face{{font-family:CG;font-style:italic;src:url(file://{HIER}/../node_modules/@fontsource/cormorant-garamond/files/cormorant-garamond-latin-600-italic.woff2)}}
@font-face{{font-family:G;font-weight:100 900;src:url(file://{HIER}/../node_modules/@fontsource-variable/geist/files/geist-latin-wght-normal.woff2)}}
*{{margin:0;box-sizing:border-box}} body{{width:1520px;padding:80px;background:{PAP};color:{INK};font:400 22px/1.4 G,sans-serif}}
h1{{font:600 88px/1 CG,serif;letter-spacing:-.02em}} h1 i{{color:#8c5e06}} .lead{{margin:22px 0 52px;font-size:28px;line-height:1.45;max-width:1180px;color:{MUT}}} .lead b{{color:{INK};font-weight:600}}
.r{{display:grid;grid-template-columns:repeat(3,1fr);gap:28px}} .b{{height:440px;background-size:cover;background-position:center;border-radius:6px}}
figcaption{{padding-top:16px;display:grid;gap:2px}} figcaption b{{font-size:25px;font-weight:600}} figcaption span{{color:{MUT}}} figcaption i{{font-style:normal;font-size:20px;color:{MUT};font-variant-numeric:tabular-nums;margin-top:6px}}
h2{{font:600 46px/1.1 CG,serif;margin:70px 0 6px}} p.s{{color:{MUT};margin-bottom:34px;max-width:1120px}} svg{{display:block;overflow:visible}}
.t{{font:400 20px G;fill:{MUT}}} .n{{font:560 23px G;fill:{INK}}} .u{{font:400 18px G;fill:{MUT}}} .w{{font:600 24px G;fill:{INK};font-variant-numeric:tabular-nums}} .leg{{display:flex;gap:34px;margin:0 0 22px;color:{MUT};font-size:20px}} .leg span{{display:flex;align-items:center;gap:12px}} .leg i{{width:34px;height:4px;border-radius:2px}}
.f{{margin-top:56px;padding-top:24px;border-top:1px solid {LIN};font-size:19px;color:{MUT};line-height:1.5}}</style>
<h1>So kam die <i>echte Haarfarbe</i> zurück</h1>
<p class="lead">V-Topper, 46 cm, Dunkelblond mit hellen Reflexen. Das Handy hat das Haar im Fensterlicht <b>silbergrau</b> gefilmt. Vier Messwege zeigen, wie golden es wirklich ist. Ein Weißabgleich nur auf dem Haarteil holt diesen Farbton zurück, eine Belichtungskorrektur nimmt ihm die Überbelichtung. Dunkle Strähnen sind wieder warm, helle etwas kühler, so wie am echten Stück gemessen. <b>Jede Strähne liegt dort, wo sie gefilmt wurde.</b> Keine ist erfunden oder nachgezeichnet.</p>
<div class="r">{karten}</div>
<h2>Der Goldton liegt jetzt dort, wo die Messungen ihn sehen</h2><p class="s">Gelbanteil b* im CIELAB-Farbraum. Null ist neutral, links davon wird es bläulich, rechts goldener. Hell beleuchtete Szenen liegen etwas weiter rechts: Bei gleichem Farbton wächst der Gelbanteil mit der Helligkeit.</p>
<svg width="{W2}" height="{H2-40}" viewBox="0 -14 {W2} {H2-40}">{s}</svg>
<h2>Echtes Dunkelblond schluckt Blau und gibt Rot zurück</h2><p class="s">Wie viel Licht das Haar je Wellenlänge zurückwirft, auf gleiche Helligkeit gerechnet.</p>
<div class="leg"><span><i style="background:{GOLD}"></i>{'Unsere Reels, fertig' if DATEI else 'Unsere Reels vor dem Rendern'}</span><span><i style="background:{BLAU}"></i>Handyvideo, unbearbeitet</span><span><i style="background:{BAND};height:16px"></i>Bereich der vier Messwege</span></div>
<svg width="{W3}" height="{H3}" viewBox="0 0 {W3} {H3}">{g}</svg>
<p class="f">Die Kurven sind aus Kamerafarben rekonstruiert (Verfahren von Jakob und Hanika, 2019) und keine Messung mit einem Spektralfotometer. Eine Kamera liefert drei Farbwerte, kein Spektrum. Verbleibende Unsicherheit beim Gelbanteil: rund ±3. Genauer wird es mit einer Graukarte bei Tageslicht. Stand: Dezember 2026.</p></html>'''
open(aus, 'w').write(html); print('roh', R, 'in der fertigen Datei' if DATEI else 'vor dem Rendern', F, 'Szenen', len(P), '' if DATEI else f"| Feld datei fehlt in {sum('datei' not in p for p in P)} Szenen, deshalb Werte vor dem Rendern")
