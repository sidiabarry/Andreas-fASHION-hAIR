"""„Fast jeden Wunsch": Pusteblume an der Wand. Auf „Wunsch" kommt die Boe, die Schirmchen schweben durch ihr Atelier, bei „ich mach das fuer euch" fliegen sie zurueck in die Blume: der Kreis schliesst sich"""
from gemein import *
T_=json.load(open(f'{ort.PLAN}/wunsch-ton.json')); D=T_['dauer']; N=round(D*30); wort=lambda w,k=0:[x for x in T_['worte'] if x[0]==w][k][1]
TB=wort('wunsch')+.02; TR=wort('ja',-1); TE=wort('euch')+.16                            # Boe, Beginn des Rueckflugs, letztes Schirmchen sitzt
M=150; MA=1.15; NABE=.122*MA; KOPF0,FUSS=np.array([.236,-.500]),np.array([.345,-1.555]); ZK=.16; rg=np.random.default_rng(12)
i_=np.arange(M)+.5; ct=1-2*i_/M; ph=i_*2*math.pi*2/(1+5**.5); R0=np.c_[np.sqrt(1-ct**2)*np.cos(ph),ct,np.sqrt(1-ct**2)*np.sin(ph)]+rg.normal(0,.045,(M,3)); R0/=np.linalg.norm(R0,axis=1)[:,None]
VORN=np.zeros(M,bool); v_=np.where((R0[:,2]>.35)&(R0[:,1]>-.5))[0]; VORN[rg.choice(v_,9,replace=False)]=True
FEST=(R0[:,1]<-.86)|((rg.random(M)<.10)&~VORN)                                          # einige bleiben sitzen, unter dem Stielansatz ist ohnehin keins
WEG=rg.random(M)<.66                                                                    # die meisten fliegen aus dem Bild und kommen zum Schluss zurueck
A=TB+.42*(R0[:,0]*.5+.5)+rg.random(M)*.30; spaet=(rg.random(M)<.16)&~VORN; A[spaet]=TB+1+rg.random(spaet.sum())*4.5; A[rg.choice(np.where(~FEST&~VORN)[0],3,replace=False)]=[.30,.85,1.35]; A[FEST]=99.
B=TR+.05+rg.random(M)*.75; DB=np.minimum(1.25,TE-B)
Z=np.c_[rg.uniform(.02,1.30,M),-rg.uniform(.06,1.05,M),rg.uniform(.08,.55,M)]
aus=np.c_[rg.uniform(1.45,2.3,M),-rg.uniform(-.75,.75,M),rg.uniform(.1,.6,M)]; oben=rg.random(M)<.3; aus[oben,0]=rg.uniform(.2,1.4,oben.sum()); aus[oben,1]=rg.uniform(.35,.9,oben.sum()); Z[WEG]=aus[WEG]
S_=np.array([[.13,1.52,1.5],[1.02,1.42,1.9],[.50,.17,1.1],[.94,.46,2.2],[1.07,.93,1.3],[.05,.98,2.0],[.74,1.84,1.6],[.66,.30,1.5],[.30,1.86,2.1]]); k_=(6-S_[:,2])/6      # im Bild gedacht: rundherum, nie vor ihrem Gesicht
Z[VORN]=np.c_[.576+(S_[:,0]-.576)*k_,-1.024-(S_[:,1]-1.024)*k_,S_[:,2]]
zu=lambda v,s:next(p[3]+s-p[1] for p in T_['teile'] if p[0]==v and p[1]-.1<=s<=p[2]+.1); SCHWUNG=[zu(2,80.74),zu(2,82.72),zu(2,85.0)]; KR=rg.uniform(.4,1.5,M); KR[VORN]*=.18                     # da wirft sie das Haar zur Seite: das gibt Wind
VD=np.c_[rg.normal(.030,.014,M),rg.normal(-.012,.012,M),np.zeros(M)]; VD[VORN]=np.c_[np.where(S_[:,0]>.5,.012,-.006),rg.normal(-.004,.006,9),np.zeros(9)]; WA=rg.uniform(.018,.045,(M,3))*[1,1,.5]; WF=rg.uniform(.10,.26,(M,3)); WP=rg.uniform(0,6.28,(M,3)); DRALL=rg.uniform(.16,.40,M)*np.where(rg.random(M)<.8,1,-1); SP=rg.uniform(0,6.28,M); SW=rg.normal(0,.7,M)
def ruck(t):
    """Neigung der Blume in Grad: wiegt sich (ganze Schwingungen je Schleife), Boe drueckt sie nach rechts, beim Andocken zittert sie nach"""
    w=1.3*math.sin(2*math.pi*3*t/D)+.5*math.sin(2*math.pi*7*t/D+1); u=max(0,t-TB+.06); w-=9.5*(1-math.exp(-9*u))*math.exp(-1.15*u)*math.cos(3.3*u); x=max(0,t-TE+.55); return w+1.6*math.sin(13*x)*math.exp(-3.0*x)*min(1,x*6)*(1-c(t,D-.25,D))
def kopf(t):
    a=math.radians(ruck(t)); d=KOPF0-FUSS; p=FUSS+np.array([d[0]*math.cos(a)-d[1]*math.sin(a),d[0]*math.sin(a)+d[1]*math.cos(a)]); return np.array([p[0],p[1],ZK]),a,math.radians(13*math.sin(2*math.pi*2*t/D))
Wv=lambda u:u*u*u*(u*(6*u-15)+10)
KOEPFE=((.19,.90,.27,.33),(.60,.92,.29,.34))                                             # ihr Kopf im Hook und am Schluss (Mitte, halbe Breite und Hoehe)
def im_kopf(p,k): f=6/(6-p[2]); x,y=.576+(p[0]-.576)*f,1.024+(-p[1]-1.024)*f; return max(0,1-((x-k[0])/k[2])**2-((y-k[1])/k[3])**2)
BOGEN=np.c_[DRALL,DRALL]
for i in np.where(VORN)[0]:
    h=np.r_[KOPF0+R0[i,:2]*NABE,ZK+R0[i,2]*NABE]; d=Z[i]-h; q=np.array([-d[1],d[0],0])
    for j,k in enumerate(KOEPFE): BOGEN[i,j]=min(np.arange(-.9,.95,.1),key=lambda a:sum(im_kopf(h+d*u+q*a*math.sin(math.pi*u),k) for u in np.linspace(.03,1,40))+.02*abs(a))
def lage(t):
    k,a,y=kopf(t); Rz=np.array([[math.cos(a),-math.sin(a),0],[math.sin(a),math.cos(a),0],[0,0,1]]); Ry=np.array([[math.cos(y),0,math.sin(y)],[0,1,0],[-math.sin(y),0,math.cos(y)]]); r=R0@(Rz@Ry).T; heim=k+r*NABE
    u=np.clip((t-A)/np.where(VORN,1.5,1.9),0,1); S=Wv(u**.62)*(1-Wv(np.clip((t-B)/DB,0,1)))
    o=Z+VD*(t-7)+WA*np.sin(2*math.pi*WF*t+WP)*2
    for s_ in SCHWUNG: x=max(0,t-s_); o=o+np.outer(KR*(1-math.exp(-5*x))*math.exp(-.8*x),[.17,.07,.10])
    d=o-heim; q=np.c_[-d[:,1],d[:,0],np.zeros(M)]; return heim+d*S[:,None]+q*(np.where(t<B,BOGEN[:,0],BOGEN[:,1])*np.sin(math.pi*S))[:,None],r,S
def schirme(t,vorn):
    p,r,S=lage(t); p0,_,_=lage(t-.02); p1,_,_=lage(t+.02); v=(p1-p0)/.04; g=np.linalg.norm(v,axis=1)[:,None]; oben=np.array([0,1,.18])+np.c_[.22*np.sin(1.7*t+WP[:,0]),np.zeros(M),.20*np.cos(1.3*t+WP[:,1])]+v/np.maximum(g,1e-6)*np.minimum(1.5,g*.9); oben/=np.linalg.norm(oben,axis=1)[:,None]
    s=np.clip(S*3.5,0,1)[:,None]; s=s*s*(3-2*s); ax=r*(1-s)+oben*s; ax/=np.maximum(np.linalg.norm(ax,axis=1),1e-6)[:,None]; out=[]
    for i in np.where(VORN==vorn)[0]:
        if R0[i,1]<-.93: continue
        k_=6/(6-p[i,2]); X,Y=.576+(p[i,0]-.576)*k_,1.024+(-p[i,1]-1.024)*k_
        if not(-.3<X<1.45 and -.3<Y<2.35): continue
        x,y,z=ax[i]; w=1+z; q=np.array([w,-y,x,0.]) if w>1e-4 else np.array([0,1.,0,0]); q/=np.linalg.norm(q); h=(SP[i]+SW[i]*t*float(S[i]>0)*min(1,S[i]*3))/2; c_,s_=math.cos(h),math.sin(h); q=[q[0]*c_-q[3]*s_,q[1]*c_+q[2]*s_,q[2]*c_-q[1]*s_,q[0]*s_+q[3]*c_]; out+=[int(i),*map(float,p[i]),*map(float,q)]
    return out
def blume(t): k,a,_=kopf(t); return dict(x=float(k[0]),y=float(-k[1]),z=ZK,winkel=math.degrees(a),s=schirme(t,False))
def vorne(t): return dict(x=0.,y=0.,z=1.2,s=schirme(t,True))
# Massband: kommt mit demselben Wind von links, schlingt sich rechts oben einmal und fliegt ueber den Schnitt hinaus
BAHN=[[-2.3,.10,.10],[-1.5,.24,.12],[-.75,.27,.14],[-.20,.20,.16],[.20,.195,.18],[.55,.25,.22],[.83,.34,.28],[1.00,.46,.36],[.97,.60,.44],[.83,.63,.50],[.735,.52,.52],[.80,.36,.52],[.98,.235,.48],[1.25,.16,.42],[1.8,.10,.36],[2.6,.06,.30],[3.6,.04,.30],[4.8,.04,.30]]
TM=wort('maßgefertigte'); WEG_=[(TM-.62,1.55),(TM-.02,4.10),(TM+.95,4.42),(wort('arbeiten')+.02,6.9)]
def band(t): return dict(s=float(bahn(WEG_,t)[0]),t=t,z=.26)
if __name__=='__main__':
    FEIN={} if G else dict(rauschen=.08,mindest=10)                                           # Haerchen brauchen Proben dort, wo es rauscht, nicht ueberall
    auftrag('wunsch',dict(blume=(blume,[(0,D)],[0,0,1152,2048])),N,40,schirme=M,mass=MA,**FEIN)
    auftrag('wunsch',dict(schirme=(vorne,[(0,D)],[0,0,1152,2048])),N,40,schirme=M,mass=MA,fokus=5.2,blende=3.2,**FEIN)
    auftrag('wunsch',dict(massband=(band,[(TM-.62,WEG_[-1][0])],[0,0,1152,1500])),N,bahn=BAHN,laenge=1.9,schrift=ort.HIER+'/../public/schrift/gerade.ttf')
