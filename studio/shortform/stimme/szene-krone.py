"""„Alles selbst gemacht": 72 Goldteile schweben um Andrea und klicken auf ihre Worte zu einer Krone zusammen. Auf „Andrea's" sitzt sie ueber ihrem Kopf; im letzten Wort springt sie auseinander, das erste Bild faengt den Schwung auf.
Ende und Anfang ergeben einen Satz: „Hier bei Andrea's Fashion Hair / ist alles selbst gemacht." """
from gemein import *
T_=json.load(open(f'{ort.PLAN}/krone-ton.json')); D=T_['dauer']; N=round(D*30); wort=lambda w,k=0:[x for x in T_['worte'] if x[0]==w][k][1]; C1,C2,C3=[x[3] for x in T_['teile'][1:]]
AL,SE,GE,A2,S2,G2,HI,IN,ME,AN,FA,HA=wort('alles'),wort('selbst'),wort('gemacht'),wort('alles',1),wort('selbst',1),wort('gemachte'),wort('hier'),wort('in'),wort('meiner'),wort('andreas'),wort('fashion'),wort('hair'); AT=ME+.30
GROSS=[HI+.02,HI+.14,IN+.03,ME+.03,AT+.03,AT+.20]
AN_=[AL+.05+.010*i for i in range(6)]+[SE+.03+.030*i for i in (0,3,1,4,2,5)]+[GE+.03+.030*i for i in (2,5,0,3,1,4)]+[A2+.03,A2+.10,S2+.03,S2+.10,G2+.03,G2+.11]+GROSS+[t+.06 for t in GROSS]+[2.52+.0655*((i*7)%36) for i in range(36)]      # wann jedes Teil einrastet
FLUG=[.30]*6+[.30]*12+[.34]*6+[.36]*12+[.42]*36; AUS=D-.24; rg=np.random.default_rng(5); SP=rg.uniform(0,.04,72); WE=rg.uniform(.38,.52,72)                                                     # Sprung: Beginn und Dauer je Teil
KLICK=[(AN_[0],5.5),(SE+.03,2.2),(SE+.12,-2.2),(GE+.03,1.8),(GE+.12,-1.8)]+[(t,.9*(-1)**i) for i,t in enumerate(AN_[18:30])]
prall=lambda t,a,k,f=5.2,d=9.: 0. if t<a else k*math.sin(2*math.pi*f*(t-a))*math.exp(-d*(t-a))
def sitzt(i,t):
    b=0.
    for s in (t,t+D): x=(s-AUS-SP[i])/WE[i]; b=max(b,0. if x>=1 else (1-x)**2.5 if x>0 else 0.)
    a=c(t,AN_[i]-FLUG[i],AN_[i])**2.3; a=a if t<AUS+SP[i] else 0.; return -b if b>0 and a==0 else min(1.,1-(1-b)*(1-a))                             # negativ = fliegt weg
# Kopfmitte und Scheitel je Einstellung (am Bild gemessen); die Krone schwebt knapp darueber, auf „Andrea's" sinkt sie ins Haar
KOPF=[[(0,.435,.330),(.7,.430,.335),(1.3,.432,.350),(1.9,.462,.365),(2.3,.465,.367)],[(0,.520,.412),(.11,.518,.408),(.71,.486,.380),(1.31,.484,.342),(1.7,.484,.338)],[(0,.380,.345),(.07,.377,.342),(.67,.365,.294),(1.27,.334,.250),(1.5,.332,.248)],[(0,.434,.345),(.18,.434,.340),(.48,.436,.318),(.68,.410,.303),(.98,.370,.271),(1.28,.344,.252),(1.53,.334,.247),(1.8,.330,.246)]]
def kopf(t): k=sum(t>=x-1e-6 for x in (C1,C2,C3)); return bahn(KOPF[k],t-(0,C1,C2,C3)[k]),k
def krone(t):
    u=t%D; (x,s),k=kopf(u); y=max(s-.045,.285-.0*k)
    if k==3: f=feder_(u,AN-.16,1.5,6.5); y=mix(y-.055*(1-W(c(u,C3,AN-.16))*.4),max(.268,s+.004),f); x=mix(x,x,f)
    kn=sum(prall(u,a,g) for a,g in KLICK); d=mix(-196,0,W(c(u,.0,AN+.05)))+prall(u,AN+.02,7,1.1,2.4); z=.26; X,Y=welt(x+.006*math.sin(2*math.pi*u/D*2)*(k<3),y+.006*math.sin(2*math.pi*u/D*3),z)
    P=dict(x=X,y=Y,z=z,kipp=mix(15,11,W(c(u,C3,AN)))+kn,roll=-.8*kn+mix(-5,-3,W(c(u,C3,AN)))+2*math.sin(2*math.pi*u/D*2)*(k<3),dreh=d,mass=mix(.98,1.02,W(c(u,C3,AN))),t=u if k<2 else u-D,ring=-11*(u if k<2 else u-D),mitte=[(.435,.70),(.50,.73),(.365,.66),(.435,.70)][k],u=[sitzt(i,u) for i in range(72)],**({'streif':round(-1+2*c(u,AN+.12,AN+.95),3)} if AN+.12<u<AN+.95 else {}))
    if min(P['u'])<0: P['weg']=LANDE                                                                # Ausgangslage der Teile, die gerade wegfliegen (auch ueber die Naht hinweg)
    return P
LANDE=[0]*7; E_=krone(D-.002); LANDE=[round(E_[q],5) for q in ('x','y','z','kipp','roll','dreh','mass')]
if __name__=='__main__':
    print({k:round(v,2) for k,v in dict(C1=C1,C2=C2,C3=C3,AL=AL,SE=SE,GE=GE,A2=A2,HI=HI,AT=AT,AN=AN,FA=FA,HA=HA,AUS=AUS,D=D).items()},'letztes Teil',round(max(AN_),2)); print('am Anfang offen',round(max(abs(sitzt(i,0)) for i in range(72)),2),'| sitzt alles bei',min(t/30 for t in range(N) if min(sitzt(i,t/30) for i in range(72))>=.999))
    auftrag('krone',dict(krone=(krone,[(0,D)],[0,0,1152,1000])),N,24,rauschen=.04,mindest=8,streifx=.38,streify=.24,streifwatt=10)
