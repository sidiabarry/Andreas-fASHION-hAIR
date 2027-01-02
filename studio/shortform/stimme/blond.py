"""Blondes Haar im gemischten Licht (Film 4, der Topper): Der Ansatz liegt im Lampenlicht und ist goldgelb, die Laengen liegen im Fensterlicht und werden silberblau. Am echten Stueck ist beides dasselbe Dunkelblond.
Hier wird nur das Licht ausgeglichen, nicht das Haar gefaerbt: gemessen wird der grobe Farbverlauf im Haar (ueber rund 45 Bildpunkte), und nur dieser Verlauf rueckt zu ZUG an den echten Ton heran (docs/HAARFARBE-422.md).
Jede Straehne behaelt ihre eigene Helligkeit und Farbe; helle Straehnen bleiben kuehler, dunkle waermer, im selben Verhaeltnis wie auf den Shopfotos. Ausserhalb der Haarmaske aendert sich nichts."""
import numpy as np,cv2
WEIT=22; ZUG=.92; B_ZIEL,A_ZIEL=26.5,5.5; LICHT=62; HELL=.67; GRENZE=(2.2,4.5); WAND=(58,13)
# WEIT: wie grob der Farbverlauf gemessen wird. ZUG: Anteil des Ausgleichs. B_ZIEL, A_ZIEL: Zielton der Laengen bei Helligkeit LICHT; dunklere Stellen bekommen entsprechend weniger, hellere mehr Farbe,
# denn dasselbe Haar behaelt in jedem Licht sein Verhaeltnis von a* und b* zu L*+16. HELL: Belichtung (Haar ist im Film heller als in echt). GRENZE: groesste Farbabweichung einer Straehne (rot, gelb), mehr sind Farbbloecke aus dem Handy.
# Abgestimmt an der fertigen Datei mit haarton.py: a/(L+16) und b/(L+16) wie am echten Stueck (.065 und .323, Unsicherheit bei b rund 15 %)
g=lambda x,u,v:(lambda t:t*t*(3-2*t))(np.clip((x-u)/(v-u),0,1))
def grob(x,w,s,q=8):
    """gewichteter Mittelwert in der Umgebung: rechnet klein, das Ergebnis ist ohnehin weich"""
    k=lambda y:cv2.GaussianBlur(cv2.resize(y,None,fx=1/q,fy=1/q,interpolation=cv2.INTER_AREA),(0,0),s/q); n=k(w); return cv2.resize(k(x*w)/np.maximum(n,1e-4),(x.shape[1],x.shape[0]),interpolation=cv2.INTER_CUBIC)
def gewicht(L,a,b,m):
    """nur Haar: in der Maske, nicht Haut (roetlich), nicht Fingernaegel, nicht Schwarz"""
    k=lambda y:cv2.GaussianBlur(y,(0,0),2.5); return m*(1-g(k(a)-.25*np.maximum(k(b),0),4.6,7.6))*g(L,16,34)      # der goldene Ansatz ist auch roetlich (a 10), aber viel gelber als Haut (b 35 statt hoechstens 25)
def blond(f,m,zug=ZUG,bz=B_ZIEL,az=A_ZIEL,hell=HELL,weit=WEIT):
    """f = Bild 0..1 (BGR, wie gefilmt), m = Haarmaske 0..1 in derselben Groesse"""
    L,a,b=cv2.split(cv2.cvtColor(f.astype(np.float32),cv2.COLOR_BGR2LAB)); w=gewicht(L,a,b,m.astype(np.float32))
    if w.sum()<500: return f
    a=a+w*(cv2.GaussianBlur(a,(0,0),3)-a); b=b+w*(cv2.GaussianBlur(b,(0,0),3)-b)          # Farbe steckt im Handyvideo nur in groben Bloecken: Kanten der Bloecke weg, Helligkeit bleibt scharf
    w0=w+1e-4; am,bm,lm=grob(a,w0,weit),grob(b,w0,weit),grob(L,w0,14); d=np.clip(L-lm,-16,16)
    y=((L+16)/116)**3; y=y*(1-(1-hell)*g(L,30,58)); L2=116*np.cbrt(y)-16; L2=L2+.16*d*g(L,35,60)
    v=np.clip((grob(L2,w0,weit)+16)/(LICHT+16),.72,1.18); bz,az=bz*v,az*v
    s=g(L,18,42)*(1-.5*g(L,82,99)); r=lambda x,g_:g_*np.tanh(x/g_); ar,br=a-am,b-bm; a2=am+r(ar,GRENZE[0])+zug*(az-am)-.10*d; b2=bm+r(br,GRENZE[1])+zug*(bz-bm)-.16*d; a2,b2=a2*s+a*(1-s)*.5,b2*s+np.maximum(b,0)*(1-s)*.5
    r=np.clip(cv2.dilate(m.astype(np.float32),np.ones((9,9),np.uint8))-w,0,1)*g(L,34,50)*(1-g(b,7,14))*(1-g(a,4,7)); L2=L2+r*(np.minimum(L,grob(L2,w0,14))-L2); a2=a2+r*(az-a2); b2=b2+r*(.9*bz-b2); w=np.maximum(w,r)      # Saum: der blaue, helle Rand, den das Handy um das Haar zeichnet, liegt knapp ausserhalb der Maske; Wand, Haut und Pullover bleiben
    o=f*(1-w[...,None])+np.clip(cv2.cvtColor(cv2.merge([L2,a2,b2]).astype(np.float32),cv2.COLOR_LAB2BGR),0,1)*w[...,None]
    return wand(o,m)
def wand(f,m):
    """Das Handy verschmiert das Blau vom Haar bis zu 25 Bildpunkte auf die helle Wand. Dort zaehlt die Farbe der Wand daneben, die Helligkeit bleibt. Wo daneben keine warme Wand ist (Schuerze, Logo, Tisch), passiert nichts."""
    m=m.astype(np.float32); d=cv2.distanceTransform((m<=.5).astype(np.uint8),cv2.DIST_L2,5); y,x=np.where(d<60)
    if not len(y): return f
    s=np.s_[max(0,y.min()-4):y.max()+5,max(0,x.min()-4):x.max()+5]; L,a,b=cv2.split(cv2.cvtColor(f[s].astype(np.float32),cv2.COLOR_BGR2LAB)); m=m[s]; d=d[s]; k=lambda y:cv2.resize(cv2.GaussianBlur(cv2.resize(y,None,fx=.25,fy=.25,interpolation=cv2.INTER_AREA),(0,0),6.5),(y.shape[1],y.shape[0]),interpolation=cv2.INTER_LINEAR); aus=(d>.5).astype(np.float32)
    warm=aus*g(L,WAND[0],WAND[0]+12)*g(b,WAND[1],WAND[1]+5)*(1-g(a,7,11)); n=k(warm); q=np.maximum(n,1e-4); bw=k(b*warm)/q
    h=aus*(1-g(d,20,32))*g(bw-b,2.5,8)*(1-g(a,6,10))*g(L,WAND[0]-10,WAND[0])*g(n/np.maximum(k(aus),1e-3),.15,.4)
    if h.max()<.02: return f
    n=np.maximum(n,1e-4); o=f.copy(); z=cv2.cvtColor(cv2.merge([L,k(a*warm)/n,k(b*warm)/n]).astype(np.float32),cv2.COLOR_LAB2BGR); o[s]=f[s]*(1-h[...,None])+np.clip(z,0,1)*h[...,None]; return o
