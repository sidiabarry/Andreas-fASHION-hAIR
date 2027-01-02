# raum.py: Spiegelumgebung aus Andreas echtem Zimmer (Wandfarbe, warmes Deckenlicht) und einem hellen Fenster vorn links
import numpy as np,cv2,os
import ort; os.chdir(ort.BL)
w=cv2.imread(ort.B+'/v2.mp4.wand4.png',-1)[...,:3]; w=cv2.resize(w,(512,512)); E=cv2.GaussianBlur(np.hstack([w,w[:,::-1],w,w[:,::-1]]),(0,0),9).astype(np.float32); y,x=np.mgrid[:512,:2048]; E*=(.28+.5*(1-y/512))[...,None]
def fenster(cx,cy,bx,by,f):
    m=np.clip((1-np.maximum(abs(x-cx)/bx,abs(y-cy)/by))*14,0,1); s=(abs(((x-cx)/bx+1)%1-.0)>.05)*(abs(((y-cy)/by+1)%.667)>.035); return cv2.GaussianBlur((m*s).astype(np.float32),(0,0),2.5)[...,None]*np.float32(f)
E=np.maximum(E,fenster(620,215,120,120,(255,250,244))); E=np.maximum(E,fenster(1400,200,70,90,(190,222,250))); E=np.maximum(E,fenster(1030,60,260,26,(200,228,252))); E[400:]*=.45
cv2.imwrite('raum.png',E.clip(0,255).astype(np.uint8))
