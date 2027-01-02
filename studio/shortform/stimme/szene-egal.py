"""„Egal.“: Ein Farbfaecher geht hinter ihrem Kopf auf wie ein Pfauenrad. Jede neue Karte schwingt von unten hinter ihr hervor und landet auf ihrem Wort; „Länger“ waechst, „Kürzer“ schrumpft, „Lockig“ ringelt sich.
Im ersten Moment stehen Blond und Blau zugleich neben Schwarz: Das gesprochene Wort ist nicht sicher zu hoeren, beide Lesarten stimmen mit dem Bild. Auf „schwarz“ schliesst der Faecher, und die Schleife geht von vorn los."""
from gemein import *
from faecher import ALLE,LG
T_=json.load(open(f'{ort.PLAN}/egal-ton.json')); D=T_['dauer']; N=round(D*30); NR={n:i for i,n in enumerate(ALLE)}
LAND=[(1.79,'w-egal',1),(5.05,'w-phoenix',-1),(8.80,'w-mass',1),(10.69,'w-laenger',-1),(11.90,'w-kuerzer',1),(13.00,'w-lockig',-1),(14.02,'w-egal',1),(14.95,'w-schwarz',-1)]; FLUG=.34
PLATZ=[-66,-55,-44,-33,-22,-11,11,22,33,44,55,66]
def offen(t,i):
    k=abs(PLATZ[i])/66; return feder_(t,1.70+.05*k,1.7,6.2)*(1-W(c(t,4.74+.05*(1-k),5.06))) if t<9 else feder_(t,13.93+.05*k,1.7,6.2)*(1-W(c(t,14.66+.05*(1-k),14.97)))
def lage(t):
    k=[]; q=t if t>8 else t+D; zeig=W(c(q,D-.34,D+.34)) if t<1.9 or t>15 else 0
    for i,p in enumerate(PLATZ):
        o=offen(t,i); w=p*o
        if i in (2,8): w=(42*zeig*(1 if i==8 else -1))*(1-min(1,o))+p*o
        welle=math.exp(-((t-3.50-.074*i)/.115)**2); k+=[i,w,0,.0050+.0032*i,.052*welle]
    oben=sorted([(e if e<=t else e-D,n,d) for e,n,d in LAND],reverse=True); gesehen=[]
    for e,n,d in oben:
        if n in gesehen or len(gesehen)>2: continue
        x=t-e; z=.0490-.0027*len(gesehen); gesehen.append(n); k+=[NR[n],-d*5.5*math.exp(-8.5*x)*math.sin(2*math.pi*2.3*x),0,z,0]
    for e,n,d in LAND:                                                                 # die naechste Karte schwingt von unten herauf
        if e-FLUG<=t<e:
            u=W(c(t,e-FLUG,e)**.82); neu=[NR[n],d*180*(1-u),13*math.sin(math.pi*u),.0518,0]; j=[x for x in range(0,len(k),5) if k[x]==NR[n]]
            if j: k[j[0]:j[0]+5]=neu
            else: k+=neu
    lang=LG+.155*feder_(t,11.16,1.0,5.0)*(1-W(c(t,11.84,12.06))) if 11<t<12.2 else LG; kurz=LG-.158*feder_(t,11.96,1.5,6.0) if 11.9<t<13.02 else LG
    lock=feder_(t,13.06,1.55,4.6)*(1-W(c(t,13.80,14.00))) if 13<t<14.02 else 0
    st=-9
    for a,b_ in ((6.55,7.35),(9.75,10.4)):
        if a<=t<b_: st=mix(-.55,.95,c(t,a,b_))
    return dict(x=.420,y=.585,z=.036,mass=.95,k=k,lang=lang,kurz=kurz,lock=lock,band=.62*W(c(t,8.72,9.95)),streif=st)
if __name__=='__main__':
    auftrag('egal',dict(faecher=(lage,[(0,D)],[0,0,1000,690])),N,proben=18,masstab=.75,licht_auf=[.42,-.38,0],streifx=.42,streify=.36,streifwatt=3.5)
