"""Nahfilm des echten Stuecks auf die gemessene Haarfarbe bringen (gleiche Zielkurve wie die Reels).
Aufruf: nahfilm.py roh.mp4 ausgabe.mp4 [bild1,bild2,... vorschau.jpg]
Heller Hintergrund bleibt, das blaue Fensterlicht auf dem Haar verschwindet, die Straehnen behalten ihren gefilmten Unterschied."""
import sys, os, subprocess, cv2, numpy as np
from multiprocessing import Pool
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from look import smooth, straehnen, _lut, _ZL, _ZA, _ZB
cv2.setNumThreads(1)
_V = np.array([0, 25, 38, 51.7, 62, 72, 82, 100], np.float32); _N = np.array([0, 17, 32, 48.5, 61, 72, 82, 100], np.float32)      # Mitte 51,7 -> 48,5, etwas mehr Tiefe

def bild(f):
    f = f.astype(np.float32); lab = cv2.cvtColor(f / 255, cv2.COLOR_BGR2LAB); gl = cv2.cvtColor(cv2.GaussianBlur(f, (0, 0), 5) / 255, cv2.COLOR_BGR2LAB)
    hell = (cv2.GaussianBlur(lab[..., 0], (0, 0), 9) > 80) & (gl[..., 2] < 24)
    hell = cv2.morphologyEx(hell.astype(np.uint8), cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (31, 31)))
    w = (1 - smooth(cv2.GaussianBlur(cv2.dilate(hell, np.ones((5, 5), np.uint8)).astype(np.float32), (0, 0), 4), .2, .8)) * .97
    L = _lut(lab[..., 0], _V, _N); gold = np.clip(gl[..., 2] - 17, 0, 22)
    ziel = np.dstack([L, _lut(L, _ZL, _ZA) + .10 * gold, _lut(L, _ZL, _ZB) + .22 * gold]).astype(np.float32)
    z = np.clip(cv2.cvtColor(ziel, cv2.COLOR_LAB2BGR), 0, 1) * 255; e = w[..., None]
    return straehnen(f * (1 - e) + z * e, w, lab[..., 1:], kraft=1.15, farbe=2.2)

if __name__ == '__main__':
    c = cv2.VideoCapture(sys.argv[1]); n, fps = int(c.get(7)), c.get(5); W, H = int(c.get(3)), int(c.get(4))
    if len(sys.argv) > 3:
        R = []
        for k in [int(v) for v in sys.argv[3].split(',')]:
            c.set(1, k); f = c.read()[1]; R.append(np.vstack([f, bild(f).astype(np.uint8)]))
        cv2.imwrite(sys.argv[2], np.hstack(R)); sys.exit()
    F = [c.read()[1] for _ in range(n)]
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', str(fps), '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '13', '-g', '12', '-bf', '0', '-pix_fmt', 'yuv420p',
        '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-vf', 'scale=out_color_matrix=bt709:out_range=tv', sys.argv[2]], stdin=subprocess.PIPE)
    with Pool(int(os.environ.get('KERNE', 2))) as pool:
        for o in pool.imap(bild, F, 4): p.stdin.write(o.astype(np.uint8).tobytes())
    p.stdin.close(); p.wait(); print('fertig', n)
