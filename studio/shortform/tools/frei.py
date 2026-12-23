"""Bessert die Freistellung mit dem leeren Hintergrundbild nach.
Weg: Reste der Zimmertuer (warm, hell, zusammenhaengend, gleich dem leeren Hintergrund). Im Zweifel bleibt das Pixel stehen, damit nie ein Loch ins Haar kommt.
Moebel: weisses Fell links unten und Sideboard rechts unten. Dort zaehlt Gleichheit mit dem leeren Raum oder, wenn eine Haarmaske vorliegt, alles Helle ausserhalb des Haars.
Dazu: Haar, das die Freistellung uebersehen hat (kuehl und hell, anders als der leere Hintergrund, mit der Person verbunden). Nur auf Wunsch (mehr=True), weil die Raender hart sind."""
import cv2, numpy as np
from look import smooth

class Frei:
    def __init__(self, platte, gross=23, fein=13, mehr=False):
        self.mehr = mehr
        P = cv2.imread(platte, -1).astype(np.float32); self.v = P[..., 3] > 0; self.p = P[..., :3]; self.k, self.kf = (cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (g, g)) for g in (gross, fein))
        H, W = self.v.shape; self.zone = np.zeros((H, W), np.uint8)
        cv2.fillPoly(self.zone, [np.array([[0, 735], [150, 735], [215, 800], [215, H], [0, H]]), np.array([[372, 800], [430, 640], [W, 640], [W, H], [372, H]])], 1); self.zone = self.zone > 0
        self.warm = (self.p[..., 2] - self.p[..., 0] > 30) & (self.p.max(-1) > 130) & self.v

    def __call__(self, f, m, haar=None):
        f = f.astype(np.float32); bg = self.v & (cv2.dilate(m, np.ones((9, 9), np.uint8)) < 8)
        g = np.array([np.median(f[..., k][bg] / (self.p[..., k][bg] + 1)) for k in range(3)], np.float32) if bg.sum() > 3000 else np.ones(3, np.float32)
        d = np.abs(cv2.GaussianBlur(f, (0, 0), 1.6) - cv2.GaussianBlur(self.p * g, (0, 0), 1.6)).max(-1)
        weg = ((cv2.GaussianBlur(d, (0, 0), 2.5) < 11) & self.warm & (f[..., 2] - f[..., 0] > 22)).astype(np.uint8)
        if haar is None: weg = cv2.morphologyEx(weg, cv2.MORPH_OPEN, self.k)
        else:                                             # Haarmaske bekannt: feiner arbeiten, Haar ist geschuetzt
            weg = cv2.morphologyEx(weg * (cv2.dilate(haar, np.ones((7, 7), np.uint8)) < 90).astype(np.uint8), cv2.MORPH_OPEN, self.kf)
        weg = cv2.GaussianBlur(cv2.dilate(weg, np.ones((5, 5), np.uint8)).astype(np.float32), (0, 0), 2)
        out = m.astype(np.float32) * (1 - smooth(weg, .25, .75)) * (1 - self.moebel(f, m, d, haar))
        if not self.mehr: return out
        c = cv2.GaussianBlur(f, (0, 0), 2.6); warm, red, lum = c[..., 2] - c[..., 0], c[..., 2] - c[..., 1], c @ np.array([.114, .587, .299], np.float32)
        art = (red < 15) & (warm < 40) & (lum > 92)
        spur = cv2.GaussianBlur(m.astype(np.float32), (0, 0), 7) > 16        # die Freistellung muss dort wenigstens etwas geahnt haben
        neu = (art & spur & (np.where(self.v, cv2.GaussianBlur(d, (0, 0), 1.5), 99) > 19)).astype(np.uint8)
        neu = cv2.morphologyEx(neu, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7)))
        n, lab, st, _ = cv2.connectedComponentsWithStats(neu, connectivity=8); fest = m > 205
        ok = np.zeros(n, bool); H, W = m.shape
        for i in range(1, n):
            x, y, w, h, ar = st[i]
            if ar < 260: continue
            x0, y0, x1, y1 = max(0, x - 9), max(0, y - 9), min(W, x + w + 9), min(H, y + h + 9); q = (lab[y0:y1, x0:x1] == i).astype(np.uint8)
            ring = (cv2.dilate(q, np.ones((13, 13), np.uint8)) > 0) & (q == 0); fz = fest[y0:y1, x0:x1]
            ok[i] = max(fz[ring].mean() if ring.any() else 0, fz[q > 0].mean()) > .2      # haengt an Person oder Haar
        neu = cv2.GaussianBlur(cv2.morphologyEx(ok[lab].astype(np.uint8), cv2.MORPH_CLOSE, np.ones((7, 7), np.uint8)).astype(np.float32), (0, 0), 1.5)
        return np.maximum(out, 255 * smooth(neu, .3, .8))

    def moebel(self, f, m, d, haar):
        c = cv2.GaussianBlur(f, (0, 0), 2.2); lum = c @ np.array([.114, .587, .299], np.float32); red = c[..., 2] - c[..., 1]
        gleich = self.v & (cv2.GaussianBlur(d, (0, 0), 2.2) < 15)
        weg = gleich & (lum > 72)
        if haar is not None:
            frei = cv2.GaussianBlur((cv2.dilate(haar, np.ones((5, 5), np.uint8)) > 90).astype(np.float32), (0, 0), 1.2) < .3
            weg = (weg | ((lum > 84) & (red < 15))) & frei
        weg = (weg & self.zone).astype(np.uint8)
        weg = cv2.morphologyEx(weg, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9)))
        zu = cv2.morphologyEx(np.pad(weg, 30, mode='edge'), cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (25, 25)))[30:-30, 30:-30] & self.zone      # Steckdose und Kanten mitnehmen
        if haar is not None: zu &= (cv2.dilate(haar, np.ones((3, 3), np.uint8)) < 90).astype(np.uint8)
        n, lab, st, _ = cv2.connectedComponentsWithStats(zu, connectivity=8); H, W = zu.shape
        ok = np.array([i > 0 and st[i, 4] > 350 and (st[i, 0] <= 2 or st[i, 1] + st[i, 3] >= H - 2 or st[i, 0] + st[i, 2] >= W - 2) for i in range(n)])      # nur, was am Bildrand haengt
        return smooth(cv2.GaussianBlur(cv2.dilate(ok[lab].astype(np.uint8), np.ones((3, 3), np.uint8)).astype(np.float32), (0, 0), 1.4), .2, .8)
