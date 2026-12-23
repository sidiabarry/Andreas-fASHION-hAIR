"""Haarteil und Person getrennt verfolgen (SAM2.1 tiny, lokal). Aufruf: maske.py t0 t1 name G "haar+" "haar-" "person+" "person-"
G = Bildgroesse des Modells (1024 genau, 640 rund dreimal schneller). Punkte als "x,y;x,y" in Quellpixeln: + liegt darauf, - liegt daneben.
QUELLE=<ordner> enthaelt base30.mp4 (Video mit 30 Bildern pro Sekunde). Schreibt dort <name>.mkv (Haar) und <name>p.mkv (Person)."""
import sys, os, time, torch, numpy as np, cv2
from transformers import Sam2VideoModel, Sam2VideoProcessor, Sam2VideoConfig
S = os.path.join(os.environ.get('QUELLE', '.'), ''); t0, t1, out, G = float(sys.argv[1]), float(sys.argv[2]), sys.argv[3], int(sys.argv[4])
pt = lambda s: [[float(v) for v in q.split(',')] for q in s.split(';')] if s else []
hp, hn, pp, pn = (pt(a) for a in sys.argv[5:9])
torch.set_num_threads(int(os.environ.get('T', 2))); n = 'facebook/sam2.1-hiera-tiny'
cfg = Sam2VideoConfig.from_pretrained(n); q = G // 16
if G != 1024:
    cfg.image_size = G; cfg.vision_config.image_size = G; cfg.prompt_encoder_config.image_size = G; cfg.vision_config.backbone_config.image_size = [G, G] if isinstance(cfg.vision_config.backbone_config.image_size, (list, tuple)) else G
    cfg.vision_config.backbone_feature_sizes = [[4*q, 4*q], [2*q, 2*q], [q, q]]; cfg.memory_attention_rope_feat_sizes = [q, q]
m = Sam2VideoModel.from_pretrained(n, config=cfg).eval(); p = Sam2VideoProcessor.from_pretrained(n)
kw = {} if G == 1024 else dict(size={'height': G, 'width': G})
cap = cv2.VideoCapture(S + 'base30.mp4'); cap.set(1, round(t0 * 30)); fr = [cv2.cvtColor(cap.read()[1], cv2.COLOR_BGR2RGB) for _ in range(round(t1 * 30) - round(t0 * 30))]
rueck = bool(os.environ.get('RUECK'))        # RUECK=1 verfolgt rueckwaerts: die Punkte gelten dann im letzten Bild, in dem alles sichtbar ist
if rueck: fr = fr[::-1]
if G != 1024:
    p.video_processor.size = {'height': G, 'width': G}; p.target_size = G
    if hasattr(p, 'image_processor'): p.image_processor.size = {'height': G, 'width': G}
s = p.init_video_session(video=fr, inference_device='cpu', dtype=torch.float32)
ob = [(a, b) for a, b in ((hp, hn), (pp, pn)) if a]
p.add_inputs_to_inference_session(inference_session=s, frame_idx=0, obj_ids=list(range(1, len(ob) + 1)), input_points=[[a + b for a, b in ob]], input_labels=[[[1] * len(a) + [0] * len(b) for a, b in ob]])
h, w = fr[0].shape[:2]; V = [cv2.VideoWriter(S + out + e + '.tmp.mkv', cv2.VideoWriter_fourcc(*'FFV1'), 30, (w, h), False) for e, a in (('', hp), ('p', pp)) if a]
t = time.time(); k = 0; puffer = [[] for _ in V]
with torch.inference_mode():
    m(inference_session=s, frame_idx=0)
    for o in m.propagate_in_video_iterator(s):
        a = p.post_process_masks([o.pred_masks], original_sizes=[[h, w]], binarize=False)[0]
        for i, v in enumerate(V):
            b = (torch.sigmoid(a[i, 0]).numpy() * 255).astype(np.uint8)
            puffer[i].append(b) if rueck else v.write(b)
        k += 1
        if k % 10 == 0 or k == 3: print(out, k, len(fr), round((time.time() - t) / k, 2), 's/Bild', flush=True)
for v, q_ in zip(V, puffer):
    for b in q_[::-1]: v.write(b)
    v.release()
for e, a in (('', hp), ('p', pp)):
    if a:
        os.replace(S + out + e + '.tmp.mkv', S + out + e + '.mkv')
print('fertig', out, k, flush=True)
