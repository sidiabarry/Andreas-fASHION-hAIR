"""wortzeiten.py: legt den gegengelesenen Wortlaut (saetze.json) silbengenau auf den Ton (wav2vec2 deutsch, erzwungene Zuordnung) -> worte.json. Rechnet nur, was neu ist; ALLES=1 rechnet alles neu"""
import ort
import json,os
from lesart import laute,zeiten
S=json.load(open(ort.HIER+'/saetze.json')); z=ort.HIER+'/worte.json'; alt=[] if os.environ.get('ALLES') or not os.path.exists(z) else json.load(open(z)); R=[]
for v,a,b,t in S:
    o=next((o for w,o in alt if w==v and [x[0] for x in o]==t.lower().split() and a<=o[0][1] and o[-1][2]<=b+.1),None)
    if o is None: o,_=zeiten(laute(v,a,b),t,a,b); print('neu:',v,' '.join(f'{w}:{x:.2f}-{y:.2f}({s:.1f})' for w,x,y,s in o))
    R.append([v,o])
print(len(R),'Saetze'); json.dump(R,open(z,'w'),ensure_ascii=False)
