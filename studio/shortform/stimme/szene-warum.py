"""„Warum?“: Der Friseurkalender an der Tuer ist jeden Tag voll. In jeder Sprechpause reisst der Wind einen Tag ab, bis „Heute“ dasteht; auf „einfach“ bekommt es einen goldenen Haken, auf „Joker“ springt die Karte darunter hervor.
Zum Schluss fliegen alle Tage zurueck an den Block: Die letzte Sekunde laeuft in die erste."""
from gemein import *
import random; from kalender import mitte,OBEN
T_=json.load(open(f'{ort.PLAN}/warum-ton.json')); D=T_['dauer']; N=round(D*30)
AB=[.95,2.40,3.02,4.30,5.93,7.70,8.28,13.32]                                            # Abriss von Mo ... So, Heute: alles Sprechpausen
RUECK=14.44; AN=[15.19-.082*i for i in range(8)]; TEMPO=2.7; HUB=.17; FLUG=1.05            # Rueckflug: Heute zuerst, Mo zuletzt
rd=random.Random(11); W_=[dict(vx=1.15+rd.uniform(-.12,.16),vy=.50+rd.uniform(-.12,.10),vz=.42+rd.uniform(-.10,.10),a=rd.choice([-1,1])*rd.uniform(70,150),b=rd.uniform(-170,-60),c=rd.uniform(-95,40),p=rd.uniform(0,6.28)) for _ in range(8)]
WEG=[(1.15,.50),(.30,1.40),(-.42,1.30),(1.18,.46),(-.95,.10),(1.12,.55),(.22,1.45),(1.20,.48)]                # Mo, Do, Sa, Heute nach rechts; Di, Mi, So nach oben (rechts steht dann Schrift); Fr nach links
for w_,(a_,b_) in zip(W_,WEG): w_['vx'],w_['vy']=a_,b_
ANF=2.15
def blatt(i,u):
    """Lage des Blatts u Sekunden nach dem Abriss (davor haengt es, unten hebt es der Wind an)"""
    w=W_[i]
    if u<0: e=c(u,-HUB,0); return [0,0,OBEN-.0005,.0224-.0005*(i%2),0,0,0,ANF*e**1.7,.25*e*math.sin(3.1*e),2.*e]
    y0,z0=mitte(ANF,.25*math.sin(3.1),2.); k=1-math.exp(-3*u); ro=.75+(ANF-.75)*math.exp(-5*u)+.45*math.sin(10*u+w['p'])*(1-math.exp(-5*u)); we=.25*math.sin(3.1)*math.exp(-6*u)+.55*(1-math.exp(-4*u))
    return [1,w['vx']*u+.55*u*u+.03*math.sin(5*u+w['p'])*k,OBEN-.0005+y0+w['vy']*u-.42*u*u+.03*math.sin(7*u+w['p'])*k,.0224+z0+w['vz']*k,w['a']*u+34*u*k,w['b']*u*k,w['c']*u,ro,we,2.+9*u]
def kalender(t):
    bl=[]; rw=t>=RUECK
    for i in range(8):
        u=(AN[i]-t)*TEMPO if rw else t-AB[i]
        if u>FLUG or (i>0 and not rw and t<AB[i-1]-HUB-.05) or (rw and i>0 and t>AN[i-1]+.10): continue
        bl+=[i]+[float(x) for x in blatt(i,u)]
    st=[(a,.9 if k%2 else -.9) for k,a in enumerate(AB)]+[(a,-.35) for a in AN]; pe=sum(s*math.exp(-2.4*(t-a))*math.sin(2*math.pi*1.25*(t-a)) for a,s in st if 0<=t-a<2.6)
    pe+=sum(s*math.exp(-2.4*(t+D-a))*math.sin(2*math.pi*1.25*(t+D-a)) for a,s in st if 0<=t+D-a<2.6) if t<2.6 else 0
    k=[]
    if t>=AB[7]-HUB-.05 and t<AN[7]+.12:                                                  # Jokerkarte: liegt verdeckt unter „Heute“ (Phoenix oben), dreht sich auf „Joker“ um und springt heraus
        h=feder_(t,13.90,1.5,6.2)*(1-W(c(t,14.42,14.58))); dr=180+180*W(c(t,13.90,14.14)); k=[.02*h,-.031+.055*h,.0200+.33*h,dr,-5*h,.66+.27*h,-6*h*math.sin(3*(t-13.9))]
    ha=.0 if t<10.16 or t>=RUECK and not (t<AN[6]) else 1.0 if t>10.62 else .10+.82*(c(t,10.16,10.27)*.34+W(c(t,10.27,10.56))*.66)
    return dict(x=.302,y=.338,z=.032,mass=.95,pendel=pe,haken=ha,bl=bl,karte=k)
if __name__=='__main__':
    auftrag('warum',dict(kalender=(kalender,[(0,D)],[0,0,1152,760])),N,proben=18,masstab=.75,licht_auf=[.4,-.35,0])
    print('Abriss',AB,'zurueck',[round(a,2) for a in AN])
