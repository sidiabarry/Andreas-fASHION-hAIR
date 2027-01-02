# Fluegel des Schmetterlings (Farbe mit Alpha, Hoehe) und Zifferblatt der Wanduhr
import numpy as np,cv2; from vorlagen import *
n=1400; rg=np.random.default_rng(8)
def bez(P,m=60):
    o=[]; 
    for a,b,c,d in P: u=np.linspace(0,1,m)[:,None]; a,b,c,d=map(np.float64,(a,b,c,d)); o+=list((1-u)**3*a+3*(1-u)**2*u*b+3*(1-u)*u*u*c+u**3*d)
    return np.array(o)
def px(p): return np.stack([60+p[...,0]*(n-120)/1.06,n-60-(p[...,1]-LO)*(n-120)/1.06],-1)
def fluegel(name,umr,wurzel,rand,zelle,adern,lo):
    global LO; LO=lo; m=np.zeros((n,n),np.uint8); U=px(umr); cv2.fillPoly(m,[np.int32(U*16)],255,cv2.LINE_AA,4); inn=cv2.distanceTransform((m>127).astype(np.uint8),cv2.DIST_L2,5); y,x=np.mgrid[:n,:n].astype(np.float32); w=px(np.float64(wurzel)); r=np.hypot(x-w[0],y-w[1])/(n*.95)
    noise=sum(cv2.resize(rg.normal(size=(k,k)).astype(np.float32),(n,n),interpolation=cv2.INTER_CUBIC)*a for k,a in((9,.5),(40,.25),(200,.2),(700,.25)))
    a_,b_,c_=np.float32([168,84,14]),np.float32([226,140,34]),np.float32([246,196,92]); u=np.clip(r*1.25+noise*.05,0,1)[...,None]; f=np.where(u<.5,a_+(b_-a_)*u*2,b_+(c_-b_)*(u-.5)*2)
    dk=np.zeros((n,n),np.float32)                                                     # dunkle Zeichnung: Adern, Zelle, Saum
    def zug(p,d0,d1):
        q=px(p)
        for i in range(len(q)-1): cv2.line(dk,tuple(int(v*16) for v in q[i]),tuple(int(v*16) for v in q[i+1]),1.,max(1,int(round(d0+(d1-d0)*i/len(q)))),cv2.LINE_AA,4)
    Z=bez(zelle); zug(Z,15,11)
    for a,b,c,d in adern: zug(bez([(a,b,c,d)]),9,17)
    dv=cv2.GaussianBlur(dk,(0,0),2.2); sa=np.clip(1-(inn-rand*(1+.18*np.sin(np.arctan2(y-w[1],x-w[0])*34)))/16,0,1); wz=np.clip(1-r/.13,0,1)*.9; D=np.clip(np.maximum(np.maximum(dv*1.15,sa),wz),0,1)[...,None]; f=f*(1-D)+np.float32([26,15,9])*(1+.5*noise[...,None]*.5)*D
    q=px(umr); s=np.r_[0,np.cumsum(np.hypot(*np.diff(q,axis=0).T))]; N=np.gradient(q,axis=0); N/=np.linalg.norm(N,axis=1)[:,None]+1e-9; N=np.stack([N[:,1],-N[:,0]],1)
    for ab,gr,ver,st in ((rand*.34,10,0,54),(rand*.72,14,27,54)):                       # zwei Reihen heller Randpunkte
        for l in np.arange(ver,s[-1],st):
            i=int(np.searchsorted(s,l)); i=min(i,len(q)-1); p=q[i]+N[i]*ab; 
            if inn[int(np.clip(p[1],0,n-1)),int(np.clip(p[0],0,n-1))]<ab*.6: p=q[i]-N[i]*ab
            if np.hypot(*(p-w))<n*.52 or not (0<p[0]<n and 0<p[1]<n) or m[int(p[1]),int(p[0])]<200: continue
            t=np.zeros((n,n),np.float32); g=gr*rg.uniform(.75,1.15); cv2.ellipse(t,(int(p[0]),int(p[1])),(int(g),int(g*.78)),rg.uniform(0,180),0,360,1.,-1,cv2.LINE_AA); t=cv2.GaussianBlur(t,(0,0),1.6)[...,None]; f=f*(1-t)+np.float32([250,238,210])*t
    f*=(1+.05*noise)[...,None]; A=cv2.GaussianBlur(m,(0,0),1.2); cv2.imwrite(f'{name}.png',np.dstack([f[...,::-1].clip(0,255),A]).astype(np.uint8)); h=.5+.5*dv+.06*noise; cv2.imwrite(f'{name}-h.png',(h.clip(0,1)*255).astype(np.uint8)); return f,A
v=bez([((0,.02),(.16,.30),(.48,.70),(.86,.84)),((.86,.84),(.97,.88),(1.03,.84),(1.0,.74)),((1.0,.74),(.93,.58),(.86,.42),(.84,.24)),((.84,.24),(.83,.12),(.74,.06),(.62,.05)),((.62,.05),(.38,.03),(.14,.0),(0,.02))])
V=fluegel('fl-v',v,(0,.03),60,[((.03,.05),(.18,.24),(.34,.44),(.50,.54)),((.50,.54),(.53,.46),(.52,.38),(.47,.30)),((.47,.30),(.30,.20),(.14,.10),(.03,.05))],[((.50,.54),(.64,.66),(.78,.76),(.92,.82)),((.51,.50),(.68,.60),(.86,.70),(.99,.73)),((.52,.44),(.68,.50),(.82,.56),(.94,.59)),((.52,.38),(.66,.41),(.78,.43),(.89,.44)),((.49,.33),(.62,.32),(.74,.30),(.85,.28)),((.40,.25),(.54,.22),(.68,.17),(.80,.13)),((.10,.06),(.28,.09),(.46,.08),(.64,.06)),((.03,.05),(.2,.32),(.48,.66),(.84,.82))],-.08)
h=bez([((0,.0),(.18,.10),(.46,.14),(.64,.06)),((.64,.06),(.78,0),(.82,-.16),(.76,-.30)),((.76,-.30),(.70,-.46),(.62,-.54),(.52,-.64)),((.52,-.64),(.42,-.74),(.26,-.78),(.18,-.68)),((.18,-.68),(.10,-.52),(.02,-.26),(0,.0))])
Hf=fluegel('fl-h',h,(0,-.02),62,[((.03,-.03),(.14,.02),(.28,.02),(.38,-.04)),((.38,-.04),(.40,-.12),(.38,-.20),(.32,-.26)),((.32,-.26),(.20,-.20),(.10,-.12),(.03,-.03))],[((.36,.0),(.48,.04),(.58,.04),(.68,.01)),((.39,-.08),(.54,-.10),(.66,-.14),(.78,-.18)),((.38,-.16),(.50,-.22),(.60,-.30),(.70,-.40)),((.35,-.23),(.44,-.34),(.50,-.44),(.56,-.58)),((.30,-.25),(.34,-.40),(.38,-.54),(.40,-.70)),((.20,-.18),(.22,-.36),(.24,-.52),(.26,-.72)),((.08,-.08),(.10,-.28),(.13,-.46),(.17,-.64))],-.86)
# Zifferblatt 1..12
n=2048; f=(n,n); c=n/2; b=np.ones((n,n,3),np.float32)*ELF+np.random.default_rng(1).normal(0,1.1,(n,n,1)); im=Image.new('L',(n,n),0); d=ImageDraw.Draw(im)
for i in range(60):
    a=np.radians(i*6); g=i%5==0; r0,r1=(.775,.83) if g else (.805,.83); d.line([(c+c*r0*np.sin(a),c-c*r0*np.cos(a)),(c+c*r1*np.sin(a),c-c*r1*np.cos(a))],255,15 if g else 6)
for r in (.838,.955): d.ellipse([c-c*r,c-c*r,c+c*r,c+c*r],outline=255,width=5)
m=np.asarray(im,np.float32)/255
for i in range(1,13): a=np.radians(i*30); m=np.maximum(m,text(f,str(i),G(250),c+c*.625*np.sin(a),c-c*.625*np.cos(a)))
b=misch(b,m,SCHW); b=misch(b,phx(f,c,c-c*.30,250),GO); cv2.imwrite('blatt12.png',b[...,::-1].clip(0,255))
def auf(F,A,bg=205): a=(A/255)[...,None]; return F.clip(0,255)*a+bg*(1-a)
cv2.imwrite('vorlagen2.jpg',cv2.resize(np.hstack([auf(*V)[...,::-1],auf(*Hf)[...,::-1],cv2.resize(b[...,::-1],(1400,1400))]).clip(0,255).astype(np.uint8),None,fx=.45,fy=.45,interpolation=cv2.INTER_AREA),[1,90])
