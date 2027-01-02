"""„Wunderbar, oder?": ein Magnolienzweig waechst an ihrer Wand und blueht mit jedem Lob weiter auf. Das erste Bild zeigt volle Bluete; waehrend „Schauen Sie mal" laeuft die Zeit rueckwaerts bis auf eine Knospe, am Schluss ist wieder alles offen"""
from gemein import *
T_=json.load(open(f'{ort.PLAN}/wunderbar-ton.json')); D=T_['dauer']; N=round(D*30); wort=lambda w,k=0:[x for x in T_['worte'] if x[0]==w][k][1]
AST=[[1.42,.0,.05],[1.18,.115,.07],[.98,.205,.09],[.76,.262,.10],[.53,.250,.10],[.31,.285,.11],[.12,.245,.11],[-.06,.275,.10]]
BL=[dict(s=.270,ort=[.905,.330,.20],achse=[-.28,.22,.93],achse0=[-.46,.78,.42],l=.165,saat=3),        # die erste: dreht sich beim Oeffnen zur Zuschauerin
    dict(s=.535,ort=[.600,.185,.15],achse=[-.12,.80,.58],achse0=[-.05,.97,.20],l=.125,saat=4),
    dict(s=.700,ort=[.385,.365,.19],achse=[.22,.02,.97],achse0=[.30,.80,.50],l=.145,saat=5),
    dict(s=.860,ort=[.165,.175,.15],achse=[-.30,.74,.60],achse0=[-.20,.95,.25],l=.125,saat=6),
    dict(s=.985,ort=[.030,.385,.18],achse=[.40,-.10,.91],achse0=[.10,.75,.60],l=.130,saat=7),
    dict(s=.420,ort=[.775,.165,.13],achse=[.22,.92,.30],l=.095,saat=8), dict(s=.800,ort=[.265,.200,.12],achse=[.25,.93,.28],l=.085,saat=9)]
WU,OD,EC,PR,A1,PE,A2,SP,U1,U2,U3,U4,U5=wort('wunderbar'),wort('oder'),wort('echthaar'),wort('premium'),wort('also'),wort('perfekt'),wort('also',1),wort('spektakulär'),wort('unsere'),wort('teile'),wort('sind'),wort('alle'),wort('so')
VOLL=[1,1,1,1,1,.52,.44]; h=lambda t,a,d:W(c(t,a,a+d))
# je Bluete: [(Zeit, Dauer, Ziel), ...]; dazwischen bleibt sie stehen
WEG_=[[(.02,.62,.40),(WU-.06,.62,.80),(OD,.35,.86),(PE-.02,.50,.95),(SP,.5,.97),(U1,.40,1)],
      [(.05,.42,.0),(PR-.06,.85,.74),(PE,.5,.84),(SP,.5,.90),(U2,.40,1)],
      [(.03,.40,.0),(PE-.06,.62,.84),(SP,.5,.90),(U3,.40,1)],
      [(.00,.36,.0),(SP-.06,.62,.80),(U4,.36,1)],
      [(.00,.32,.0),(SP+.08,.62,.80),(U4+.12,.36,1)],
      [(.06,.45,.0),(PR+.10,.8,.22),(SP,.6,.42),(U5-.20,.35,.52)],
      [(.02,.38,.0),(SP+.02,.6,.34),(U5-.20,.35,.44)]]
EIN=[(A1-.02,.045),(A2-.02,.075)]                                                       # vor dem naechsten Lob holt der Zweig Luft
def offen(i,t):
    o=VOLL[i]
    for a,d,z in WEG_[i]: o=mix(o,z,h(t,a,d))
    for a,k in EIN: o-=k*min(1,o*1.5)*(W(c(t,a,a+.24))-W(c(t,a+.30,a+.52)))
    return max(0,o)
def wuchs(t): return 1-.700*h(t,.03,.60)+.300*h(t,PR-.22,.80)+.165*h(t,PE-.34,.62)+.235*h(t,SP-.36,.62)
def last(t): return .030-.030*h(t,.05,.6)+.007*h(t,PR+.2,.7)+.010*h(t,PE+.1,.6)+.013*h(t,SP+.15,.6)+.0035*math.sin(2*math.pi*3*t/D+.6)          # die Blueten ziehen den Zweig nach unten
rg=np.random.default_rng(3); PHI=rg.uniform(0,6.28,(7,4)); STOSS=[[(OD,7.5),(PE,3),(U1,5.5)],[(U2,5.5),(SP,3)],[(SP,3),(U3,5.5)],[(U4,5.5)],[(U4+.12,5)],[],[]]
def nick(i,t):
    """Nicken in Grad: ruhiges Wiegen (ganze Schwingungen je Schleife), Zittern wie im Zeitraffer, solange sie aufgeht, und ein Nicken auf ihr Wort"""
    r=abs(offen(i,(t+.03)%D)-offen(i,(t-.03)%D))/.06; z=min(1.,r*.55); x=1.5*math.sin(2*math.pi*(2+i%2)*t/D+PHI[i,0])+2.3*z*math.sin(2*math.pi*5.3*t+PHI[i,1]); y=1.5*math.sin(2*math.pi*(3-i%2)*t/D+PHI[i,2])+2.3*z*math.sin(2*math.pi*4.6*t+PHI[i,3])
    for a,k in STOSS[i]+[(U5,3.5)]:
        for d in (0,D): u=t+d-a; x+=k*math.sin(2*math.pi*1.9*u)*math.exp(-3.6*u) if 0<u<3 else 0
    return x,y
def zweig(t): return dict(x=0.,y=0.,z=.17,g=wuchs(t),w=last(t),o=[offen(i,t) for i in range(7)],nick=[v for i in range(7) for v in nick(i,t)])
def siegel(t):
    """landet auf „Echthaar" links oben an der Wand, bleibt bis zum Schnitt auf „perfekt" """
    a=EC-.03; x,y=welt(.262,.290,.06); r=dict(x=x,y=y,z=.06,mass=.94,kipp=-3,dreh=5,roll=-9); u=c(t,a-.10,a+.04)
    if u<1: return dict(x=mix(x+.05,x,u),y=mix(y+.12,y,u),z=mix(1.15,.06,u**1.6),mass=mix(1.45,.94,u),kipp=mix(-34,-3,u),dreh=mix(30,5,u),roll=mix(-50,-9,u))
    s=t-a-.04; w=math.sin(11*s)*math.exp(-3.2*s); return {**r,'kipp':-3+5*w,'dreh':5-4*w,**({'streif':round(-1+2*c(s,.25,1.0),3)} if .25<s<1.0 else {})}
# lose Blaetter: loesen sich bei „spektakulär" und schweben vor dem Haar herab; am Anfang der Schleife laeuft die Zeit zurueck, sie fliegen wieder in die Blueten. Wege im Bild gedacht, nie vor ihrem Gesicht
BLATT=[[.118,11],[.104,12],[.124,13],[.098,14],[.110,15],[.118,16],[.100,17]]; QUELLE=[0,1,0,1,0,1,5]; HEIM=[.50,.30,.43,.37,.54,.34,.42]; EILE=[1.6,1.1,1.9,1.5,1.3,2.1,1.7]
AB=np.array([.02,.06,.24,.12,.42,.46,.34])+SP; X1=[.97,.66,.84,.72,1.07,.78,.90]; Y1=[1.74,1.92,1.70,1.68,1.74,2.02,1.84]; ZE=[1.15,1.55,.95,1.75,1.35,1.05,1.9]; RG=np.random.default_rng(21); PB=RG.uniform(0,6.28,(7,3)); FQ=RG.uniform(.36,.50,7)
def bahn_(i,u):
    """Ort im Bild, Tiefe und Drehung, u Sekunden nach dem Loesen"""
    T=D-AB[i]; x0,y0,z0=BL[QUELLE[i]]['ort']; f=lambda u:u-(1-math.exp(-2.0*u))/2.0; s=min(1,u/T); q=2*math.pi*FQ[i]*u+PB[i,0]; an=min(1,u*1.3)
    x=x0+(X1[i]-x0)*s*s*(3-2*s)+.050*an*(math.sin(q)-math.sin(2*math.pi*FQ[i]*T+PB[i,0])*s); y=y0+(Y1[i]-y0)*f(u)/f(T)-.018*an*math.cos(2*q)*(1-s); z=z0+.10+(ZE[i]-z0-.10)*W(min(1,u/1.5))
    roll=math.radians(38*math.cos(q)+PB[i,1]*57); nei=math.radians(90-62*an+26*math.sin(q+.8)*an); gier=PB[i,2]+.9*u*(1 if i%2 else -1); return x,y,z,roll,nei,gier
def qmul(a,b): w,x,y,z=a; W_,X,Y,Z=b; return [w*W_-x*X-y*Y-z*Z,w*X+x*W_+y*Z-z*Y,w*Y-x*Z+y*W_+z*X,w*Z+x*Y-y*X+z*W_]
def blaetter(t):
    s=[]
    for i in range(7):
        u=t-AB[i] if t>=AB[i] else (D-AB[i])*(1-(t/HEIM[i])**EILE[i]) if t<HEIM[i] else -1
        if u<0: continue
        x,y,z,ro,ne,gi=bahn_(i,u); X,Y=welt(x,y,z); q=qmul(qmul([math.cos(ro/2),0,0,math.sin(ro/2)],[math.cos(ne/2),math.sin(ne/2),0,0]),[math.cos(gi/2),0,0,math.sin(gi/2)]); s+=[i,X,-Y,z,*q]
    return dict(x=0.,y=0.,z=1.2,s=s)
if __name__=='__main__':
    print({k:round(v,2) for k,v in dict(WU=WU,OD=OD,EC=EC,PR=PR,A1=A1,PE=PE,A2=A2,SP=SP,U1=U1,U5=U5,D=D).items()})
    auftrag('wunderbar',dict(magnolie=(zweig,[(0,D)],[0,0,1152,900])),N,24,ast=AST,dicke=.0135,blueten=BL,rauschen=.05,mindest=10)
    auftrag('wunderbar',dict(blaetter=(blaetter,[(0,.5),(SP+.02,D)],[0,0,1152,2048])),N,32,blaetter=BLATT,fokus=5.4,blende=3.6,rauschen=.06,mindest=10)
    auftrag('wunderbar',dict(siegel=(siegel,[(EC-.13,5.56)],[0,0,760,760])),N,relief='siegel-marke-h.png',streifx=.262,streify=.290,streifwatt=9)
