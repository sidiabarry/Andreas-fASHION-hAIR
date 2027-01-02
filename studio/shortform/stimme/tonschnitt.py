"""tonschnitt.py [id ...]: schneidet Andreas Saetze nach plan.py aneinander -> loop/<id>-ton.wav und reels/<id>-ton.json (Teile, Wortzeiten, Dauer). Jede Schnittstelle rueckt auf die leiseste Stelle in der Naehe"""
import sys,wave,json,numpy as np
import ort,plan; from functools import lru_cache; SR=48000
@lru_cache(None)
def lade(v,a='voll'): q=wave.open(f'loop/s{v}-{a}.wav'); return np.frombuffer(q.readframes(q.getnframes()),'<i2').astype(float)/32768
W=json.load(open(ort.HIER+'/worte.json'))
def ruhe(v,t,r=.05):
    x=lade(v,'moss'); i0=int((t-r)*SR); h=96; e=np.array([(x[i0+k*h-240:i0+k*h+240]**2).mean() for k in range(int(2*r*SR/h)+1)]); e=np.log(e+1e-9)+np.abs(np.linspace(-1,1,len(e)))*.5; return (i0+int(e.argmin())*h)/SR
def bau(n):
    out=[]; teile=[]; worte=[]; t=0.; L=plan.P[n]; rund=L[0][0]==L[-1][0] and L[0][1]==L[-1][2]      # rund: der letzte Teil endet im Rohfilm genau dort, wo der erste beginnt, also laeuft die Schleife ohne Naht durch
    for i,(v,a,b,p) in enumerate(L):
        a,b=ruhe(v,a),ruhe(v,b); x=lade(v)[int(a*SR):int(b*SR)].copy(); k=int(.008*SR); k2=int(.025*SR); 
        if not (rund and i==0): x[:k]*=np.linspace(0,1,k)
        if not (rund and i==len(L)-1): x[-k2:]*=np.linspace(1,0,k2)**.7
        teile.append((v,round(a,3),round(b,3),round(t,3)))
        for vv,o in W:
            if vv==v: worte+=[[w,round(t+s-a,3),round(t+e-a,3),c] for w,s,e,c in o if s>=a-.06 and e<=b+.12 and (v,w) != (0,0)]
        out+=[x,np.zeros(int(p*SR))]; t+=(len(x)+int(p*SR))/SR
    y=np.concatenate(out); ort.schreibe(f'{ort.PLAN}/{n}-ton.json',dict(teile=teile,worte=worte,dauer=t))
    q=wave.open(f'loop/{n}-ton.wav','wb'); q.setnchannels(1); q.setsampwidth(2); q.setframerate(SR); q.writeframes((np.clip(y*.9,-1,1)*32767).astype('<i2').tobytes()); q.close(); print(n,round(t,2),'s',' '.join(w[0] for w in worte))
for n in (sys.argv[1:] or plan.P): bau(n)
