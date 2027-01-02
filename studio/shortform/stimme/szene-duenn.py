"""„Wie duenn ist das!": Lupe laeuft an der echten Tressenkante entlang; Messingschild faellt bei „Genius Weft" herein, dreht sich bei „selbst gemacht" """
from gemein import *
T_=json.load(open(f'{ort.PLAN}/duenn-ton.json')); D=T_['dauer']; N=round(D*30)
KANTE=[(0,.425),(.26,.438),(.51,.468),(.76,.527),(1.01,.583),(1.26,.603),(1.46,.594),(1.70,.594)]   # Hoehe der Tressenkante (Anteil), am Rohbild abgelesen
def lupe(t):
    k=float(np.interp(t,*zip(*KANTE))); k=sum(float(np.interp(t+d,*zip(*KANTE))) for d in (-.08,-.04,0,.04,.08))/5; u=W(c(t,-.25,1.45)); x=mix(.90,.44,u); y=k*2.048+(.5-x/1.152)*-.062; return dict(x=x,y=y+.012,z=.35,kipp=5-3*u,dreh=-14+22*u,roll=-4+10*u,mass=1.02)
def schild(t):
    f=feder_(t,5.62,1.05,4.2); weg=W(c(t,18.15,D)); ruhe=lambda a,l=2.3:(1-c(t,a+l,a+l+.5)) if t>=a else 0.
    w=3.2*math.sin(7.2*(t-5.62))*math.exp(-1.5*max(0,t-5.62))*ruhe(5.62)
    if t>=7.9: w+=2.2*math.sin(9.5*(t-7.9))*math.exp(-2.0*(t-7.9))*ruhe(7.9)
    if t>=10.9: w+=2.4*math.sin(7.8*(t-10.9))*math.exp(-1.7*(t-10.9))*ruhe(10.9)
    dr=-9+420*(1-W(c(t,5.62,6.45)))
    if t>=6.3: dr+=16*math.sin(5.6*(t-6.3))*math.exp(-1.6*(t-6.3))*ruhe(6.3)
    if t>=10.84: dr=-9+(180+14)*feder_(t,10.84,1.0,4.4)*1.0
    return dict(x=.885,y=.46-.95*(1-f)-.95*weg,z=.075,winkel=w,dreh=dr,kipp=3,laenge=.55)
if __name__=='__main__':
    auftrag('duenn',dict(lupe=(lupe,[(0,1.648)],[200,560,1152,1800]),schild=(schild,[(5.60,D)],[560,0,1152,700])),N,glieder=30)
