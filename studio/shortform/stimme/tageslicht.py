"""Blaustich ganz heraus: das Fenster wirft kaltes Licht auf warm abgestimmtes Lampenlicht, deshalb schimmert dunkles Haar blau.
Helligkeit bleibt Punkt fuer Punkt, wie gefilmt. Nur wer kuehler als neutral ist, wird auf einen Neutralton gezogen; im dunklen Mittelton, also im Haarglanz, ist er ganz leicht warm,
auf halbem Weg zu der Farbe, die dasselbe Haar im Lampenlicht hat (gemessen a 5-6, b 7-13). Warme Farben (Haut, Gold, Wand, Blond) bleiben unveraendert."""
import numpy as np,cv2
def tageslicht(bgr,s=2.6,ziel=1.2,warm=5.0,rot=3.6):
    f=bgr.astype(np.float32); f=f/255 if bgr.dtype==np.uint8 else f; L,a,b=cv2.split(cv2.cvtColor(f,cv2.COLOR_BGR2LAB)); g=lambda x,u,v:(lambda t:t*t*(3-2*t))(np.clip((x-u)/(v-u),0,1))
    h=g(L,10,22)*(1-g(L,60,76))*g(-b,-1,7); z=ziel+warm*h                               # h: wie sehr ist das blau angestrahltes dunkles Haar
    n=s*np.logaddexp(0,(b-z)/s)+z; w=np.clip((n-b)/12,0,1); a2=a+(np.clip(a,.2,2.)+rot*h-a)*w*.8
    return np.clip(cv2.cvtColor(cv2.merge([L,a2,n]).astype(np.float32),cv2.COLOR_LAB2BGR),0,1)
