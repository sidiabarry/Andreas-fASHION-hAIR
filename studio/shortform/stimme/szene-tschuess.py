"""„Tschüss!“: ein Wendeschild an der Messingstange spricht mit. Es klappt Wort fuer Wort um, seine Uhr laeuft „in paar Minuten“, bei „Verlängerung“ werden die Ketten laenger, bei „Verdichtung“ dichter; am Ende klappt es auf „Tschüss!“ zurueck"""
from gemein import *
T_=json.load(open(f'{ort.PLAN}/tschuess-ton.json')); D=T_['dauer']; N=round(D*30)
KL=[(-.30,.19),(.66,.20),(2.28,.20),(3.97,.19),(8.27,.21)]                                # Klappen: (Beginn, Dauer); der erste liegt vor der Naht (letzte Zehntel des Films)
SE=['phoenix','tschuess','hallo','neu','uhr','phoenix','tschuess']
L0,L1=.044,.158; AB,AN=5.56,5.90; ZU,ZE=13.02,13.46
def kipp(t):
    w=0.
    for a,d in KL+[(KL[0][0]+D,KL[0][1])]:
        if t<a: break
        u=(t-a)/d
        if u<1: w+=180*(u*u*(3-2*u)*.35+u**2.1*.65)
        else: x=t-a-d; w+=180-10*math.exp(-6.5*x)*math.sin(2*math.pi*3.1*x)
    return w
def stoss(t,T,f,d): return sum(s*math.exp(-d*(t-a))*math.sin(2*math.pi*f*(t-a)) for a,s in T if 0<=t-a<4)
def schild(t):
    w=kipp(t); i=math.floor(w/180+1e-6); ge,un=(i,i+1) if i%2==0 else (i+1,i)                  # zwischen Seite i und i+1; gerade Seiten liegen vorn auf der Platte, ungerade hinten
    g=c(t,AB,AN); lang=mix(L0,L1,g*g*(1.25-.25*g)) if t<ZU else mix(L1,L0,W(c(t,ZU,ZE)))
    if t>=AN: lang+=-.011*math.exp(-7*(t-AN))*abs(math.sin(2*math.pi*2.6*(t-AN)))            # Schild federt am Kettenende nach
    di=c(t,6.50,7.06) if t<ZU else 1-c(t,ZU,ZU+.30)
    P_=[(a+d,(-1)**j*1.5) for j,(a,d) in enumerate(KL)]+[(AN,-1.1),(7.06,.7),(KL[0][0]+D+KL[0][1],1.5)]
    pe=stoss(t,P_,.95,1.15)+stoss(t+D,P_[:0]+[(AN,-1.1),(7.06,.7),(8.48,1.5)],.95,1.15); ni=stoss(t,[(a+d,(-1)**j*3.2) for j,(a,d) in enumerate(KL)]+[(KL[0][0]+D+KL[0][1],3.2)],2.2,4.5)
    mi=0 if t<4.40 else 1.25*sum(W(c(t,a,a+.07)) for a in (4.47,4.63,4.79,4.95)) if t<5.2 else 5+.35*(t-5.2)
    return dict(x=.332,y=.088,z=.064,mass=1.18,lang=lang,pendel=pe,nick=ni,schief=.25*pe,dicht=di,kipp=-w,v=SE[min(ge,len(SE)-1)],h=SE[min(un,len(SE)-1)],minute=mi)
if __name__=='__main__':
    auftrag('tschuess',dict(wendeschild=(schild,[(0,D)],[0,0,680,680])),N,proben=20,masstab=.75,licht_auf=[.3,-.35,0],seiten=['tschuess','hallo','neu','uhr','phoenix'])
    print('Klappe trifft auf',[round((a+d)%D,2) for a,d in KL])
