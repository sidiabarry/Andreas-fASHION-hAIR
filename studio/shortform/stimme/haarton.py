"""haarton.py <fertig.mp4> <id> [jedes wievielte Bild]: Farbe des Haarteils in der fertigen Datei gegen das echte Stueck (docs/HAARFARBE-422.md). Nur fuer den Topper (Film 4).
Die Haarmaske laeuft durch Schnitt und Kamerafahrt mit, gemessen wird also genau das Haar, das man im Reel sieht. Verglichen wird das Verhaeltnis von a* und b* zu L*+16: Es bleibt gleich, wenn dieselbe Farbe heller oder dunkler im Bild steht."""
import sys,os,numpy as np; f=os.path.abspath(sys.argv[1]); ID=sys.argv[2]; JE=int(sys.argv[3]) if len(sys.argv)>3 else 15; sys.argv=['dreh.py',ID,'still','0','/dev/null']
import dreh,cv2; from bildlesen import lies; K,E,W,H=dreh.K,dreh.E,1080,1920; A_,B_=4.2/65,21/65; R=[]
for n,g in lies(f,range(0,dreh.N,JE)).items():
    v,i,e,u=dreh.roh(n/30); m=dreh.haarmaske(v,i) if v==4 else None
    if m is None: continue
    x,y,z=K.kamera({'kamera':E['kamera'][str(e)]},u); k=W/1152*z; b,h=W/k,H/k; x=np.clip(x*1152,b/2,1152-b/2); y=np.clip(y*2048,h/2,2048-h/2); m=cv2.warpAffine(m,np.float32([[k,0,W/2-k*x],[0,k,H/2-k*y]]),(W,H))
    q=cv2.cvtColor(g.astype(np.float32)/255,cv2.COLOR_BGR2LAB)[cv2.erode((m>.9).astype(np.uint8),np.ones((25,25),np.uint8))>0]; q=q[(q[:,1]<9)&(q[:,0]>18)]      # ohne Rand, Haut und Schatten
    if len(q)>4000: R.append((n/30,*np.median(q,axis=0)))
R=np.array(R); a,b=R[:,2]/(R[:,1]+16),R[:,3]/(R[:,1]+16); M=np.median(R,axis=0)
print(f'{ID}: {len(R)} Bilder, L {M[1]:.1f} a {M[2]:.1f} b {M[3]:.1f} | rot a/(L+16) {np.median(a):.3f} (echt {A_:.3f}) | gelb b/(L+16) {np.median(b):.3f} (echt {B_:.3f}, Messwege {18/65:.3f} bis {24/65:.3f})'); print(f'je Bild: rot {a.min():.3f} bis {a.max():.3f}, gelb {b.min():.3f} bis {b.max():.3f}'); print('am weitesten weg:',', '.join(f'{R[j,0]:.1f} s rot {a[j]:.3f} gelb {b[j]:.3f}' for j in np.argsort(-np.hypot(a-A_,(b-B_)/2))[:4]))
