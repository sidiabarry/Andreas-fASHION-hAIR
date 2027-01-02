"""„Tag oder Nacht?": Sonne und Mond kreisen an einem Arm um Andrea. Beim Blond steht die Sonne, beim Naturdunkel der Mond; auf „Ich habe noch eine andere hier" rastet der Arm Wort fuer Wort weiter, bis im letzten Bild wieder die Sonne steht"""
from gemein import *
T_=json.load(open(f'{ort.PLAN}/tag-ton.json')); D=T_['dauer']; N=round(D*30); wort=lambda w,k=0:[x for x in T_['worte'] if x[0]==w][k][1]
TO,MA,WI,SN,GA,TL,PR,NO,EI,AN,HI=wort('toll'),wort('mal',1),wort('wie',1),wort('schöne'),wort('ganz'),wort('tolle'),wort('premium'),wort('noch'),wort('eine'),wort('andere'),wort('hier'); CUT=T_['teile'][1][3]; RUHE=-28.; AB,LAND=CUT-.36,CUT+.34; RAST=[a-.05 for a in (NO,EI,AN,HI)]
prall=lambda t,a,k,f=3.1,d=6.5: 0. if t<a else k*math.sin(2*math.pi*f*(t-a))*math.exp(-d*(t-a)); UNTEN=180.-RUHE                    # was nicht dran ist, steht senkrecht unter dem Lager, also ganz hinter ihr
def sonne(t):
    """je Schleife eine Umdrehung: ein Schwung ueber den Schnitt, am Ende in vier Rasten auf ihre Worte wieder herauf"""
    if t>=D: return sonne(t-D)+360
    return RUHE+UNTEN*W(c(t,AB,LAND))-1.6*math.exp(-((t-AB)/.11)**2)+(360-UNTEN)/4*sum(feder_(t,a,4.2,15) for a in RAST)+(360-UNTEN)/4*(feder_(t+D,RAST[3],4.2,15)-1)*(t<2)
def mond(t):
    if t>=D: return mond(t-D)+360
    w=-180+(180+RUHE)*W(c(t,AB,LAND))+prall(t,LAND,4.2); return w-7*W(c(t,5.98,RAST[0]-.02))+7*feder_(t,RAST[0],4.2,15)+UNTEN/4*sum(feder_(t,a,4.2,15) for a in RAST)
def phase(t):
    """Sichel beim Aufgehen, Vollmond auf „schoen", dann langsam weiter"""
    return 116-116*feder_(t,WI-.02,1.0,6.2)-11*c(t,SN+.3,RAST[0])-14*sum(feder_(t,a,4.2,15) for a in RAST)
def gestirn(t):
    u=t%D; v=u if u<3 else u-D; so=u<LAND+.25 or u>RAST[1]-.02; mo=u>AB+.1; p=1+.13*(feder_(u,TO-.05,2.6,9)-feder_(u,TO+.27,1.7,7)) if u<3 else 1
    return dict(x=.38,y=.655,z=.10,kipp=5,dreh=-8,w=sonne(t),v=mond(t),r1=11*v+30*feder_(u,TO-.05,1.5,6)*(u<3)+.45*(sonne(u)-RUHE-(0 if u<3 else 360)),r2=16*v+30*feder_(u,TO-.02,1.3,5.5)*(u<3),puls=p,phase=phase(u),so=int(so),mo=int(mo),
        **({'streif':round(-1+2*c(u,PR-.02,PR+.85),3)} if PR-.02<u<PR+.85 else {}))
if __name__=='__main__':
    print({k:round(v,2) for k,v in dict(TO=TO,CUT=CUT,LAND=LAND,WI=WI,SN=SN,PR=PR,NO=NO,EI=EI,AN=AN,HI=HI,D=D).items()},[round(x,2) for x in RAST]); print('Sonne',' '.join(f'{t/10:.1f}:{sonne(t/10):.0f}' for t in range(0,78,3)),'\nMond ',' '.join(f'{t/10:.1f}:{mond(t/10):.0f}' for t in range(0,78,3)),'\nNaht',round(sonne(D-1e-6)-360,3),round(sonne(0),3))
    auftrag('tag',dict(gestirn=(gestirn,[(0,D)],[0,0,1152,1330])),N,24,rauschen=.04,mindest=8,streifx=.18,streify=.28,streifwatt=10)
