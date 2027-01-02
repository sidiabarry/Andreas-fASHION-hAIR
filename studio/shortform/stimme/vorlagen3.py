# Gravur des Messingschilds: Vorder- und Rueckseite (Hoehe 0..1, 1 = vertieft und geschwaerzt). Zwei Zeilen in gleicher Groesse: auf dem Handy liest niemand eine Kleinzeile
from vorlagen import *
H_,W_=1074,1900
def seite(name,z1,z2,gr):
    im=Image.new('L',(W_,H_),0); d=ImageDraw.Draw(im); d.rounded_rectangle([52,52,W_-52,H_-52],70,outline=255,width=9); d.rounded_rectangle([78,78,W_-78,H_-78],54,outline=255,width=4); m=np.asarray(im,np.float32)/255
    for z,y in ((z1,.325),(z2,.665)): m=np.maximum(m,text((H_,W_),z,K(gr),W_/2,H_*y)); print(z,round(K(gr).getlength(z)),'von',W_)
    cv2.imwrite(name,(cv2.GaussianBlur(m,(0,0),1.6)*255).astype(np.uint8)); return m
a=seite('schild-v.png','Genius Weft','sehr stark',370); b=seite('schild-h.png','Selbst','gemacht',430); cv2.imwrite('vorlagen3.jpg',(255-cv2.resize(np.hstack([a,b]),None,fx=.4,fy=.4)*255).astype(np.uint8))
