"""gemeinsame Bausteine der Szenen"""
import json,sys,math,os,numpy as np
import ort; os.chdir(ort.BL)
G=sys.argv[1:]==['grob']; c=lambda t,a,b:min(1,max(0,(t-a)/(b-a))); W=lambda u:u*u*u*(u*(6*u-15)+10); mix=lambda a,b,u:a+(b-a)*u
def feder_(t,a,f=2.1,d=5.5): x=max(0,t-a); return 0. if t<a else 1-math.exp(-d*x)*(math.cos(2*math.pi*f*x)+d/(2*math.pi*f)*math.sin(2*math.pi*f*x))
def bahn(K,t):
    """weicher Weg durch [(t, werte...)] (monotone Hermite, kein Ueberschwingen an Ruhepunkten)"""
    K=[np.float64(k) for k in K]; i=max(0,min(len(K)-2,sum(k[0]<=t for k in K)-1)); a,b=K[i],K[i+1]
    def s(j):
        if j==0 or j==len(K)-1: return np.zeros(len(a)-1)
        p,q=(K[j][1:]-K[j-1][1:])/(K[j][0]-K[j-1][0]),(K[j+1][1:]-K[j][1:])/(K[j+1][0]-K[j][0]); return np.where(p*q>0,2*p*q/np.where(p+q==0,1,p+q),0)
    h=b[0]-a[0]; u=min(1,max(0,(t-a[0])/h)); return (2*u**3-3*u*u+1)*a[1:]+(u**3-2*u*u+u)*h*s(i)+(-2*u**3+3*u*u)*b[1:]+(u**3-u*u)*h*s(i+1)
def spur(edit,t0,t1,punkt,rueck=False):
    """verfolgter Produktpunkt je Ausgabebild, in Rohbild-Einheiten"""
    z=f'spur-{edit}-{t0}{"r" if rueck else ""}.json'
    if not os.path.exists(z):
        sys.argv=['x',edit,'spur']; import dreh as D; os.chdir(ort.BL); n0,n1=math.ceil(t0*30-1e-6),math.ceil(t1*30-1e-6); R=[D.roh(n/30) for n in range(n0,n1)]; q=D.K.Quelle(R[0][0]); V=D.K.verfolge(q,sorted({r[1] for r in R},reverse=rueck),punkt); json.dump({n0+i:[float(V[r[1]][0]*1.152),float(V[r[1]][1]*2.048)] for i,r in enumerate(R)},open(z,'w'))
    d={int(k):v for k,v in json.load(open(z)).items()}; lo,hi=min(d),max(d)
    def an(t): n=min(hi,max(lo,t*30)); i=int(n); u=n-i; a,b=d[i],d[min(hi,i+1)]; return a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u
    return an
def welt(px,py,z):
    """Bildpunkt (Rohbild/1000) -> Ort in der Szene, wenn der Gegenstand z vor der Wand schwebt (Kamera bei z = 6)"""
    k=(6-z)/6; return .576+(px-.576)*k,1.024+(py-1.024)*k
def rund(b): return {k:([round(x,4) for x in v] if isinstance(v,(list,tuple)) else v if isinstance(v,str) else round(v,4)) for k,v in b.items()}
def auftrag(edit,T,N,proben=18,schritt=5,masstab=.75,**k):
    for n,(f,Z,feld) in T.items():
        B=[]
        for i in range(0,N,schritt if G else 1):
            if any(a-1e-6<=i/30<b for a,b in Z):
                a=rund(f(i/30)); b=rund(f((i+1)/30)); B.append({**a,'n':i,**({} if G or a==b else {'bis':b})})
        json.dump(dict(feld=feld,wand=0,bilder=B,proben=6 if G else proben,masstab=min(.4,masstab) if G else masstab,vorfilter='FAST',unschaerfe=0 if G else 1,**k),open(f'{edit}-{n}{"-grob" if G else ""}.json','w')); print(edit,n,len(B))
