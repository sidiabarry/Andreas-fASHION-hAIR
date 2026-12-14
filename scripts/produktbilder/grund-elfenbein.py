# Reinweißen Studiogrund warm tönen: nur mit dem Rand verbundene, (fast) weiße Flächen; Haar, Puppe, Karten, Clips bleiben.
import sys, numpy as np, cv2
from PIL import Image
SRC='public/assets/products/'  # aus dem Repo-Wurzelverzeichnis aufrufen: python scripts/produktbilder/grund-elfenbein.py <Ausgabeordner> <Dateien…>
OUT=sys.argv[1]; names=sys.argv[2:]
TARGET=np.array([242,238,234],float)  # Mitte der warmen Extensions-Gründe (429–432: 240–244 / 235–242 / 231–240)
rng=np.random.default_rng(7)
def smooth(e0,e1,x):
    t=np.clip((x-e0)/(e1-e0),0,1); return t*t*(3-2*t)
for n in names:
    im=Image.open(SRC+n).convert('RGB'); a=np.asarray(im).astype(float)
    h,w,_=a.shape; L=a.min(2)
    seed=(L>=244).astype(np.uint8)
    cnt,lab=cv2.connectedComponents(seed,connectivity=8)
    border=np.unique(np.concatenate([lab[0],lab[-1],lab[:,0],lab[:,-1]])); border=border[border>0]
    region=np.isin(lab,border).astype(np.uint8)
    # kleine Inseln im Grund (Staub) schließen, dann für Haarkanten und weiche Schatten etwas erweitern
    region=cv2.morphologyEx(region,cv2.MORPH_CLOSE,np.ones((5,5),np.uint8))
    reg=cv2.dilate(region,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(15,15)))
    reg=cv2.GaussianBlur(reg.astype(float),(0,0),3)
    k=reg*smooth(214,250,L)  # Gewicht: nur helle Pixel nahe der Grundfläche
    mul=1+(TARGET/254.0-1)[None,None,:]*k[...,None]
    o=a*mul
    o+=rng.normal(0,0.55,(h,w,1))*k[...,None]  # feines Korn gegen Treppen in der Fläche
    o=np.clip(o,0,255).round().astype(np.uint8)
    Image.fromarray(o).save(OUT+'/'+n,'WEBP',quality=94,method=6)
    changed=(np.abs(o.astype(int)-a.astype(int)).max(2)>2)
    print(n,'Grundanteil',round(float(region.mean()),3),'geändert',round(float(changed.mean()),3),'max Gewicht im Innern (L<200)',round(float(k[L<200].max()),3) if (L<200).any() else '-')
