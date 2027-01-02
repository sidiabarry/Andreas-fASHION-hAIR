"""„Zu wenig Zeit. Trotzdem schön.“: Die Sanduhr an der Tuer ist genau auf „Zeit“ leer, dreht sich bei beiden „trotzdem“ um und bleibt vor „Das ist eine Lösung“ quer liegen: Die Zeit steht still, dann schwingt das echte Haar davor.
Nach dem Schnitt richtet sie sich auf und laeuft wieder los, das ist die Naht."""
from gemein import *
T_=json.load(open(f'{ort.PLAN}/trotzdem-ton.json')); D=T_['dauer']; N=round(D*30); LAUF=.45                       # Anteil Sand je Sekunde
DR=[(2.27,2.63,180),(4.08,4.42,180),(6.85,7.21,90),(11.56,11.90,90)]                                              # Drehungen: von, bis, Grad; sie landen in Sprechpausen
def winkel(t):
    x=t+D-DR[3][1]; w=-.055*DR[3][2]**.72*math.exp(-6*x)*math.sin(2*math.pi*2.7*x)*3.2 if 0<=t<1.5 else 0.                          # Nachschwingen ueber die Naht
    for a,b,g in DR:
        if t<=a: break
        u=c(t,a,b); w+=g*(W(u)*.55+u**2.4*.45) if t<b else g+.055*g**.72*math.exp(-6*(t-b))*math.sin(2*math.pi*2.7*(t-b))*3.2*(-1)
    return w
def menge(t):
    """Anteil in A, Strahl, Sekunden seit der letzten Landung; A liegt zu Beginn oben, mit jeder halben Drehung tauschen die Kolben"""
    a=1.; ob=1; z=0.; von=-(D-DR[3][1]); e=[(2.27,2.63),(4.08,4.42),(6.85,7.21),(11.56,11.90)]; ri=0.; seit=t-von
    for i,(p,q) in enumerate([(None,von)]+e):
        bis=e[i][0] if i<4 else D
        if q is None or t<(p if p is not None else -9): break
        if p is not None and p<=t<q: return a,0.,0.
        l=max(0.,min(t,bis)-q-.05)
        if i==3: l=0.                                                                 # quer: nichts laeuft
        if i==4: ob=-1 if a<.5 else 1                                                 # der volle Kolben kommt nach oben
        v=a if ob>0 else 1-a; g=min(v,LAUF*l); a-=ob*g
        if t<bis: return a,(min(1,(t-q-.03)/.06) if 0<LAUF*l<v-.0001 or (l==0 and i!=3 and t>q+.03) else 0.) if v>.002 else 0.,t-q
        if i in (0,1): ob=-ob
    return a,ri,0.
def uhr(t):
    a,ri,s=menge(t); w=winkel(t); la=winkel(t-.045) if t>.05 else w; quer=6.85<=t<11.56+.12
    z=0. if quer else min(1,s*2.2); g=c(t,5.10,5.75); return dict(x=.305,y=.342,z=.135,mass=1.08,dreh=w,last=la,a=a,rinnt=max(0,ri),kegel=.58*z,trichter=.62*z,weg=.10*s if not quer else 0,zeit=t%D,**({'streif':-.1+.75*g} if 0<g<1 else {}))
if __name__=='__main__':
    auftrag('trotzdem',dict(sanduhr=(uhr,[(0,D)],[0,20,660,700])),N,proben=22,masstab=.8,licht_auf=[.3,-.35,0],streifx=.3,streify=.34,streifwatt=9)
    print('Sand oben leer bei',next(round(i/30,2) for i in range(N) if menge(i/30)[1]==0 and i>10),' Anfang',[round(x,3) for x in menge(0)],' Ende',[round(x,3) for x in menge(D-1e-4)])
