# Aufruf: upscale.py <RealESRGAN_x2plus.pth> <quelle> <ziel.png> – Real-ESRGAN x2 in Kacheln (CPU, torch + spandrel)
import sys, time, numpy as np, torch
from PIL import Image
from spandrel import ModelLoader
torch.set_num_threads(max(1, __import__('os').cpu_count()))
m = ModelLoader().load_from_file(sys.argv[1]).eval()
src, dst = sys.argv[2], sys.argv[3]
im = np.asarray(Image.open(src).convert('RGB')).astype(np.float32) / 255.0
H, W, _ = im.shape
T, P = 256, 16  # tiles with overlap
out = np.zeros((H*2, W*2, 3), np.float32); wsum = np.zeros((H*2, W*2, 1), np.float32)
t0 = time.time()
with torch.no_grad():
    for y in range(0, H, T):
        for x in range(0, W, T):
            y0, x0 = max(0, y-P), max(0, x-P); y1, x1 = min(H, y+T+P), min(W, x+T+P)
            t = torch.from_numpy(im[y0:y1, x0:x1]).permute(2,0,1)[None]
            o = m(t)[0].permute(1,2,0).clamp(0,1).numpy()
            # crop off padding
            cy0, cx0 = (y-y0)*2, (x-x0)*2
            cy1, cx1 = cy0 + (min(H, y+T)-y)*2, cx0 + (min(W, x+T)-x)*2
            out[y*2:min(H,y+T)*2, x*2:min(W,x+T)*2] = o[cy0:cy1, cx0:cx1]
    print('done', time.time()-t0, 's')
Image.fromarray((out*255+0.5).astype(np.uint8)).save(dst)
