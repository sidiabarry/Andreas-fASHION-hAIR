"""Blondes Haar im gemischten Licht (Film 4, der Topper): Der Ansatz liegt im Lampenlicht und ist goldgelb, die Laengen liegen im Fensterlicht und werden silberblau. Am echten Stueck ist beides dasselbe Dunkelblond.
Hier wird nur das Licht ausgeglichen, nicht das Haar gefaerbt: gemessen wird der grobe Farbverlauf im Haar (ueber rund 90 Bildpunkte), und nur dieser Verlauf rueckt zu ZUG an den echten Ton heran (docs/HAARFARBE-422.md).
Jede Straehne behaelt ihre eigene Helligkeit und Farbe; helle Straehnen bleiben kuehler, dunkle waermer, im selben Verhaeltnis wie auf den Shopfotos. Ausserhalb der Haarmaske aendert sich nichts."""
import numpy as np,cv2
WEIT=22; ZUG=.92; B_ZIEL,A_ZIEL=23.5,5.1; HELL=.67                                            # Anteil des Ausgleichs, Zielton der Laengen, Belichtung (Haar ist im Film heller als in echt); gemessen in der fertigen Datei: a/(L+16) und b/(L+16) wie am echten Stueck (.065 und .323, Unsicherheit bei b rund 15 %)
g=lambda x,u,v:(lambda t:t*t*(3-2*t))(np.clip((x-u)/(v-u),0,1))
def grob(x,w,s,q=8):
    """gewichteter Mittelwert in der Umgebung: rechnet klein, das Ergebnis ist ohnehin weich"""
    k=lambda y:cv2.GaussianBlur(cv2.resize(y,None,fx=1/q,fy=1/q,interpolation=cv2.INTER_AREA),(0,0),s/q); n=k(w); return cv2.resize(k(x*w)/np.maximum(n,1e-4),(x.shape[1],x.shape[0]),interpolation=cv2.INTER_CUBIC)
def gewicht(L,a,b,m):
    """nur Haar: in der Maske, nicht Haut (roetlich), nicht Fingernaegel, nicht Schwarz"""
    s=cv2.GaussianBlur(a,(0,0),2.5); return m*(1-g(s,8.2,11.5))*g(L,16,34)
def blond(f,m,zug=ZUG,bz=B_ZIEL,az=A_ZIEL,hell=HELL,weit=WEIT):
    """f = Bild 0..1 (BGR, wie gefilmt), m = Haarmaske 0..1 in derselben Groesse"""
    L,a,b=cv2.split(cv2.cvtColor(f.astype(np.float32),cv2.COLOR_BGR2LAB)); w=gewicht(L,a,b,m.astype(np.float32))
    if w.sum()<500: return f
    a=a+w*(cv2.GaussianBlur(a,(0,0),3)-a); b=b+w*(cv2.GaussianBlur(b,(0,0),3)-b)          # Farbe steckt im Handyvideo nur in groben Bloecken: Kanten der Bloecke weg, Helligkeit bleibt scharf
    w0=w+1e-4; am,bm,lm=grob(a,w0,weit),grob(b,w0,weit),grob(L,w0,14); d=np.clip(L-lm,-16,16)
    s=g(L,24,56)*(1-.5*g(L,82,99)); a2=a+zug*(az-am)-.10*d; b2=b+zug*(bz-bm)-.16*d; a2,b2=a2*s+a*(1-s)*.5,b2*s+np.maximum(b,0)*(1-s)*.5
    y=((L+16)/116)**3; y=y*(1-(1-hell)*g(L,30,58)); L2=116*np.cbrt(y)-16; L2=L2+.16*d*g(L,35,60)
    r=np.clip(cv2.dilate(m.astype(np.float32),np.ones((9,9),np.uint8))-w,0,1)*g(L,34,50)*(1-g(b,7,14))*(1-g(a,4,7)); L2=L2+r*(np.minimum(L,grob(L2,w0,14))-L2); a2=a2+r*(az-a2); b2=b2+r*(.9*bz-b2); w=np.maximum(w,r)      # Saum: der blaue, helle Rand, den das Handy um das Haar zeichnet, liegt knapp ausserhalb der Maske; Wand, Haut und Pullover bleiben
    return f*(1-w[...,None])+np.clip(cv2.cvtColor(cv2.merge([L2,a2,b2]).astype(np.float32),cv2.COLOR_LAB2BGR),0,1)*w[...,None]
