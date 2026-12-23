"""Wortgenaue Zeiten: bringt den gesprochenen Text auf ca. 20 ms genau mit dem Ton zusammen (lokal, CTC-Alignment).
Aufruf: align.py voice48.wav saetze.json woerter.json     saetze.json: [[start, ende, "text"], ...]
"""
import sys, json, wave, re
import numpy as np, torch
from scipy.signal import resample_poly
from transformers import AutoModelForCTC, Wav2Vec2FeatureExtractor, Wav2Vec2CTCTokenizer
torch.set_num_threads(2)
NAME = 'jonatasgrosman/wav2vec2-large-xlsr-53-german'
proc = Wav2Vec2FeatureExtractor.from_pretrained(NAME); tok = Wav2Vec2CTCTokenizer.from_pretrained(NAME); model = AutoModelForCTC.from_pretrained(NAME).eval()
vocab = tok.get_vocab(); blank = tok.pad_token_id; sep = vocab['|']
w = wave.open(sys.argv[1]); x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
if w.getnchannels() == 2: x = x.reshape(-1, 2).mean(1)
x = resample_poly(x, 16000, w.getframerate())
out = []
for a, b, text in json.load(open(sys.argv[2])):
    words = text.split(); toks = []; own = []
    for i, wd in enumerate(words):
        if i: toks.append(sep); own.append(-1)
        for c in re.sub(r'[^a-zäöüß]', '', wd.lower()):
            c = c if c in vocab else {'ß': 'ss'}.get(c, c)
            for d in c: toks.append(vocab[d]); own.append(i)
    seg = x[int(a * 16000):int(b * 16000)]
    with torch.inference_mode():
        lp = torch.log_softmax(model(proc(seg, sampling_rate=16000, return_tensors='pt').input_values).logits[0], -1).numpy()
    T = len(lp); ext = [blank]; eo = [-1]
    for t, o in zip(toks, own): ext += [t, blank]; eo += [o, -1]
    N = len(ext); D = np.full((T, N), -1e9); B = np.zeros((T, N), np.int8)
    D[0, 0] = lp[0, blank]; D[0, 1] = lp[0, ext[1]]
    e = np.array(ext); skip = np.zeros(N, bool); skip[2:] = (e[2:] != blank) & (e[2:] != e[:-2])
    for t in range(1, T):
        p = D[t-1]; c1 = np.r_[-1e9, p[:-1]]; c2 = np.where(skip, np.r_[-1e9, -1e9, p[:-2]], -1e9)
        c = np.stack([p, c1, c2]); k = c.argmax(0); D[t] = c[k, np.arange(N)] + lp[t, e]; B[t] = k
    n = N - 1 if D[-1, N-1] > D[-1, N-2] else N - 2; path = []
    for t in range(T - 1, -1, -1): path.append(n); n -= int(B[t, n])
    path = path[::-1]; hop = (b - a) / T
    for i, wd in enumerate(words):
        fr = [t for t, n in enumerate(path) if eo[n] == i]
        sc = float(np.mean([lp[t, ext[path[t]]] for t in fr]))
        out.append([round(a + fr[0] * hop, 3), round(a + (fr[-1] + 1) * hop, 3), wd, round(sc, 2)])
    print(' '.join(f'{o[2]}[{o[0]:.2f}-{o[1]:.2f}|{o[3]}]' for o in out[-len(words):]), flush=True)
json.dump(out, open(sys.argv[3], 'w'), ensure_ascii=False)
