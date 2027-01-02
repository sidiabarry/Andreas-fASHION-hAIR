"""Bewegungen der Gegenstaende in „zwei" auf Andreas Worte; schreibt die Auftraege. Zeiten = Reelsekunden, Orte in Rohbild-Einheiten (1152 px = 1.152)"""
import json,sys,math,os
import ort; os.chdir(ort.BL)
import numpy as np; from gemein import welt
D=11.92; N=358; G=sys.argv[1:]==['grob']; c=lambda t,a,b:min(1,max(0,(t-a)/(b-a))); W=lambda u:u*u*u*(u*(6*u-15)+10); mix=lambda a,b,u:a+(b-a)*u
def feder(t,a,f=2.1,d=5.5): x=max(0,t-a); return 0. if t<a else 1-math.exp(-d*x)*(math.cos(2*math.pi*f*x)+d/(2*math.pi*f)*math.sin(2*math.pi*f*x))
def pendel(t): return 1.5+1.7*math.sin(2*math.pi*t/2.3+.6)
def uhr(t):
    if t<3:                                                                          # 0 -> 2 Umdrehungen von „Zwei" bis „anders"
        u=c(t,.06,1.90); s=2*(u**1.15*(1-.18*(1-u))) if u<1 else 2.; k=math.exp(-7*max(0,t-1.9))*math.sin(26*max(0,t-1.9)) if t>1.9 else 0
        return dict(x=.80,y=.43,mass=1.24,winkel=pendel(t)+1.6*k,dreh=-9+5*math.sin(t*1.7),kipp=3,sek=s-.012*k,druck=max(0,1-abs(t-.06)/.08)+max(0,1-abs(t-1.9)/.07))
    q=t-D; f=feder(t,10.52,1.5,5); r=W(c(t,10.95,11.72)); return dict(x=.80,y=.43-1.0*(1-f),mass=1.24,winkel=pendel(q)+3.5*math.exp(-3*(t-10.5))*math.sin(9*(t-10.5))*(1-c(t,11.5,11.9)),dreh=-9+5*math.sin(q*1.7),kipp=3,sek=2*(1-r),druck=max(0,1-abs(t-10.95)/.07))
def karte(t):
    f=feder(t,3.93,1.35,5.2); d=180+300*(1-W(c(t,3.93,4.75))); j=feder(t,5.13,2.0,8.); d=mix(d,0,j); h=math.sin(math.pi*c(t,5.10,5.5)); g=W(c(t,7.15,7.55))-W(c(t,7.65,8.2)); s=math.sin(t*2.1)
    return dict(x=.79+.008*math.sin(t*1.3),y=mix(1.25,.455,f)+.010*s+.0*h,z=.16+.25*h,dreh=d-9*c(t,5.4,5.7)-26*g+2.5*math.sin(t*1.6),kipp=5+3*s,roll=mix(-14,5,f)+1.5*math.sin(t*1.9)-6*h,mass=1.06+.10*h+.05*g,biegung=.35+.5*h)
def siegel(t):
    if t<8.367: u=c(t,8.19,8.367); return dict(x=mix(.42,.33,u),y=mix(.42,.305,u),z=mix(1.1,.004,u**1.6),mass=mix(1.9,1.28,u),kipp=mix(-34,-3,u),dreh=mix(28,4,u),roll=mix(-50,-8,u))
    return dict(x=.33,y=.305,z=.004,mass=1.28,kipp=-3,dreh=4,roll=-8,**({'streif':round(-1+2*c(t,9.2,10.3),3)} if 9.2<t<10.3 else {}))
CLIP=[(2.2,.513,1.410),(2.6,.500,1.403),(2.9,.530,1.403),(3.15,.553,1.407),(3.4,.576,1.407),(3.7,.588,1.420)]      # der mittlere Clip, am Rohbild abgelesen
def lupe(t):
    """kommt von rechts unten, haelt auf dem Clip, von dem sie spricht, und bleibt unter ihrem Mund"""
    ort=lambda k:sum(float(np.interp(t+d,[p[0] for p in CLIP],[p[k] for p in CLIP])) for d in(-.08,-.04,0,.04,.08))/5; u=W(c(t,2.2,2.62)); w=W(c(t,3.42,3.74)); x,y=welt(ort(1)+.03-.055*c(t,2.55,3.45),ort(2)+.03,.3)
    return dict(x=mix(1.35,x,u)+.95*w,y=mix(1.80,y,u)+.42*w,z=.3,kipp=6-3*u,dreh=-14+18*u,roll=-10+12*W(c(t,2.3,3.4))+20*w,mass=.86)
T=dict(uhr=(uhr,[(0,2.23),(10.50,D)],[430,0,1152,800],1),karte=(karte,[(3.90,8.32)],[440,40,1140,1560],1),siegel=(siegel,[(8.314,10.50)],[0,0,760,760],1),lupe=(lupe,[(2.226,3.73)],[60,880,1152,2048],0))
if __name__=='__main__':
    for n,(f,Z,feld,wand) in T.items():
        B=[dict({k_:round(v,4) for k_,v in f(k/30).items()},n=k,**({} if G else {'bis':{k_:round(v,4) for k_,v in f((k+1)/30).items()}})) for k in range(0,N,5 if G else 1) if any(a-1e-6<=k/30<b for a,b in Z)]
        for b in B:
            if 'bis' in b and {k:v for k,v in b.items() if k not in('n','bis')}=={k:v for k,v in b['bis'].items()}: del b['bis']
        json.dump(dict(feld=feld,wand=0,bilder=B,**(dict(proben=6,masstab=.4) if G else dict(proben=14,masstab=1) if n=='uhr' else dict(proben=18,masstab=.75,vorfilter='FAST')),unschaerfe=0 if G else 1,streifx=.33,streify=.305),open(f'zwei-{n}{"-grob" if G else ""}.json','w')); print(n,len(B))
