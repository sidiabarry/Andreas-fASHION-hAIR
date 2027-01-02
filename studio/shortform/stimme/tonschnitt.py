"""tonschnitt.py [id ...]: schneidet Andreas Saetze nach plan.py aneinander -> loop/<id>-ton.wav und reels/<id>-ton.json (Teile, Wortzeiten, Dauer). Jede Schnittstelle rueckt auf die leiseste Stelle in der Naehe"""
import sys,wave,json,numpy as np
import ort,plan; SR=48000
def lade(v,a='voll'): q=wave.open(f'loop/s{v}-{a}.wav'); return np.frombuffer(q.readframes(q.getnframes()),'<i2').astype(float)/32768
S={v:lade(v) for v in (1,2,3)}; R={v:lade(v,'moss') for v in (1,2,3)}; W=json.load(open(ort.HIER+'/worte.json'))
def ruhe(v,t,r=.05):
    x=R[v]; i0=int((t-r)*SR); h=96; e=np.array([(x[i0+k*h-240:i0+k*h+240]**2).mean() for k in range(int(2*r*SR/h)+1)]); e=np.log(e+1e-9)+np.abs(np.linspace(-1,1,len(e)))*.5; return (i0+int(e.argmin())*h)/SR
def bau(n):
    out=[]; teile=[]; worte=[]; t=0.
    for v,a,b,p in plan.P[n]:
        a,b=ruhe(v,a),ruhe(v,b); x=S[v][int(a*SR):int(b*SR)].copy(); k=int(.008*SR); k2=int(.025*SR); x[:k]*=np.linspace(0,1,k); x[-k2:]*=np.linspace(1,0,k2)**.7
        teile.append((v,round(a,3),round(b,3),round(t,3)))
        for vv,o in W:
            if vv==v: worte+=[[w,round(t+s-a,3),round(t+e-a,3),c] for w,s,e,c in o if s>=a-.06 and e<=b+.12 and (v,w) != (0,0)]
        out+=[x,np.zeros(int(p*SR))]; t+=(len(x)+int(p*SR))/SR
    y=np.concatenate(out); json.dump(dict(teile=teile,worte=worte,dauer=t),open(f'{ort.PLAN}/{n}-ton.json','w'),ensure_ascii=False)
    q=wave.open(f'loop/{n}-ton.wav','wb'); q.setnchannels(1); q.setsampwidth(2); q.setframerate(SR); q.writeframes((np.clip(y*.9,-1,1)*32767).astype('<i2').tobytes()); q.close(); print(n,round(t,2),'s',' '.join(w[0] for w in worte))
for n in (sys.argv[1:] or plan.P): bau(n)
