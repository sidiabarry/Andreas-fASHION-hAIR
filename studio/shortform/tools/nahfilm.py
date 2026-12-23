"""Nahfilm des echten Stuecks fuer die Lupe: Ausschnitt, Weissabgleich wie in den Reels, Zeitlupe.
Aufruf: nahfilm.py ordner_hoch von bis ausgabe.mp4 [vorschau.jpg]
        ordner_hoch = die hochgerechneten Bilder oNNNNN.png (BILDER=von-bis tools/hochrechnen.py film.mp4 ordner), von/bis = Bildnummern

Das gefilmte Haar bleibt das gefilmte Haar. Es gibt nur den Weissabgleich aus tools/natur.py: ein fester Gewinn je Farbkanal
im linearen Licht, fuer den ganzen Film derselbe. Gemessen wird er einmal am mittleren Haarton dieses Films; Ziel ist der
Farbton des echten Stuecks (natur.ZIEL) bei unveraenderter Helligkeit. Keine Zielkurve, keine nachgezeichneten Straehnen.
Der helle Hintergrund bekommt nur den allgemeinen Abgleich. Die Zeitlupe rechnet ffmpeg (Zwischenbilder aus der Bewegung)."""
import sys, os, subprocess, cv2, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from look import smooth, _L
from natur import lin, srgb, gewinn, abgleich, ZIEL
cv2.setNumThreads(1)
FELD = [int(v) for v in os.environ.get('FELD', '66,366,1024,1240').split(',')]      # x, y, Breite, Hoehe im hochgerechneten Bild
LUPE = float(os.environ.get('LUPE', 1.9)); BREITE = int(os.environ.get('BREITE', 1120)); GLANZ, TIEFE, RUHE = .55, .25, 10

def haar(f):
    """Gewicht des Haars: alles ausser dem hellen, farblosen Hintergrund."""
    lab = cv2.cvtColor(f / 255, cv2.COLOR_BGR2LAB); gl = cv2.cvtColor(cv2.GaussianBlur(f, (0, 0), 5) / 255, cv2.COLOR_BGR2LAB)
    hell = (cv2.GaussianBlur(lab[..., 0], (0, 0), 9) > 80) & (gl[..., 2] < 24)
    hell = cv2.morphologyEx(hell.astype(np.uint8), cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (31, 31)))
    return (1 - smooth(cv2.GaussianBlur(cv2.dilate(hell, np.ones((5, 5), np.uint8)).astype(np.float32), (0, 0), 4), .2, .8)), lab

def bild(f, g):
    f = f.astype(np.float32); w, _ = haar(f)
    k = np.clip(f / 255, 0, 1); k = (k + .030 * np.sin(2 * np.pi * (k - .5))) * 255      # Haar: dieselbe weiche Kontrastkurve wie ueberall
    lab = cv2.cvtColor(k / 255, cv2.COLOR_BGR2LAB); n = cv2.GaussianBlur(w, (0, 0), RUHE) + 1e-3
    for i in (1, 2): lab[..., i] += w * (cv2.GaussianBlur(lab[..., i] * w, (0, 0), RUHE) / n - lab[..., i])   # Farbrauschen der Kompression mitteln, Helligkeit bleibt
    h = lin(np.clip(cv2.cvtColor(lab, cv2.COLOR_LAB2BGR), 0, 1) * 255); Y = h @ _L
    voll = 1 - GLANZ * smooth(Y, .62, .97); mitte = smooth(Y, .05, .22) * (1 - smooth(Y, .5, .9))
    h = h * (1 + (g - 1) * voll[..., None]) * (1 - TIEFE * mitte)[..., None]
    return np.clip(abgleich(f) * (1 - w[..., None]) + srgb(h) * w[..., None], 0, 255).astype(np.uint8)

if __name__ == '__main__':
    src, von, bis, ziel = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]; x, y, bw, bh = FELD
    lies = lambda n: cv2.imread(f'{src}/o{n:05d}.png')[y:y + bh, x:x + bw]
    P = []                                                                # mittlerer Haarton des Films: einmal messen, dann fester Gewinn
    for n in range(von, bis + 1, max(1, (bis - von) // 12)):
        f = lies(n).astype(np.float32); w, lab = haar(f); m = (w > .9) & (lab[..., 0] > 35) & (lab[..., 0] < 88); P.append(lab[m][::17])
    roh = np.median(np.vstack(P), 0); g = gewinn(roh=tuple(roh), ziel=(roh[0], ZIEL[1], ZIEL[2]))
    print('Haar im Film: L* %.1f a* %.1f b* %.1f | Gewinn B %.3f G %.3f R %.3f' % (*roh, *g), flush=True)
    if len(sys.argv) > 5:
        R = [np.vstack([lies(n), bild(lies(n), g)]) for n in (von, (von + bis) // 2, bis)]; cv2.imwrite(sys.argv[5], np.hstack(R), [1, 92])
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{bw}x{bh}', '-r', '30', '-i', '-',
        '-vf', f'minterpolate=fps={30 * LUPE:g}:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1,setpts=N/30/TB,fps=30,scale={BREITE}:-2:flags=lanczos:out_color_matrix=bt709:out_range=tv',
        '-c:v', 'libx264', '-preset', 'slow', '-crf', '10', '-g', '12', '-bf', '0', '-pix_fmt', 'yuv420p', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', ziel], stdin=subprocess.PIPE)
    for n in range(von, bis + 1): p.stdin.write(bild(lies(n), g).tobytes())
    p.stdin.close(); p.wait(); print('fertig', ziel, bis - von + 1, 'Bilder')
