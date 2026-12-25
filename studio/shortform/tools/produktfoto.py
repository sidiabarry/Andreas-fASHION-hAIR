"""Atelierfoto (helles Tuch) freistellen, damit das Haarteil ohne Kasten auf der Endkarte liegt.
Aufruf: produktfoto.py foto.jpg ausgabe.webp breite [x,y,x,y,… …]          (braucht: pip install pymatting)
Die Vielecke am Ende (Pixel im Foto) markieren blanke Stellen am Rand, die so hell und glatt sind wie das Tuch, zum Beispiel eine Clip-Platte.
Mit "tuch:" davor gilt das Gegenteil: Dort liegt sicher Tuch, zum Beispiel unter dem cremefarbenen Schein, wenn er zu schmal ist, um von selbst aufzufallen.

1. Wo ist sicher Haar, wo sicher Tuch? Haar ist dunkler oder farbiger als das Tuch und hat feine Struktur. Der cremefarbene Schein, den die Handykamera um das
   Haar legt, ist farbig, aber glatt: Er zaehlt zum Tuch.
2. Dazwischen liegt ein schmaler Saum. Dort rechnet Closed-Form-Matting (Levin u. a. 2008) fuer jeden Pixel aus, wie viel davon Haar ist, bis hinunter zum
   einzelnen Haerchen. Die Haarfarbe im Saum wird vom durchscheinenden Tuch befreit, sonst bliebe ein heller Rand.
3. Der Schatten ist gerechnet (weich, aus der Form des Haarteils). Der echte Schatten im Foto liegt auf faltigem Tuch und gaebe graue Wolken.
Am Haar selbst aendert sich nur die Farbe, und zwar auf den gemessenen Wert (docs/HAARFARBE-422.md)."""
import sys, cv2, numpy as np
from scipy import ndimage as nd
from pymatting import estimate_alpha_cf, estimate_foreground_ml

def saum(im, fest=(), tuch=()):
    """1 = sicher Haarteil, 0 = sicher Tuch, .5 = zu rechnen. im = BGR 0..1 in voller Groesse. fest = Vielecke, die sicher zum Teil gehoeren, tuch = Vielecke, die sicher Tuch sind."""
    lab = cv2.cvtColor(im.astype(np.float32), cv2.COLOR_BGR2LAB); L = lab[..., 0]; Ls = nd.gaussian_filter(L, 1.2); C = nd.gaussian_filter(np.hypot(lab[..., 1], lab[..., 2]), 1.2)
    haar = nd.binary_opening(((Ls < 74) & (C > 9)) | (Ls < 56), iterations=2); teil, n = nd.label(haar); haar = teil == 1 + np.argmax(nd.sum(haar, teil, range(1, n + 1)))
    p = lambda a: np.pad(a, 40, mode='edge'); q = lambda a: a[40:-40, 40:-40]                       # am Bildrand laeuft das Haar weiter
    voll = q(nd.binary_fill_holes(nd.binary_closing(p(haar), iterations=6))); innen, aussen = q(nd.distance_transform_edt(p(voll))), nd.distance_transform_edt(~voll)
    fein = np.sqrt(nd.gaussian_filter((L - nd.gaussian_filter(L, 2.2)) ** 2, 2.4)); fmax = nd.maximum_filter(fein, 5); lmin = nd.minimum_filter(Ls, 3)
    unscharf = nd.maximum_filter(fein, 15) < 2                                                      # hinten liegt das Haar ausserhalb der Schaerfe: Saum doppelt so breit
    t = np.full(L.shape, .5); t[innen > np.where(unscharf, 20, 9)] = 1; t[aussen > 22] = 0
    t[(aussen > 5) & ((nd.minimum_filter(L, 5) > 85) | (fmax < .8))] = 0
    steil = nd.gaussian_gradient_magnitude(L, 2.); schein = ((fmax < .9) & (lmin > 68) & (steil < .7)) | ((fmax < 1.7) & (lmin > 77) & (steil < .9))      # Schein: hell, glatt und flach
    teil, _ = nd.label(schein & (innen < 60) | (aussen > 5)); schein = np.isin(teil, np.setdiff1d(np.unique(teil[aussen > 5]), [0])) & (innen > 0)      # nur was von aussen her anschliesst: kein Clip
    t[schein] = 0; t[(t == 1) & (nd.distance_transform_edt(~schein) < 9)] = .5
    for liste, wert in ((fest, 1), (tuch, 0)):
        for v in liste: m = np.zeros(L.shape, np.uint8); cv2.fillPoly(m, [np.int32(v)], 1); t[m > 0] = wert
    return t

def farbe(im):
    """Das Atelierfoto ist gegen die vier zusammengefuehrten Messwege rund 5,6 Einheiten b* zu gelb und 0,7 a* zu gruen."""
    lab = cv2.cvtColor(im.astype(np.float32), cv2.COLOR_BGR2LAB); L = lab[..., 0]; farbig = np.clip((cv2.GaussianBlur(lab[..., 2], (0, 0), 2) - 6) / 8, 0, 1)
    lab[..., 1] += farbig * np.interp(L, [0, 30, 45, 60, 70, 85, 100], [0, .1, .7, 1.1, 1.8, 1, 0]).astype(np.float32)
    lab[..., 2] += farbig * np.interp(L, [0, 10, 30, 60, 70, 85, 100], [0, -2, -5.6, -5.8, -3.6, -1.5, 0]).astype(np.float32)
    return np.clip(cv2.cvtColor(lab, cv2.COLOR_LAB2BGR), 0, 1)

if __name__ == '__main__':
    im = cv2.imread(sys.argv[1]).astype(np.float64) / 255; w = int(sys.argv[3]); h = round(im.shape[0] * w / im.shape[1])
    fest, tuch = ([np.reshape([int(z) for z in v.replace('tuch:', '').split(',')], (-1, 2)) for v in sys.argv[4:] if v.startswith('tuch:') == t] for t in (False, True))
    a = estimate_alpha_cf(im, saum(im, fest, tuch), laplacian_kwargs={'epsilon': 1e-6}); a = np.clip((a - .03) / .94, 0, 1); rgb = farbe(estimate_foreground_ml(im, a))
    kl = lambda x: cv2.resize(x.astype(np.float32), (w, h), interpolation=cv2.INTER_AREA); al = kl(a); rgb = kl(rgb * a[..., None]) / np.maximum(al, 1e-4)[..., None]
    weich = lambda dx, dy, s: cv2.GaussianBlur(cv2.warpAffine(al, np.float32([[1, 0, dx], [0, 1, dy]]), (w, h), borderMode=cv2.BORDER_REPLICATE), (0, 0), s)
    sch = np.maximum(.24 * weich(-5, 12, 11), .20 * weich(-8, 26, 34)) * (1 - al); ges = al + sch
    rgb = (rgb * al[..., None] + np.array([40, 60, 84]) / 255 * sch[..., None]) / np.maximum(ges, 1e-4)[..., None]
    cv2.imwrite(sys.argv[2], (np.dstack([rgb, ges]).clip(0, 1) * 255 + .5).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 93])
