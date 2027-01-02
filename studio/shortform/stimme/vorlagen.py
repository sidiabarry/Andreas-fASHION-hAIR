# Zifferblatt, Spielkarte (Farbe + Goldmaske), Siegel (Hoehenbild). Alles selbst gezeichnet; Phoenix = Logo des Shops
import re,numpy as np,cv2
from PIL import Image,ImageDraw,ImageFont
import ort,os; os.chdir(ort.BL); S=ort.PLATZ+'/'; G=lambda n:ImageFont.truetype(S+'public/schrift/gerade.ttf',n); K=lambda n:ImageFont.truetype(S+'public/schrift/kursiv.ttf',n)
def phoenix():
    d=re.search(r"PHOENIX = '([^']+)'",open(S+'src/lib/phoenixPath.ts').read())[1]; T=re.findall(r'[MCLZz]|-?[\d.]+',d); P=[]; c=[]; i=0; p=None; k=None
    while i<len(T):
        if T[i].isalpha(): k=T[i]; i+=1
        if k in 'Zz': P.append(c); c=[]; continue
        if k=='M':
            if c: P.append(c)
            p=np.array([float(T[i]),float(T[i+1])]); i+=2; c=[p]; k='L'; continue
        if k=='L': p=np.array([float(T[i]),float(T[i+1])]); i+=2; c.append(p); continue
        q=np.array([float(x) for x in T[i:i+6]]).reshape(3,2); i+=6; u=np.linspace(0,1,14)[1:,None]; c+=list((1-u)**3*p+3*(1-u)**2*u*q[0]+3*(1-u)*u*u*q[1]+u**3*q[2]); p=q[2]
    return P+([c] if c else [])
PH=phoenix(); A=np.vstack([np.array(c) for c in PH]); lo,hi=A.min(0),A.max(0)
def phx(form,cx,cy,hoehe):
    m=np.zeros(form,np.uint8); k=hoehe/(hi[1]-lo[1]); cv2.fillPoly(m,[np.int32(((np.array(c)-(lo+hi)/2)*k+(cx,cy))*16) for c in PH],255,cv2.LINE_AA,4); return m.astype(np.float32)/255
def text(form,s,F,x,y,anker='mm'): im=Image.new('L',form[::-1],0); ImageDraw.Draw(im).text((x,y),s,255,F,anchor=anker); return np.asarray(im,np.float32)/255
def bogen(form,s,F,cx,cy,r,mitte,sperr=0,innen=False):
    """Schrift auf dem Kreis; mitte in Grad (0 = oben, im Uhrzeigersinn)"""
    m=np.zeros(form,np.float32); w=[F.getlength(c)+sperr for c in s]; a=-sum(w)/2
    for c,b in zip(s,w):
        phi=(mitte+np.degrees((a+b/2)/r)*(-1 if innen else 1)); a+=b; h=int(F.size*2); im=Image.new('L',(h,h),0); ImageDraw.Draw(im).text((h/2,h/2),c,255,F,anchor='mm'); x,y=cx+r*np.sin(np.radians(phi)),cy-r*np.cos(np.radians(phi)); M=cv2.getRotationMatrix2D((h/2,h/2),-(phi+(180 if innen else 0)),1); M[:,2]+=(x-h/2,y-h/2); m=np.maximum(m,cv2.warpAffine(np.asarray(im,np.float32)/255,M,form[::-1],flags=cv2.INTER_CUBIC))
    return np.clip(m,0,1)
def misch(b,m,f): return b*(1-m[...,None])+m[...,None]*np.float32(f)
def gold(m): return m
SCHW,ELF,GO=(28,24,20),(247,239,223),(176,128,52)
def siegel(unten,gr,sperr,aus):
    """Relief des Siegels, Hoehe 0..1: Mulde, Schriftkranz, Phoenix. Oben steht immer ECHTHAAR, unten der Zusatz"""
    n=2048; f=(n,n); c=n/2; h=np.zeros(f,np.float32)+.25; im=Image.new('L',(n,n),0); d=ImageDraw.Draw(im)
    for rr,w in ((.935,16),(.63,12)): d.ellipse([c-c*rr,c-c*rr,c+c*rr,c+c*rr],outline=255,width=w)
    m=np.maximum(np.asarray(im,np.float32)/255,phx(f,c,c,700)); m=np.maximum(m,bogen(f,'ECHTHAAR',G(250),c,c,c*.785,0,26)); m=np.maximum(m,bogen(f,unten,G(gr),c,c,c*.785,180,sperr,True)); h=h+.75*cv2.GaussianBlur(m,(0,0),5); Image.fromarray((h.clip(0,1)*65535).astype(np.uint16)).save(aus); return h
if __name__=='__main__':
    # Zifferblatt
    n=2048; f=(n,n); c=n/2; b=np.ones((n,n,3),np.float32)*ELF; y,x=np.mgrid[:n,:n]; r=np.hypot(x-c,y-c)/c; b*=(1-.06*np.clip(r-.5,0,1))[...,None]; b+=np.random.default_rng(1).normal(0,1.1,(n,n,1))
    im=Image.new('L',(n,n),0); d=ImageDraw.Draw(im)
    for i in range(60):
        a=np.radians(i*6); g=i%5==0; r0,r1=(.845,.94) if g else (.895,.94); d.line([(c+c*r0*np.sin(a),c-c*r0*np.cos(a)),(c+c*r1*np.sin(a),c-c*r1*np.cos(a))],255,15 if g else 6)
    d.ellipse([c-c*.945,c-c*.945,c+c*.945,c+c*.945],outline=255,width=5); d.ellipse([c-c*.89,c-c*.89,c+c*.89,c+c*.89],outline=150,width=3); m=np.asarray(im,np.float32)/255
    for i in range(1,13): a=np.radians(i*30); m=np.maximum(m,text(f,str(i*5),G(196),c+c*.69*np.sin(a),c-c*.69*np.cos(a)))
    b=misch(b,m,SCHW); b=misch(b,phx(f,c,c-c*.33,300),GO)
    # kleine Minutenanzeige unten
    q=Image.new('L',(n,n),0); d=ImageDraw.Draw(q); sy=c+c*.33; sr=c*.215; d.ellipse([c-sr,sy-sr,c+sr,sy+sr],outline=255,width=6)
    for i in range(12): a=np.radians(i*30); d.line([(c+sr*.82*np.sin(a),sy-sr*.82*np.cos(a)),(c+sr*.96*np.sin(a),sy-sr*.96*np.cos(a))],255,7)
    m=np.asarray(q,np.float32)/255
    for i,t in enumerate('0123'): a=np.radians(i*90); m=np.maximum(m,text(f,t,G(78),c+sr*.6*np.sin(a),sy-sr*.6*np.cos(a)))
    b=misch(b,m,SCHW); cv2.imwrite('blatt.png',b[...,::-1].clip(0,255))
    # Karte: Vorderseite
    H,W=2100,1500; f=(H,W); b=np.ones((H,W,3),np.float32)*(250,244,231)+np.random.default_rng(2).normal(0,1.2,(H,W,1)); go=np.zeros(f,np.float32); im=Image.new('L',(W,H),0); d=ImageDraw.Draw(im)
    d.rounded_rectangle([70,70,W-70,H-70],60,outline=255,width=9); d.rounded_rectangle([96,96,W-96,H-96],44,outline=255,width=3); go=np.asarray(im,np.float32)/255
    # Clip-in: Tresse mit drei Clips, Haar faellt
    im=Image.new('L',(W,H),0); d=ImageDraw.Draw(im); x0,x1,ty=330,1170,610; rng=np.random.default_rng(5)
    for i in range(74):
        u=i/73; xs=x0+18+u*(x1-x0-36); s=(u-.5); t=np.linspace(0,1,60); le=760+30*np.sin(i*2.1)+18*rng.normal(); px=xs+s*120*t**1.5+26*np.sin(t*5.2+i*.07)*t; d.line([(a,ty+34+le*e) for a,e in zip(px,t)],255,4 if i%3 else 7)
    d.rounded_rectangle([x0,ty-22,x1,ty+34],14,outline=255,width=8)
    for cx in (470,750,1030):
        d.rounded_rectangle([cx-92,ty-96,cx+92,ty-20],22,outline=255,width=8); [d.line([(cx-72+j*16,ty-62),(cx-72+j*16,ty-28)],255,6) for j in range(10)]; d.line([(cx-80,ty-66),(cx+80,ty-66)],255,6)
    go=np.maximum(go,np.asarray(im,np.float32)/255)
    sch=text(f,'Joker',K(330),W/2,1690); ec=text(f,'J',G(190),205,235); ec2=cv2.rotate(ec,cv2.ROTATE_180); ph=phx(f,205,395,110); go=np.maximum(go,np.maximum(ph,cv2.rotate(ph,cv2.ROTATE_180)))
    b=misch(b,np.maximum(sch,np.maximum(ec,ec2)),SCHW); b=misch(b,go,GO); cv2.imwrite('karte-v.png',b[...,::-1].clip(0,255)); cv2.imwrite('karte-v-gold.png',go*255)
    # Rueckseite: schwarz, Phoenix im Rautenmuster
    b=np.ones((H,W,3),np.float32)*(22,18,16); im=Image.new('L',(W,H),0); d=ImageDraw.Draw(im)
    for k in range(-H,W+H,92): d.line([(k,120),(k+H,120+H)],140,3); d.line([(k,120),(k-H,120+H)],140,3)
    m=np.asarray(im,np.float32)/255; yy,xx=np.mgrid[:H,:W]; in_=((xx>130)&(xx<W-130)&(yy>130)&(yy<H-130)); mr=np.hypot(xx-W/2,yy-H/2); m=m*in_*np.clip((mr-430)/40,0,1); im=Image.new('L',(W,H),0); d=ImageDraw.Draw(im); d.rounded_rectangle([70,70,W-70,H-70],60,outline=255,width=10); d.rounded_rectangle([112,112,W-112,H-112],40,outline=255,width=4); d.ellipse([W/2-420,H/2-420,W/2+420,H/2+420],outline=255,width=10); go=np.maximum(np.maximum(m,np.asarray(im,np.float32)/255),phx(f,W/2,H/2,520)); b=misch(b,go,GO); cv2.imwrite('karte-h.png',b[...,::-1].clip(0,255)); cv2.imwrite('karte-h-gold.png',go*255)
    siegel('PREMIUM-QUALITÄT',150,14,'siegel-h.png'); h=siegel('ANDREA’S FASHION HAIR',136,12,'siegel-marke-h.png')
    z=lambda p,s:cv2.resize(cv2.imread(p),s); cv2.imwrite('vorlagen.jpg',np.hstack([z('blatt.png',(900,900)),cv2.copyMakeBorder(z('karte-v.png',(620,868)),16,16,8,8,0),cv2.copyMakeBorder(z('karte-h.png',(620,868)),16,16,8,8,0),cv2.resize((h.clip(0,1)*255).astype(np.uint8),(900,900))[...,None].repeat(3,2)]),[1,88])
