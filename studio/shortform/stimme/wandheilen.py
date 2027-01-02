# verschmierte Stellen der leeren Wand von v2 aus der sauberen Wand von v1 (gleiche Kameraposition) fuellen: einpassen, Farbe angleichen
import cv2,numpy as np,os,shutil,ort
a=cv2.imread('v1.mp4.wand4.png',-1); z='v2.mp4.wand4.png'; alt='v2.mp4.wand4-alt.png'
if not os.path.exists(alt): shutil.copy(z,alt)
b=cv2.imread(alt,-1); print(a.shape,b.shape); h,w=b.shape[:2]
g=lambda x:cv2.GaussianBlur(cv2.cvtColor(x[...,:3],cv2.COLOR_BGR2GRAY),(0,0),1).astype(np.float32)/255
m=np.zeros((h,w),np.uint8); m[:int(.30*h)]=255; m[int(.30*h):int(.47*h),int(.62*w):]=255; m&=(a[...,3]>127).astype(np.uint8)*255
M=np.eye(2,3,dtype=np.float32); cc,M=cv2.findTransformECC(g(b),g(a),M,cv2.MOTION_AFFINE,(cv2.TERM_CRITERIA_EPS|cv2.TERM_CRITERIA_COUNT,300,1e-7),m,5); print('Deckung',round(cc,5),'Abbildung',M.round(4).tolist())
W=cv2.warpAffine(a,M,(w,h),flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REPLICATE); ok=cv2.warpAffine((a[...,3]>127).astype(np.uint8)*255,M,(w,h),flags=cv2.INTER_NEAREST|cv2.WARP_INVERSE_MAP)>127
L=lambda x:cv2.cvtColor(x[...,:3].astype(np.float32)/255,cv2.COLOR_BGR2LAB); la,lb=L(W),L(b); y,x=np.mgrid[-1:1:h*1j,-1:1:w*1j]; B=np.stack([x*0+1,x,y,x*x,x*y,y*y],-1).astype(np.float32); D=lb-la; s=ok&(b[...,3]>127); c=np.zeros((6,3)); c[0]=np.median(D[s],0); r0=20
for _ in range(7): r=np.sqrt(((D-B@c)**2).sum(2)); q=s&(r<r0); r0=max(4,r0*.6); c=np.linalg.lstsq(B[q][::7],D[q][::7],rcond=None)[0]
N=la+(B@c).astype(np.float32); r=np.sqrt(((lb-N)**2).sum(2)); print('Rest oben (sauberer Bereich) Median/95 %',np.percentile(r[:int(.28*h)][ok[:int(.28*h)]],(50,95)).round(2),'| verschmierter Bereich Median/95 %',np.percentile(r[int(.32*h):int(.5*h),:int(.5*w)][ok[int(.32*h):int(.5*h),:int(.5*w)]],(50,95)).round(2))
k=cv2.GaussianBlur((cv2.GaussianBlur(r,(0,0),2)>3.2).astype(np.float32),(0,0),4)>.08; k&=ok; u=np.clip(cv2.GaussianBlur(k.astype(np.float32),(0,0),2)*1.3,0,1)*ok; n=cv2.cvtColor((lb*(1-u[...,None])+N*u[...,None]).astype(np.float32),cv2.COLOR_LAB2BGR); al=np.where(ok,255,b[...,3]).astype(np.uint8); al=np.where(ok|((b[...,3]>127)&(np.arange(h)[:,None]<.0*h)),255,np.where(ok,255,0)).astype(np.uint8) if False else np.where(ok,255,0).astype(np.uint8)
aus=np.dstack([(n*255+.5).clip(0,255).astype(np.uint8),al]); cv2.imwrite(z,aus); print('ersetzt',round(100*k.mean(),1),'% der Flaeche; gueltig',round(100*(al>127).mean(),1),'%')
v=lambda x:cv2.resize((x[...,:3]*(.35+.65*(x[...,3:]>127))).astype(np.uint8),(360,640),interpolation=cv2.INTER_AREA); cv2.imwrite('loop/wand2.jpg',np.hstack([v(b),v(aus),v(W),cv2.cvtColor((cv2.resize(r,(360,640))*12).clip(0,255).astype(np.uint8),cv2.COLOR_GRAY2BGR)]),[1,90])
