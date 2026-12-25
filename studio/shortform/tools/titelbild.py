"""Titelbild aus einem Standbild: Inhalt rueckt nach unten, damit die Schrift im 3:4-Ausschnitt des Profils Luft hat.
Aufruf: titelbild.py film.mp4:45 aus.jpg 110      Bild 45 des fertigen Reels, 110 Pixel nach unten geschoben. Statt film.mp4:45 geht auch ein fertiges Standbild (bild.png)"""
import sys, os, cv2, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from bildlesen import lies
film, _, nr = sys.argv[1].rpartition(':'); i = lies(film, [int(nr)])[int(nr)] if film and nr.isdigit() else cv2.imread(sys.argv[1]); d = int(sys.argv[3]); h, w = i.shape[:2]; assert (w, h) == (1080, 1920), i.shape
o = np.zeros_like(i); o[d:] = i[:h - d]; oben = i[:d][::-1].astype(np.float32); o[:d] = oben
b = cv2.GaussianBlur(o[:d * 2 + 60].astype(np.float32), (0, 0), 34); t = np.clip((d + 6 - np.arange(b.shape[0])) / 40, 0, 1)[:, None, None]
o[:b.shape[0]] = np.clip(b * t + o[:b.shape[0]].astype(np.float32) * (1 - t) + np.random.default_rng(7).normal(0, .6, b.shape) * t, 0, 255).astype(np.uint8)
if not cv2.imwrite(sys.argv[2], o, [1, 95]): sys.exit(f'{sys.argv[2]} liess sich nicht schreiben. Fehlt der Ordner?')
print(sys.argv[2], o.shape)
