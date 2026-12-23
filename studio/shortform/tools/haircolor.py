"""Farbsimulation am echten Haar: Helligkeit und Struktur jeder Straehne bleiben, nur der Farbton wird ersetzt.
Nur als kurzer, gekennzeichneter Effekt gedacht. Danach geht es immer zurueck zur Originalfarbe."""
import cv2, numpy as np
from look import smooth

# Farbrampen von tief nach hell (RGB)
TON = {
    'original': None,
    'schoko':  [(14, 8, 5), (58, 33, 20), (112, 70, 44), (190, 143, 101)],
    'kupfer':  [(28, 10, 4), (112, 44, 18), (186, 92, 44), (244, 176, 118)],
    'schwarz': [(4, 4, 5), (18, 16, 18), (46, 43, 46), (132, 130, 136)],
    'blau':    [(3, 6, 22), (14, 32, 104), (38, 84, 190), (150, 196, 246)],
}

def guided(I, p, r, eps):
    b = lambda x: cv2.boxFilter(x, -1, (r, r)); mI, mp = b(I), b(p); a = (b(I * p) - mI * mp) / (b(I * I) - mI * mI + eps); c = mp - a * mI
    return b(a) * I + b(c)

class HairColor:
    """keys: [[frame, farbe], ...]; jede neue Farbe fliesst in `dauer` Frames vom Ansatz in die Spitzen."""
    def __init__(self, cfg):
        self.keys = cfg['keys']; self.d = cfg.get('dauer', 9); self.lo = self.hi = None

    def ton(self, name, f, L):
        if TON[name] is None: return f
        t = np.clip((L - self.lo) / (self.hi - self.lo + 1e-3), 0, 1); t = t ** 1.12
        xs = [0, .34, .68, 1]; ramp = np.array(TON[name], np.float32)[:, ::-1]
        return np.stack([np.interp(t, xs, ramp[:, k]) for k in range(3)], -1).astype(np.float32)

    def __call__(self, f, h, i):
        L = (f @ np.array([.114, .587, .299], np.float32)); core = h > .7
        if core.sum() > 500:
            lo, hi = np.percentile(L[core], [1.5, 99]); k = .12
            self.lo, self.hi = (lo, hi) if self.lo is None else (self.lo * (1 - k) + lo * k, self.hi * (1 - k) + hi * k)
        cur = [k for k in self.keys if k[0] <= i][-1]; j = self.keys.index(cur); prev = self.keys[j - 1][1] if j else cur[1]
        if cur[1] == 'original' and prev == 'original': return f
        a = guided(L / 255, np.clip(h, 0, 1).astype(np.float32), 13, 6e-4); a = smooth(a, .16, .86) * cv2.dilate((h > .12).astype(np.float32), np.ones((9, 9)))
        warm = f[..., 2] - f[..., 1]; skin = smooth(warm, 24, 38) * (1 - smooth(h, .8, .97)); a = np.clip(a * (1 - skin), 0, 1)[..., None]
        new = self.ton(cur[1], f, L)
        p = (i - cur[0]) / self.d
        if j and p < 1:
            ys = np.where(core.any(1))[0]; y0, y1 = (ys[0], ys[-1]) if len(ys) else (0, 1); H = f.shape[0]
            edge = y0 - 90 + (y1 - y0 + 240) * (p * p * (3 - 2 * p))
            m = 1 - smooth(np.arange(H, dtype=np.float32), edge - 70, edge + 70); new = self.ton(prev, f, L) * (1 - m[:, None, None]) + new * m[:, None, None]
        return f * (1 - a) + new * a
