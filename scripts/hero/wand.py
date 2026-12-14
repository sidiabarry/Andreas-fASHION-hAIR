import sys, numpy as np
from PIL import Image, ImageFilter
rng = np.random.default_rng(7)

import torch
import torchvision.transforms.functional as TF
def blur_f(a, s):
    k = int(s * 3) * 2 + 1
    t = torch.from_numpy(np.ascontiguousarray(a, dtype=np.float32)).permute(2, 0, 1)[None]
    # reflect padding needs pad < dim; fall back to replicate via manual pad
    pad = k // 2
    t = torch.nn.functional.pad(t, (pad, pad, pad, pad), mode='replicate')
    t = TF.gaussian_blur(t, [k, k], [s, s])
    return t[0, :, pad:-pad, pad:-pad].permute(1, 2, 0).numpy()

def blend_up(src, esr, w_esr=0.55):
    s = Image.open(src).convert('RGB'); e = Image.open(esr).convert('RGB')
    lz = s.resize(e.size, Image.LANCZOS)
    a = np.asarray(e).astype(np.float32) * w_esr + np.asarray(lz).astype(np.float32) * (1 - w_esr)
    return a

# Aufruf: wand.py <quelle> <quelle-x2 aus upscale.py> <ziel.png> [wand_oben_px]
# Mischt Real-ESRGAN (55 %) mit Lanczos (45 %), damit Haut und Korn natürlich bleiben.
# Mit wand_oben_px > 0 wird oben freie Wand ergänzt (Spaltenfarbe der obersten Zeilen, leicht dunkler nach oben,
# ruhige Flecken, passendes Korn, 120 Zeilen weicher Übergang) – Platz für den Schriftzug im Hochformat.
src, up2, dst = sys.argv[1], sys.argv[2], sys.argv[3]
E = int(sys.argv[4]) if len(sys.argv) > 4 else 0
a = blend_up(src, up2)
if E <= 0:
    Image.fromarray(np.clip(a + 0.5, 0, 255).astype(np.uint8)).save(dst)
    raise SystemExit
H, W, _ = a.shape
band = a[6:46]                              # clean wall rows at the top edge
base = np.median(band, axis=0)              # per column colour
base = blur_f(base[None].repeat(8, 0), 70)[4]  # smooth horizontally
# grain: residual of a clean patch
patch = a[0:50, 1500:2100]
resid = patch - blur_f(patch, 5)
sd = resid.std(axis=(0, 1)); print('grain sd', sd)
t = np.linspace(1, 0, E)[:, None, None]      # 1 at the very top, 0 at the seam
ease = t ** 1.6
dark = 1 - 0.075 * ease                      # gently deeper toward the top, like a studio backdrop
syn = base[None] * dark
# low-frequency mottling of the backdrop
lf = rng.normal(0, 1, (E // 16 + 2, W // 16 + 2, 1)).astype(np.float32)
lf = torch.nn.functional.interpolate(torch.from_numpy(lf).permute(2,0,1)[None], size=(E, W), mode='bicubic', align_corners=False)[0].permute(1,2,0).numpy()
lf = blur_f(np.repeat(lf, 3, 2), 40); lf = lf / (lf.std() + 1e-6)
syn = syn * (1 + 0.012 * lf * t ** 0.9)  # mottling fades out toward the seam
# fine grain: mostly luminance, a little chroma
g_l = rng.normal(0, 1, (E + 160, W, 1)).astype(np.float32)
g_c = rng.normal(0, 1, (E + 160, W, 3)).astype(np.float32)
g = blur_f(np.repeat(g_l, 3, 2) * 0.85 + g_c * 0.35, 0.7)
g = g / g.std(axis=(0, 1)) * sd
out = np.empty((H + E, W, 3), np.float32)
out[:E] = syn + g[:E]
out[E:] = a
# seam: the first 60 rows of the original fade in over the synthetic wall
S = 120
alpha = (np.linspace(0, 1, S) ** 1.2)[:, None, None]
seam_syn = base[None] * np.ones((S, 1, 1)) + g[E:E + S]
out[E:E + S] = a[:S] * alpha + seam_syn * (1 - alpha)
Image.fromarray(np.clip(out + 0.5, 0, 255).astype(np.uint8)).save(dst)
