"""titelbild.py <film.mp4> <sekunde> <bild.jpg>: Titelbild zum Hochladen.
Im Profil zeigen Instagram und TikTok nur die mittleren 3:4 (Hoehe 240 bis 1680), unsere Schrift steht an der Wand darueber. Darum rutscht das unveraenderte Filmbild um 240 nach unten.
Darueber sitzt die Kopfleiste mit dem Logo; man sieht sie nur, wo das ganze Hochformat steht (Reels-Reiter, Pinterest)."""
import os,sys; f,s,z=os.path.abspath(sys.argv[1]),float(sys.argv[2]),os.path.abspath(sys.argv[3])
from vorlagen import *
V=cv2.VideoCapture(f); V.set(cv2.CAP_PROP_POS_FRAMES,round(s*30)); b=V.read()[1][...,::-1].astype(np.float32); h,w=240,1080
k=np.linspace((22,18,15),(33,27,22),h)[:,None].repeat(w,1).astype(np.float32); au=np.linspace((233,196,124),(158,112,46),h)[:,None].repeat(w,1)
F=G(35); t='ANDREA’S FASHION HAIR'; sp=7; x=(w-sum(F.getlength(c)+sp for c in t)+sp)/2; m=phx((h,w),w/2,92,112)
for c in t: m=np.maximum(m,text((h,w),c,F,x,190,'lm')); x+=F.getlength(c)+sp
m[-3:]=1; k=k*(1-m[...,None])+au*m[...,None]
cv2.imwrite(z,np.vstack([k,b[:1920-h]])[...,::-1].clip(0,255).astype(np.uint8),[1,95])
