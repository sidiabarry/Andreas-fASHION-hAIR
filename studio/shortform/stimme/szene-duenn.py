"""„Wie duenn ist das!": Lupe laeuft an der echten Tressenkante entlang; Messingschild faellt bei „Genius Weft" herein, dreht sich bei „selbst gemacht" """
from gemein import *
T_=json.load(open(f'{ort.PLAN}/duenn-ton.json')); D=T_['dauer']; N=round(D*30)
KANTE=[(0,.425),(.26,.438),(.51,.468),(.76,.527),(1.01,.583),(1.26,.603),(1.46,.594),(1.70,.594)]   # Hoehe der Tressenkante (Anteil), am Rohbild abgelesen
def lupe(t):
    k=float(np.interp(t,*zip(*KANTE))); k=sum(float(np.interp(t+d,*zip(*KANTE))) for d in (-.08,-.04,0,.04,.08))/5; u=W(c(t,-.25,1.45)); x=mix(.90,.44,u); y=k*2.048+(.5-x/1.152)*-.062; return dict(x=x,y=y+.012,z=.35,kipp=5-3*u,dreh=-14+22*u,roll=-4+10*u,mass=1.02)
def schild(t):
    f=feder_(t,3.126,1.05,4.2); weg=W(c(t,12.72,13.16)); ruhe=lambda a,l=2.3:(1-c(t,a+l,a+l+.5)) if t>=a else 0.
    w=3.2*math.sin(7.2*(t-3.126))*math.exp(-1.5*max(0,t-3.126))*ruhe(3.126)
    if t>=5.406: w+=2.2*math.sin(9.5*(t-5.406))*math.exp(-2.0*(t-5.406))*ruhe(5.406)
    if t>=8.406: w+=2.4*math.sin(7.8*(t-8.406))*math.exp(-1.7*(t-8.406))*ruhe(8.406)
    dr=-9+86*(1-W(c(t,3.22,3.86)))   # kommt mit der Kante voraus: die Rueckseite verraet sich erst beim Umdrehen
    if t>=3.806: dr+=16*math.sin(5.6*(t-3.806))*math.exp(-1.6*(t-3.806))*ruhe(3.806)
    if t>=8.346: dr=-9+(180+14)*feder_(t,8.346,1.0,4.4)*1.0
    return dict(x=.885,y=.46-.95*(1-f)-.95*weg,z=.075,winkel=w,dreh=dr,kipp=3,laenge=.55)
def siegel(t):
    """landet auf „echten" (13.446) vor ihrem Pullover, unterhalb des Kinns; bleibt bis zum Schnitt"""
    x,y=welt(.27,1.30,.30); r=dict(x=x,y=y,z=.30,mass=1.0,kipp=-4,dreh=7,roll=-8); u=c(t,13.36,13.5)
    if t<13.5: return dict(x=mix(x+.05,x,u),y=mix(y+.16,y,u),z=mix(1.25,.30,u**1.6),mass=mix(1.5,1.,u),kipp=mix(-34,-4,u),dreh=mix(30,7,u),roll=mix(-50,-8,u))
    w=math.sin(11*(t-13.5))*math.exp(-3.2*(t-13.5)); return {**r,'kipp':-4+5*w,'dreh':7-4*w,**({'streif':round(-1+2*c(t,13.72,14.42),3)} if 13.72<t<14.42 else {})}
if __name__=='__main__':
    auftrag('duenn',dict(lupe=(lupe,[(0,1.648)],[200,560,1152,1800]),schild=(schild,[(3.106,13.2)],[560,0,1152,720]),siegel=(siegel,[(13.358,14.536)],[0,920,720,1740])),N,glieder=30,relief='siegel-marke-h.png',streifx=.27,streify=1.30,streifwatt=9)
