# Gravur des Messingschilds: Vorder- und Rueckseite (Hoehe 0..1, 1 = vertieft und geschwaerzt)
from vorlagen import *
H_,W_=820,1900
def seite(name,z1,z2):
    f=(H_,W_); im=Image.new('L',(W_,H_),0); d=ImageDraw.Draw(im); d.rounded_rectangle([52,52,W_-52,H_-52],70,outline=255,width=9); d.rounded_rectangle([78,78,W_-78,H_-78],54,outline=255,width=4); m=np.asarray(im,np.float32)/255
    m=np.maximum(m,text(f,z1,K(300),W_/2,H_*.44)); q=G(92); b=sum(q.getlength(c)+20 for c in z2); x=W_/2-b/2; im=Image.new('L',(W_,H_),0); d=ImageDraw.Draw(im)
    for c in z2: d.text((x,H_*.77),c,255,q,anchor='lm'); x+=q.getlength(c)+20
    d.line([(W_/2-b/2-190,H_*.77),(W_/2-b/2-50,H_*.77)],255,5); d.line([(W_/2+b/2+30,H_*.77),(W_/2+b/2+170,H_*.77)],255,5); m=np.maximum(m,np.asarray(im,np.float32)/255); cv2.imwrite(name,(cv2.GaussianBlur(m,(0,0),1.6)*255).astype(np.uint8)); return m
a=seite('schild-v.png','Genius Weft','SEHR STARK'); b=seite('schild-h.png','Selbst gemacht','IN MEINEM ATELIER'); cv2.imwrite('vorlagen3.jpg',(255-cv2.resize(np.hstack([a,b]),None,fx=.4,fy=.4)*255).astype(np.uint8))
