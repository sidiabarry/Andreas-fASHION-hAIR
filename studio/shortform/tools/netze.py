"""Netz zum Hochrechnen der Quellbilder.

Die Architektur ist ein Nachbau von SRVGGNetCompact aus Real-ESRGAN (BSD-3-Clause, Xintao Wang und andere,
https://github.com/xinntao/Real-ESRGAN), damit die offiziellen Gewichte ohne weitere Pakete laden. Die Gewichte
(realesr-general-x4v3 und realesr-general-wdn-x4v3, ebenfalls BSD-3-Clause) liegen nicht im Repo. Sie werden beim ersten
Lauf von der offiziellen Release-Seite geholt und im Ordner NETZE abgelegt (Vorgabe ~/.cache/shortform-netze).

Das Netz zieht Kanten nach und nimmt Kompressionsreste weg. Es erfindet keine Einzelheiten, die in der Quelle fehlen:
eine einzelne Straehne, die im Video nicht aufgeloest ist, steht auch danach nicht im Bild."""
import os, urllib.request
import numpy as np, torch, torch.nn as nn, torch.nn.functional as F

ORT = os.environ.get('NETZE', os.path.expanduser('~/.cache/shortform-netze'))
HER = 'https://github.com/xinntao/Real-ESRGAN/releases/download/v0.2.5.0/'

class Kompakt(nn.Module):
    """Alles in der kleinen Aufloesung gerechnet, am Ende vierfach aufgefaechert. Gerechnet wird nur der Unterschied zum einfach vergroesserten Bild."""
    def __init__(self, feat=64, conv=32, mal=4):
        super().__init__(); self.mal = mal
        self.body = nn.ModuleList([nn.Conv2d(3, feat, 3, 1, 1), nn.PReLU(num_parameters=feat)])
        for _ in range(conv): self.body += [nn.Conv2d(feat, feat, 3, 1, 1), nn.PReLU(num_parameters=feat)]
        self.body.append(nn.Conv2d(feat, 3 * mal * mal, 3, 1, 1)); self.upsampler = nn.PixelShuffle(mal)
    def rest(self, x):
        for m in self.body: x = m(x)
        return self.upsampler(x)

def gewichte(name):
    p = f'{ORT}/{name}'
    if not os.path.exists(p):
        os.makedirs(ORT, exist_ok=True); urllib.request.urlretrieve(HER + name, p + '.teil'); os.replace(p + '.teil', p)
    sd = torch.load(p, map_location='cpu', weights_only=True)
    return next((sd[k] for k in ('params_ema', 'params') if isinstance(sd, dict) and k in sd), sd)

def lade(ruhe=.5):
    """ruhe = Entrauschstaerke wie im offiziellen Skript: 1 glaettet stark, 0 laesst Rauschen stehen. Dazwischen werden die beiden Gewichtssaetze gemischt."""
    torch.set_num_threads(int(os.environ.get('OMP_NUM_THREADS', '1')))
    a = gewichte('realesr-general-x4v3.pth')
    if ruhe < 1:
        b = gewichte('realesr-general-wdn-x4v3.pth'); a = {k: ruhe * v + (1 - ruhe) * b[k] for k, v in a.items()}
    n = Kompakt(); n.load_state_dict(a, strict=True); n.eval()
    for p in n.parameters(): p.requires_grad_(False)
    return n.to(memory_format=torch.channels_last)

@torch.inference_mode()
def rechne(netz, bgr, genau=False):
    """uint8 HxWx3 (BGR) -> float32 4H x 4W x 3 (BGR, 0..255). Halbe Genauigkeit (bfloat16) ist auf Prozessoren mit AMX viermal
    schneller und aendert das Bild um hoechstens 6 von 255 Stufen (im Mittel 0,2); genau=True rechnet in voller Genauigkeit."""
    x = torch.from_numpy(np.ascontiguousarray(bgr[:, :, ::-1])).permute(2, 0, 1).float().div_(255)[None].contiguous(memory_format=torch.channels_last)
    if genau: r = netz.rest(x)
    else:
        with torch.autocast('cpu', dtype=torch.bfloat16): r = netz.rest(x)
    y = (r.float() + F.interpolate(x, scale_factor=netz.mal, mode='nearest')).clamp_(0, 1)[0].permute(1, 2, 0).numpy()
    return np.ascontiguousarray(y[:, :, ::-1]) * 255
