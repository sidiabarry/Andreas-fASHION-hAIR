"""schau.py <was> <id> ...: Blicke in ein Reel waehrend der Arbeit. Ausgabewege gelten ab ARBEIT.
nah     <id> <t,t> <x0,y0,x1,y1> <aus.jpg>  Ausschnitt des fertigen Bilds (1080 x 1920) in voller Aufloesung
maske   <id> <t,t> <aus.jpg>                rot = gilt nicht als leere Wand, dort liegt nichts hinter ihr
raster  <id> <t,t> <aus.jpg>                Rohbild mit Zehntelraster, zum Ablesen von Orten
woerter <id> <aus.jpg>                      je Wort ein Rohbild mit Wort und Zeit
breite  <id>                                von wo bis wo jede Schrift reicht"""
import sys; was,ID,*R=sys.argv[1:]; sys.argv=[sys.argv[0],ID,'schau']
import dreh as D,cv2,numpy as np
from multiprocessing import Pool
def schild(f,t,g=.5): cv2.putText(f,t.translate(str.maketrans('äöüßÄÖÜ','aousAOU')),(6,20),0,g,(0,0,255),1,16); return f
def maske(t):
    v,i,e,u=D.roh(t); q=D.K.Quelle(v); f=q.bild(i).astype(np.float32); m=D.frei(q,i,f)[...,None]; o=f*m+(f*.45+np.float32([.1,.1,.55]))*(1-m); return schild(cv2.resize((o*255).clip(0,255).astype(np.uint8),(432,768),interpolation=cv2.INTER_AREA),f'{t:.2f}')
def raster(t,linien=True,text=None,s=(360,640)):
    v,i,e,u=D.roh(t); f=cv2.resize(D.K.Quelle(v).roh(i),s,interpolation=cv2.INTER_AREA)
    for k in range(1,10 if linien else 1):
        c=(0,255,255) if k==5 else (150,200,200); cv2.line(f,(36*k,0),(36*k,639),c,1); cv2.line(f,(0,64*k),(359,64*k),c,1); cv2.putText(f,f'.{k}',(36*k+1,34),0,.35,(0,0,255),1,16); cv2.putText(f,f'.{k}',(1,64*k-2),0,.35,(0,0,255),1,16)
    return schild(f,text or f'{t:.2f} Teil {e}')
T=[float(x) for x in R[0].split(',')] if was in('nah','maske','raster') else []
if was=='nah': k=[int(x) for x in R[1].split(',')]; I=[schild(np.ascontiguousarray(i[k[1]:k[3],k[0]:k[2]]),f'{t:.2f}',.7) for i,t in zip(Pool(4).map(D.bild,[round(t*30) for t in T]),T)]
elif was=='maske': I=Pool(4).map(maske,T)
elif was=='raster': I=[raster(t) for t in T]
elif was=='woerter':
    I=[raster(a,False,f'{a:.2f} {w}',(198,352)) for w,a,b,_ in D.T['worte']]; I+=[I[0]*0]*(-len(I)%14); I=[np.vstack([np.hstack(I[i:i+14]) for i in range(0,len(I),14)])]
elif was=='breite':
    for z,w in D.TX: l=z['x']*(1152 if z.get('ort')=='wand' else 1)-(0 if z.get('links') else w[1]/2); print(z['text'],'| Groesse',z['gr'],'| von',round(l),'bis',round(l+w[1]),'|',z.get('ort','vorn'))
    sys.exit()
cv2.imwrite(R[-1],np.hstack(I),[1,91]); print(R[-1])
