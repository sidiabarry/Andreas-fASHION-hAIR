"""„Eine Revolution": ein goldener Falter umkreist ihren Kopf (hinter ihr, vor ihr), landet bei „Butterfly" auf der Tresse, fliegt „von oben nach unten" am Haar entlang"""
from gemein import *
T_=json.load(open(f'{ort.PLAN}/revolution-ton.json')); D=T_['dauer']; N=round(D*30); F=round(5.3*D)/D
A=spur('revolution',5.55,8.16,(.55,.515)); B_=spur('revolution',14.68,N/30,(.405,.585))
def kreis(t): p=math.radians(-62+200*t); return .60+.45*math.sin(p),1.065+.40*math.cos(p),.72+.66*math.cos(p)                  # vorn tief vor der Brust, hinten ueber dem Haar: nie durchs Gesicht
def ort(t):
    """(x,y,z,sitzt)"""
    if t<2.75: return (*kreis(t),0)
    if t<5.52: a=kreis(2.75); return (*bahn([(2.75,*a),(3.25,.42,.42,.25),(3.9,.25,.34,.18),(4.7,.27,.40,.16),(5.6,.22,.33,.16)],t),0)
    if t<8.2:
        p=A(t); l=W(c(t,6.75,7.22)); a=bahn([(5.3,-.25,.35,.9),(5.9,.22,.42,.9),(6.45,.62,.50,.9),(6.85,.86,.70,.9),(7.25,.80,1.02,.9)],t); q=welt(p[0]+.05,p[1]+.215,.9); return mix(a[0],q[0],l),mix(a[1],q[1],l),.9,W(c(t,6.95,7.28))
    if t<12.9: a=bahn([(8.2,-.2,.95,.3),(8.7,.18,.62,.3),(9.3,.62,.40,.25),(9.9,1.05,.52,.25),(10.4,1.45,.45,.3)],t); return (*a,0)
    if t<14.66: a=bahn([(12.85,1.35,.30,.95),(13.1,1.02,.38,.95),(13.4,.80,.55,.95),(13.9,.72,1.02,.95),(14.3,.80,1.50,.95),(14.8,.98,2.15,.95)],t); return (*a,0)
    p=B_(t); l=W(c(t,15.95,16.75)); a=kreis(t-D); q=welt(p[0]-.085,p[1]-.012,.95); return mix(q[0],a[0],l),mix(q[1],a[1],l)-.10*math.sin(math.pi*l),mix(.95,a[2],l),1-W(c(t,15.9,16.15))
def falter(t):
    e=.02; ta=max(0,t-e) if t<e else t-e; tb=t+e
    if t>N/30-2*e: tb=t; ta=t-2*e
    p,a,b=ort(t),ort(ta),ort(tb); v=np.array([b[0]-a[0],-(b[1]-a[1]),(b[2]-a[2])*.8]); v/=np.linalg.norm(v)+1e-9; s=p[3]; h=v*(1-s)+np.array([.10,.90,-.42 if t<9 else -.25])*s; h[1]+=.25*(1-s); h/=np.linalg.norm(h); o=np.array([0,.80,.60])*(1-s)+np.array([0,.35,.94])*s; o-=h*(o@h); o/=np.linalg.norm(o)
    w=2*math.pi*F*t; flug=27+46*math.sin(w); ruhe=24+26*math.sin(2*math.pi*.62*(t-7.28)-.9); hub=.016*math.cos(w)*(1-s); return dict(x=p[0],y=p[1]+hub,z=p[2],h=list(h),o=list(o),schlag=flug*(1-s)+ruhe*s,weit=6*(1-s),mass=.80 if t<14.6 else mix(.64,.80,W(c(t,15.95,16.75))))
VORN=lambda t:(t<2.75 and ort(t)[2]>.72) or 5.5<t<8.2 or 12.8<t
if __name__=='__main__':
    auftrag('revolution',dict(falter=(falter,[(0,8.18),(8.2,10.35),(12.9,D)],[0,0,1152,2048])),N)
    V=[VORN(n/30) for n in range(N)]; I=[]; a=0
    for n in range(1,N+1):
        if n==N or V[n]!=V[a]: I.append((a/30,n/30,V[a])); a=n
    json.dump(I,open('revolution-ebenen.json','w')); print(I)
