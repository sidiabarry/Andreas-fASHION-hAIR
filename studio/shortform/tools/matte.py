"""Personenmaske ueber ein Stueck Film (RobustVideoMatting von Peter Lin, GPL-3.0, laeuft lokal).
Aufruf: matte.py $Q/base30.mp4 t0 t1 $Q/matte/<t0>.mkv [faeden]      t0 und t1 in ganzen Sekunden, der Dateiname ist die Startsekunde (build.matte)
Das Netz liegt in models/rvm.onnx (oder unter dem Pfad in RVM), woher es kommt, steht in der README."""
import sys,os,cv2,numpy as np,onnxruntime as ort,time
src,t0,t1,out=sys.argv[1],float(sys.argv[2]),float(sys.argv[3]),sys.argv[4]
so=ort.SessionOptions(); so.intra_op_num_threads=int(sys.argv[5]) if len(sys.argv)>5 else 2
netz=os.environ.get('RVM',os.path.dirname(os.path.abspath(__file__))+'/../models/rvm.onnx')
if not os.path.exists(netz): sys.exit(f'{netz} fehlt, siehe README (Befehle, Einmalig)')
s=ort.InferenceSession(netz,so,providers=['CPUExecutionProvider'])
cap=cv2.VideoCapture(src); f0,f1=round(t0*30),round(t1*30)
pre=max(0,f0-12); cap.set(cv2.CAP_PROP_POS_FRAMES,pre)
r=[np.zeros([1,1,1,1],np.float32)]*4; ds=np.array([0.6],np.float32); t=time.time()
W=None
for i in range(pre,f1):
    ok,f=cap.read()
    if not ok:break
    x=cv2.cvtColor(f,cv2.COLOR_BGR2RGB).astype(np.float32).transpose(2,0,1)[None]/255
    fgr,pha,*r=s.run(None,{'src':x,'r1i':r[0],'r2i':r[1],'r3i':r[2],'r4i':r[3],'downsample_ratio':ds})
    if i<f0: continue
    if W is None: W=cv2.VideoWriter(out,cv2.VideoWriter_fourcc(*'FFV1'),30,(f.shape[1],f.shape[0]),False)
    W.write((pha[0,0]*255).clip(0,255).astype(np.uint8))
W.release(); print(out,f1-f0,'frames',round(time.time()-t,1),'s')
