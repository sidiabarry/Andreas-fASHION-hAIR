"""wortzeiten.py: legt den gegengelesenen Wortlaut (saetze.json) silbengenau auf den Ton (wav2vec2 deutsch, erzwungene Zuordnung) -> worte.json"""
import ort
import json,wave,re,numpy as np,torch,torchaudio
from transformers import Wav2Vec2ForCTC,Wav2Vec2Processor
from scipy.signal import resample_poly
torch.set_num_threads(4); N='jonatasgrosman/wav2vec2-large-xlsr-53-german'
pr=Wav2Vec2Processor.from_pretrained(N,local_files_only=True); m=Wav2Vec2ForCTC.from_pretrained(N,local_files_only=True).eval(); V=pr.tokenizer.get_vocab(); bl=V['<pad>']; sp=V['|']
S=json.load(open(ort.HIER+'/saetze.json')); W={}
for v in '123':
    q=wave.open(f'loop/s{v}-moss.wav'); W[v]=resample_poly(np.frombuffer(q.readframes(q.getnframes()),'<i2').astype(np.float32)/32768,1,3)
R=[]
for v,a,b,t in S:
    x=W[str(v)][int(a*16000):int(b*16000)]; x=(x-x.mean())/(x.std()+1e-7)
    with torch.inference_mode(): L=torch.log_softmax(m(torch.from_numpy(x.copy())[None].float()).logits,-1)
    ws=t.lower().split(); T=[]; idx=[]
    for i,w in enumerate(ws):
        if i: T.append(sp); idx.append(-1)
        for c in re.sub('[^a-zäöü]','',w.replace('ß','ss')): T.append(V[c]); idx.append(i)
    al,sc=torchaudio.functional.forced_align(L,torch.tensor([T]),blank=bl); sp_=torchaudio.functional.merge_tokens(al[0],sc[0].exp(),blank=bl); d=(b-a)/L.shape[1]; o=[]
    for i,w in enumerate(ws):
        k=[s for s,j in zip(sp_,idx) if j==i]; o.append([w,round(a+k[0].start*d,2),round(a+k[-1].end*d,2),round(float(np.mean([s.score for s in k])),2)])
    R.append([v,o]); g=pr.batch_decode(L.argmax(-1))[0]; print(v,' '.join(f'{w}:{x:.2f}-{y:.2f}({s:.1f})' for w,x,y,s in o),'\n    gehoert:',g)
json.dump(R,open(ort.HIER+'/worte.json','w'),ensure_ascii=False)
