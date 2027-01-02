"""lesart.py: welche Lesart passt zum LAUT? Reine Lautwahrscheinlichkeit (wav2vec2, CTC) ohne Sprachmodell, das sich Woerter zurechtlegt.
Aufruf: python lesart.py "2|82.8|85.6|natürlich maßgefertigte sachen|natürlich maskenfertige sachen" ...   (Film oder .wav|von|bis|Lesart|Lesart...). Beste zuerst, dazu ihre Wortzeiten"""
import ort
import os,re,sys,wave,numpy as np,torch,torchaudio
from transformers import Wav2Vec2ForCTC,Wav2Vec2Processor
from scipy.signal import resample_poly
torch.set_num_threads(int(os.environ.get('KERNE',4))); N='jonatasgrosman/wav2vec2-large-xlsr-53-german'
pr=Wav2Vec2Processor.from_pretrained(N,local_files_only=True); m=Wav2Vec2ForCTC.from_pretrained(N,local_files_only=True).eval(); V=pr.tokenizer.get_vocab(); bl=V['<pad>']; sp=V['|']; W={}
def laute(v,a,b):
    if v not in W: q=wave.open(v if str(v).endswith('.wav') else f'loop/s{v}-moss.wav'); W[v]=resample_poly(np.frombuffer(q.readframes(q.getnframes()),'<i2').astype(np.float32).reshape(-1,q.getnchannels()).mean(1)/32768,1,3)
    x=W[v][int(a*16000):int(b*16000)]; x=(x-x.mean())/(x.std()+1e-7)
    with torch.inference_mode(): return torch.log_softmax(m(torch.from_numpy(x.copy())[None].float()).logits,-1)
def zeiten(L,t,a,b):
    """Wortzeiten [[wort,von,bis,guete],...] und Lautwahrscheinlichkeit des ganzen Satzes"""
    ws=t.lower().split(); T=[]; idx=[]
    for i,w in enumerate(ws):
        if i: T.append(sp); idx.append(-1)
        for c in re.sub('[^a-zäöü]','',w.replace('ß','ss')): T.append(V[c]); idx.append(i)
    g=-float(torch.nn.functional.ctc_loss(L.transpose(0,1),torch.tensor([T]),torch.tensor([L.shape[1]]),torch.tensor([len(T)]),blank=bl,reduction='sum')); al,sc=torchaudio.functional.forced_align(L,torch.tensor([T]),blank=bl); s_=torchaudio.functional.merge_tokens(al[0],sc[0].exp(),blank=bl); d=(b-a)/L.shape[1]; o=[]
    for i,w in enumerate(ws): k=[s for s,j in zip(s_,idx) if j==i]; o.append([w,round(a+k[0].start*d,2),round(a+k[-1].end*d,2),round(float(np.mean([s.score for s in k])),2)])
    return o,g
if __name__=='__main__':
    for z in sys.argv[1:]:
        v,a,b,*K=z.split('|'); a,b=float(a),float(b); L=laute(v,a,b); print(f'Film {v} {a}-{b}  gehoert:',pr.batch_decode(L.argmax(-1))[0])
        for i,(g,o,k) in enumerate(sorted(((zeiten(L,k,a,b)[::-1]+(k,)) for k in K),key=lambda r:-r[0])): print(f'   {g:8.1f}  {k}'+('' if i else '   '+' '.join(f'{w}:{x:.2f}-{y:.2f}({s:.1f})' for w,x,y,s in o)),flush=True)
