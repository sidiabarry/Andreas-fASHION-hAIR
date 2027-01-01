"""Leere Wand aus einem Film mit fester Kamera: je Bildpunkt der Median aller Momente ohne Person davor (RobustVideoMatting, lokal).
Aufruf: leerwand.py film.mp4   schreibt film.mp4.wand4.png; Alpha 0 = dort sitzt sie immer, da ist nie Wand. Netz: RVM (Pfad zu rvm.onnx)"""
import sys, os, cv2, numpy as np, onnxruntime as ort
film = sys.argv[1]; so = ort.SessionOptions(); so.intra_op_num_threads = 2; s = ort.InferenceSession(os.environ['RVM'], so, providers=['CPUExecutionProvider'])
c = cv2.VideoCapture(film); N = int(c.get(7)); B, F = [], []; nimm = set(np.linspace(3, N - 4, 90).astype(int).tolist())
for i in range(N):
    c.grab()
    if i not in nimm: continue
    f = c.retrieve()[1]; x = cv2.cvtColor(f, cv2.COLOR_BGR2RGB).astype(np.float32).transpose(2, 0, 1)[None] / 255; z = [np.zeros([1, 1, 1, 1], np.float32)] * 4
    a = s.run(None, {'src': x, 'r1i': z[0], 'r2i': z[1], 'r3i': z[2], 'r4i': z[3], 'downsample_ratio': np.array([.5], np.float32)})[1][0, 0]
    B.append(f); F.append(cv2.dilate(a, np.ones((21, 21))) < .15)
B, F = np.stack(B), np.stack(F); h, w = F.shape[1:]; A = np.zeros((h, w, 4), np.uint8); z = F.sum(0)
for y in range(0, h, 32):
    b = B[:, y:y + 32].astype(np.float32); b[~F[:, y:y + 32]] = np.nan
    with np.errstate(all='ignore'):
        import warnings; warnings.simplefilter('ignore'); A[y:y + 32, :, :3] = np.nan_to_num(np.nanmedian(b, 0))
A[..., 3] = cv2.morphologyEx(((z >= 9) * 255).astype(np.uint8), cv2.MORPH_OPEN, np.ones((9, 9))); cv2.imwrite(film + '.wand4.png', A); print(film, 'Wand frei gesehen', round((A[..., 3] > 0).mean(), 2))
