"""Bessert die Freistellung mit dem leeren Hintergrundbild nach.
Weg: Reste der Zimmertuer (warm, hell, zusammenhaengend, gleich dem leeren Hintergrund). Im Zweifel bleibt das Pixel stehen, damit nie ein Loch ins Haar kommt.
Moebel: weisses Fell links unten und Sideboard rechts unten. Dort faellt alles Helle ausserhalb der Haarmaske weg (nur mit Haarmaske).
Dazu: Haar, das die Freistellung uebersehen hat (kuehl und hell, anders als der leere Hintergrund, mit der Person verbunden). Nur auf Wunsch (mehr=True), weil die Raender hart sind."""
import cv2, numpy as np
from look import smooth

class Frei:
    def __init__(self, platte, gross=23, fein=13, mehr=False):
        self.mehr = mehr
        P = cv2.imread(platte, -1).astype(np.float32); self.v = P[..., 3] > 0; self.p = P[..., :3]; self.k, self.kf = (cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (g, g)) for g in (gross, fein))
        H, W = self.v.shape; self.zone = np.zeros((H, W), np.uint8)
        cv2.fillPoly(self.zone, [np.array([[0, 735], [150, 735], [215, 800], [215, H], [0, H]]), np.array([[372, 800], [430, 640], [W, 640], [W, H], [372, H]])], 1); self.zone = self.zone > 0
        # Tuer hinter dem Kopf war nie frei zu sehen: senkrechte Leisten nach unten fortsetzen, Lichtabfall aus der Nachbarspalte
        y0, y1, x0, x1 = 376, 592, 208, 314; oben = self.p[y0 - 8:y0, x0:x1].mean(0); nb = self.p[y0:y1, x0 - 14:x0 - 2].mean(1) / (self.p[y0 - 8:y0, x0 - 14:x0 - 2].mean((0, 1)) + 1)
        f_ = oben[None] * nb[:, None]; u = ~self.v[y0:y1, x0:x1]; self.p[y0:y1, x0:x1][u] = f_[u]; self.v[y0:y1, x0:x1] |= u
        self.dunkel = (self.p.max(-1) < 70) & self.v
        self.warm = (self.p[..., 2] - self.p[..., 0] > 30) & (self.p.max(-1) > 130) & self.v

    def __call__(self, f, m, haar=None, person=None):
        f = f.astype(np.float32); bg = self.v & (cv2.dilate(m, np.ones((9, 9), np.uint8)) < 8)
        g = np.array([np.median(f[..., k][bg] / (self.p[..., k][bg] + 1)) for k in range(3)], np.float32) if bg.sum() > 3000 else np.ones(3, np.float32)
        d = np.abs(cv2.GaussianBlur(f, (0, 0), 1.6) - cv2.GaussianBlur(self.p * g, (0, 0), 1.6)).max(-1)
        weg = ((cv2.GaussianBlur(d, (0, 0), 2.5) < 11) & self.warm & (f[..., 2] - f[..., 0] > 22)).astype(np.uint8)
        if haar is None: weg = cv2.morphologyEx(weg, cv2.MORPH_OPEN, self.k)
        else:                                             # Haarmaske bekannt: feiner arbeiten, Haar ist geschuetzt
            weg = cv2.morphologyEx(weg * (cv2.dilate(haar, np.ones((7, 7), np.uint8)) < 90).astype(np.uint8), cv2.MORPH_OPEN, self.kf)
        weg = cv2.GaussianBlur(cv2.dilate(weg, np.ones((5, 5), np.uint8)).astype(np.float32), (0, 0), 2)
        out = m.astype(np.float32) * (1 - smooth(weg, .25, .75))
        if person is not None:                             # Person und Haarteil sind beide verfolgt: Zimmerreste weg, Loecher in Kleidung und Haut zu
            el = lambda g: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (g, g)); weich = lambda q, s: cv2.GaussianBlur(q.astype(np.float32), (0, 0), s)
            c = cv2.GaussianBlur(f, (0, 0), 2.2); lum = c @ np.array([.114, .587, .299], np.float32); red = c[..., 2] - c[..., 1]
            beide = np.maximum(haar, person); dunkel = (person > 128) & (lum < 52); ys = np.where(dunkel.sum(1) > 10)[0]
            kopf = dunkel.copy(); kopf[(ys[0] if len(ys) else 0) + 170:] = False; kopf = cv2.dilate(kopf.astype(np.uint8), el(61)) > 0        # Andreas feine Haarspitzen bleiben
            fern = np.maximum(cv2.dilate(haar, el(15)), cv2.dilate(person, el(23))) < 80
            dd = cv2.GaussianBlur(d, (0, 0), 2.5)                         # Abstand zum leeren Zimmer
            fremd = cv2.morphologyEx((fern & (red < 19) & (((lum > 44) & (m < 225)) | ((lum > 88) & self.zone & self.v & (dd < 32)))).astype(np.uint8), cv2.MORPH_OPEN, el(5))      # weder schwarze Kleidung noch Haut; Aermel im Fensterlicht sind grau, aber sicher erkannt
            q = cv2.GaussianBlur(f, (0, 0), 1.6) / (cv2.GaussianBlur(self.p * g, (0, 0), 1.6) + 1); qm = q.mean(-1)                                   # Fell und Sideboard im Schatten: dunkler, aber gleicher Farbton
            schatten = cv2.morphologyEx((fern & self.zone & self.v & (q.max(-1) - q.min(-1) < .14) & (qm > .5) & (qm < 1.15) & (lum > 66)).astype(np.uint8), cv2.MORPH_OPEN, el(9))
            schatten = cv2.morphologyEx(schatten, cv2.MORPH_CLOSE, el(17)) * (fern & (lum > 66) & (red < 19)).astype(np.uint8)
            fremd = np.maximum(fremd, schatten)
            tuer = cv2.morphologyEx((fern & self.v & (((dd < 34) & (lum > 95)) | ((dd < 17) & (lum > 46)))).astype(np.uint8), cv2.MORPH_OPEN, el(5))      # wie das leere Zimmer: helle Tuer grosszuegig, dunkles Laub streng
            wand = (np.maximum(cv2.dilate(haar, el(9)), cv2.dilate(person, el(9))) < 80) & self.v & (dd < 24) & (lum > 95) & (red < 24)            # Tuer in der Armbeuge: heller Keil neben dem Aermel
            tuer = np.maximum(tuer, cv2.morphologyEx(wand.astype(np.uint8), cv2.MORPH_OPEN, el(5)))
            steck = cv2.dilate(cv2.morphologyEx((fern & self.v & self.zone & self.dunkel & (dd < 20)).astype(np.uint8), cv2.MORPH_OPEN, el(3)), el(9)) * (beide < 90)      # Steckdose und Kabel am Sideboard
            lose = (cv2.dilate(beide, el(9)) < 100) & (m < 215) & ~kopf & (lum > 38)                               # halbdurchsichtige Schlieren neben Haenden und Aermeln
            out *= 1 - np.maximum(np.maximum(smooth(weich(np.maximum(fremd, steck), 1.6), .2, .7), smooth(weich(tuer, 1.6), .2, .7)), smooth(weich(lose, 2.0), .3, .8))
            # Zimmer im Schatten der Person, dicht an der Kontur: gleicher Farbton wie der leere Raum, nur dunkler, und in keiner der beiden Masken
            rest = (haar < 70) & (person < 112) & ~kopf & self.v & (q.max(-1) - q.min(-1) < .23) & (qm > .6) & (qm < 1.12) & (lum > 68)
            out *= 1 - smooth(weich(cv2.morphologyEx(rest.astype(np.uint8), cv2.MORPH_OPEN, el(5)), 1.3), .25, .75)
            # Schwarze Kleidung vor hellem Raum ist eindeutig: fehlende Stuecke der Schuerze ergaenzen
            hell = np.where(self.v, (self.p * g) @ np.array([.114, .587, .299], np.float32), 200); stoff = ((lum < 50) & (hell > 96)).astype(np.uint8)
            stoff = cv2.morphologyEx(cv2.morphologyEx(stoff, cv2.MORPH_OPEN, el(7)), cv2.MORPH_CLOSE, el(31)) * (hell > 96) * (cv2.dilate(rest.astype(np.uint8), el(5)) == 0); n, lab, st, _ = cv2.connectedComponentsWithStats(stoff.astype(np.uint8), connectivity=8)
            fest = (np.maximum(out, person) > 200); stoff = np.isin(lab, [i for i in range(1, n) if st[i, 4] > 500 and fest[lab == i].mean() > .15])
            block = (stoff | fest | (haar > 128)).astype(np.uint8); raum = self.v & (((q.max(-1) - q.min(-1) < .23) & (qm > .55) & (qm < 1.2)) | (dd < 45))
            luecke = (cv2.morphologyEx(block, cv2.MORPH_CLOSE, el(35)) > 0) & (block == 0) & ~raum & (cv2.dilate(stoff.astype(np.uint8), el(41)) > 0)      # Logo und Falten in der Schuerze
            out = np.maximum(out, 255 * smooth(weich(stoff | (cv2.morphologyEx(luecke.astype(np.uint8), cv2.MORPH_OPEN, el(3)) > 0), 1.4), .35, .75))
            n, lab, st, _ = cv2.connectedComponentsWithStats((np.maximum(out, beide) > 90).astype(np.uint8), connectivity=8)
            klein = np.array([i > 0 and st[i, 4] < 2600 for i in range(n)])[lab] & (beide < 90) & ~kopf            # abgetrennte Inseln gehoeren zum Zimmer
            out *= 1 - smooth(weich(cv2.dilate(klein.astype(np.uint8), el(7)), 1.5), .2, .7) * (beide < 90)
            out = np.maximum(out, 255 * smooth(cv2.GaussianBlur(cv2.erode(person, el(5)), (0, 0), 1.2).astype(np.float32) / 255, .5, .85))
        if haar is not None: out *= 1 - self.moebel(f, m, d, haar) * (1 if person is None else 1 - smooth(cv2.GaussianBlur(cv2.erode(person, np.ones((3, 3), np.uint8)), (0, 0), 1.2).astype(np.float32) / 255, .4, .8))      # ohne Haarmaske waere helles Haar nicht sicher von Fell und Sideboard zu trennen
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
        frei = cv2.GaussianBlur((cv2.dilate(haar, np.ones((5, 5), np.uint8)) > 90).astype(np.float32), (0, 0), 1.2) < .3
        weg = ((gleich & (lum > 72)) | ((lum > 84) & (red < 15) & (m < 236)) | ((lum > 84) & (red < 15) & self.v & (cv2.GaussianBlur(d, (0, 0), 2.2) < 30))) & frei      # wo die Freistellung sicher ist (Hand, Schuerzenlogo), muss es wirklich wie das leere Zimmer aussehen
        weg = (weg & self.zone).astype(np.uint8)
        weg = cv2.morphologyEx(weg, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9)))
        zu = cv2.morphologyEx(np.pad(weg, 30, mode='edge'), cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (25, 25)))[30:-30, 30:-30] & self.zone      # Steckdose und Kanten mitnehmen
        zu &= (cv2.dilate(haar, np.ones((3, 3), np.uint8)) < 90).astype(np.uint8)
        n, lab, st, _ = cv2.connectedComponentsWithStats(zu, connectivity=8); H, W = zu.shape
        ok = np.array([i > 0 and st[i, 4] > 350 and (st[i, 0] <= 2 or st[i, 1] + st[i, 3] >= H - 2 or st[i, 0] + st[i, 2] >= W - 2) for i in range(n)])      # nur, was am Bildrand haengt
        return smooth(cv2.GaussianBlur(cv2.dilate(ok[lab].astype(np.uint8), np.ones((3, 3), np.uint8)).astype(np.float32), (0, 0), 1.4), .2, .8)
