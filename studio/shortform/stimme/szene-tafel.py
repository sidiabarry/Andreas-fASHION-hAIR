"""„Sieht man das?": eine Sehtafel an der Wand. Ein Zeigestock tippt genau auf Andreas Worte, hinter ihm werden die Buchstaben golden, die Zeilen werden immer kleiner.
Die letzte liest nur, wer genau hinschaut. Ende und Anfang ergeben, was sie wirklich nacheinander sagt: „Es ist eine Zeile von Verlaengerung / Sieht man das?" """
from gemein import *
from tafel import satz
T_=json.load(open(f'{ort.PLAN}/tafel-ton.json')); D=T_['dauer']; N=round(D*30); C_=[x[3] for x in T_['teile']]; w_=lambda w,k=0:[x for x in T_['worte'] if x[0]==w][k]; an=lambda w,k=0:w_(w,k)[1]; aus=lambda w,k=0:w_(w,k)[2]
Z=satz(); WZ=.045; MX,MY=.362,.402; AU=.0129+WZ+.0058                                     # Tafel: Tiefe vor der Wand, Mitte im Bild; AU = Tiefe, in der die Spitze aufsitzt
mx,my=welt(MX,MY,WZ)
def ort_(i,f,tief=0.): s=Z[i]; return mx+s['l']+f*(s['r']-s['l']),my-s['y']+.0105+.10*s['hoch']+tief
# ---- Vergoldung: je Zeile [(Zeit, Anteil)] genau auf den Worten
W1=lambda i,k,e:Z[i]['worte'][k][e]
VOR=.045                                                                                 # die Spitze ist einen Wimpernschlag vor dem Wort da
G_=[[(an('sieht')-VOR,0),(aus('sieht')-.075,1)],
    [(an('man')-VOR,0),(aus('man'),W1(1,0,1)),(an('das')-VOR,W1(1,1,0)),(aus('das')-.02,1)],
    [(an('ganz')-VOR+.03,0),(aus('ganz')+.02,W1(2,0,1)),(an('feine')-VOR,W1(2,1,0)),(an('feine')+.36,1)],
    [(an('butterfly')-VOR,0),(aus('butterfly')-.06,1)],
    [(an('echten')-.015,0),(aus('echten')+.02,W1(4,0,1)),(an('haaren')-VOR,W1(4,1,0)),(an('haaren')+.46,1)],
    [(an('zeile')-VOR,0),(aus('zeile')+.02,W1(5,0,1)),(an('verlängerung')-VOR,W1(5,1,0)),(an('verlängerung')+.50,1)]]
ENDE=D-.30
def gold(i,t):
    if t>=ENDE: return 1-W(c(t,ENDE+.022*(5-i),ENDE+.022*(5-i)+.16))                      # vor der Naht laeuft alles wieder dunkel, von unten nach oben: dem Stock nach
    return float(np.interp(t,*zip(*G_[i])))
# ---- Zeigestock: [Zeit, x, y, abgehoben 0..1]; unter jeder Zeile faehrt die Spitze mit der Vergoldung mit
K_=[[] for _ in C_]; E_=[*C_[1:],D]                                                        # je Einstellung ein eigener Weg: den Rueckweg zum naechsten Zeilenanfang versteckt der Schnitt
def key(t,i,f,ab=0.,tief=0.,k=None): K_[sum(t>=x-1e-6 for x in C_)-1 if k is None else k].append((t,*ort_(i,f,tief),ab))
TIPP=[]
def zeile(i,w=.97):                                                                       # w: wie weit die Spitze mitfaehrt (in der ersten Zeile nur ein Stueck, „man" kommt sofort)
    g=G_[i]; TIPP.append((g[0][0],i))
    for j,(t,f) in enumerate(g):
        if j and j%2==0: TIPP.append((t,i))
        key(t,i,.02+w*f,0. if j%2==0 else .06)
        if j+1<len(g): key(mix(t,g[j+1][0],.5),i,.02+w*mix(f,g[j+1][1],.5),.0 if j%2==0 else .42)
key(0,0,-.03,.45); zeile(0,.30); zeile(1); key(E_[0],1,1.03,.35)
key(C_[1],2,-.03,.5); zeile(2); key(an('feine')+.44,2,1.02,.30); key(an('butterfly')-.18,3,-.03,.70); zeile(3); key(E_[1],3,1.04,.35)
key(C_[2],4,-.10,.90,.012); key(an('immer')-.12,4,-.05,.75); key(an('immer')+.02,4,.0,.04); TIPP.append((an('immer')+.02,4)); key(an('immer')+.17,4,-.02,.50); key(E_[2],4,-.04,.62)
key(C_[3],4,-.02,.30); zeile(4); key(E_[3],4,1.03,.45)
key(C_[4],5,-.20,1.0,.010); key(an('zeile')-.19,5,-.05,.80); zeile(5); key(ENDE+.03,5,1.02,.08); key(D-.15,2,.60,1.0); key(D-.035,0,.06,.62); key(D,0,-.03,.45,k=4)
for q in K_: q.sort(); q[:]=[x for j,x in enumerate(q) if not j or x[0]-q[j-1][0]>.02]
def weg(t): k=sum(t>=x-1e-6 for x in C_)-1; return bahn(K_[max(k,0)],t)
def stock(t): x,y,a=weg(t); return [x,y,AU+.055*max(a,0),4.5-1.*c(x,mx-.2,mx+.2)+8*min(1,max(a,0)),19.]
prall=lambda t,a,k,f,d:0. if t<a else k*math.sin(2*math.pi*f*(t-a))*math.exp(-d*(t-a))
def tafel(t):
    dreh=kipp=roll=0.
    for a,i in TIPP:                                                                     # jeder Tipper gibt der haengenden Tafel einen kleinen Stoss, je nachdem, wo er trifft
        for s in (t,t+D):
            if s-a<2.2: x,y,_=weg(a); st=[1.5,1.3,1.05,.95,.85,.8][i]; dreh+=prall(s,a,-9.*(x-mx)*st,2.3,2.6); kipp+=prall(s,a,-3.*(y-my+.12)*st,3.1,3.2); roll+=prall(s,a,.30*st,1.15,1.5)
    return dict(x=mx,y=my,z=WZ,roll=roll,dreh=dreh,kipp=kipp,g=[gold(i,t) for i in range(6)],stock=stock(t%D if t<D else t-D))
if __name__=='__main__':
    print('Tipper',[(round(a,2),Z[i]['text']) for a,i in TIPP]); x=max((math.hypot(stock((n+1)/30)[0]-stock(n/30)[0],stock((n+1)/30)[1]-stock(n/30)[1]),n/30) for n in range(N-1) if not any(n/30<q<=(n+1)/30 for q in C_)); print('schnellster Weg der Spitze je Bild',round(x[0]*1000),'bei',round(x[1],2),'| Naht',[round(a-b,4) for a,b in zip(stock(0),stock(D-1e-6))])
    auftrag('tafel',dict(tafel=(tafel,[(0,D)],[0,0,760,800])),N,16,masstab=1.,rauschen=.06,mindest=8)
