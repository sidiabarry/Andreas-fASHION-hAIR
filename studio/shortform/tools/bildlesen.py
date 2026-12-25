"""Liest einzelne Filmbilder farbgenau (BGR, 8 Bit).
cv2.VideoCapture und ffmpeg ohne die beiden Schalter unten runden jedes Bild rund eine Stufe zu dunkel: Haar misst dann L* 0,5 zu tief und a* 0,3 zu hoch.
Wer Farbe misst oder ein Standbild herausgibt, liest deshalb hier. Die Bauwerkzeuge lesen weiter auf dem schnellen Weg, dort gleicht die Eichung (farbprobe.py) den Versatz aus."""
import json, subprocess, sys
import numpy as np
GENAU = 'scale=in_color_matrix=bt709:in_range=tv:out_range=pc:flags=accurate_rnd+full_chroma_int,format=rgb24'
def lies(datei, nummern):
    """Die Bilder mit diesen Nummern (gezaehlt ab 0) als {Nummer: Bild}, aufrecht, auch wenn das Handy sie gedreht gespeichert hat.
    Ist die Datei zu kurz, beschaedigt oder anders kodiert als BT.709 (HDR-Aufnahme), bricht es ab, statt falsch weiterzurechnen.
    Eine HDR-Aufnahme faellt auch auf, wenn nur ihre Matrix umetikettiert wurde: Die Helligkeitskurve steht extra in der Datei. Steht dort zu Unrecht bt709, merkt es niemand."""
    N = sorted(set(nummern)); s = json.loads(subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=color_space,color_range,color_transfer', '-of', 'json', datei], capture_output=True, text=True, check=True).stdout)['streams'][0]
    ist = [s.get('color_' + x, 'ohne Angabe') for x in ('space', 'range', 'transfer')]
    if ist[:2] != ['bt709', 'tv'] or ist[2] in ('arib-std-b67', 'smpte2084'): sys.exit(f"{datei}: Farbe steht als {'/'.join(ist)} in der Datei, erwartet ist bt709/tv/bt709. Erst umrechnen (HDR-Aufnahme? Befehl steht im README). Nichts gespeichert.")
    p = subprocess.run(['ffmpeg', '-v', 'error', '-xerror', '-i', datei, '-an', '-vf', "select='" + '+'.join(f'eq(n\\,{k})' for k in N) + "'," + GENAU, '-frames:v', str(len(N)), '-fps_mode', 'passthrough', '-c:v', 'ppm', '-f', 'image2pipe', '-'], stdout=subprocess.PIPE); p, kaputt = p.stdout, p.returncode
    if kaputt: sys.exit(f'{datei} laesst sich nicht fehlerfrei lesen, siehe Meldung oben. Nichts gespeichert.')
    F, o = {}, 0
    for k in N:
        if o >= len(p): sys.exit(f'{datei} endet vor Bild {k}. Nichts gespeichert.')
        w, h = map(int, p[o:o + 40].split(maxsplit=3)[1:3]); o += len(b'P6\n%d %d\n255\n' % (w, h))      # die Groesse steht im Kopf jedes Bilds
        F[k] = np.frombuffer(p, np.uint8, w * h * 3, o).reshape(h, w, 3)[..., ::-1].copy(); o += w * h * 3
    return F
