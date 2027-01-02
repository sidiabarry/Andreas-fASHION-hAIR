"""dreh.py <id> fertig <aus.mp4> | still <t,t,...> <aus.jpg>: setzt ein Sprech-Reel zusammen.
Andreas Aufnahme im Takt des Tonschnitts (reels/<id>-ton.json), nur Blaustich raus; Gegenstaende aus Blender liegen an der echten Wand hinter Haar und Haenden (ort hinten) oder davor (vorn)."""
import sys,os,json,subprocess,math
import numpy as np,cv2
sys.argv[3:]=[os.path.abspath(x) if x.endswith(('.mp4','.jpg')) else x for x in sys.argv[3:]]   # Ausgabewege gelten ab dem Ordner, in dem man steht
import ort; B,R_=ort.B,ort.PLATZ; import koenig as K; from tageslicht import tageslicht; from blond import blond; K.licht=tageslicht
W,H,FPS=1080,1920,30; GROB=bool(os.environ.get('GROB')); ID=sys.argv[1]; E=json.load(open(f'{ort.PLAN}/{ID}.json')); T=json.load(open(f'{ort.PLAN}/{ID}-ton.json')); N=round(T['dauer']*FPS)
Z={v:sorted(json.load(open(f'{B}/v{v}.mp4.pts.json'))) for v in {p[0] for p in T['teile']}|{b['film'] for b in E.get('bilder',[])}}
def roh(t):
    """(Film, Rohbild, Einstellung, Sekunde in der Einstellung); E['bilder'] legt andere Aufnahmen ueber die Stimme"""
    n=round(t*FPS)
    for j,b in enumerate(E.get('bilder',[])):
        if b['von']-1e-6<=t<b['bis']-1e-6: return b['film'],ort.rohbild(Z[b['film']],b['in'],b['von'],b['bis'],n,b.get('tempo',1)),f'b{j}',t-b['von']
    i=[k for k,p in enumerate(T['teile']) if p[3]<=t+1e-6][-1]; p=T['teile'][i]; bis=T['teile'][i+1][3] if i+1<len(T['teile']) else T['dauer']; return p[0],ort.rohbild(Z[p[0]],p[1],p[3],bis,n),i,t-p[3]
POSE={}
def pose(n,o):
    """Lage des Gegenstands in diesem Bild (aus dem Auftrag an Blender)"""
    z=f"{ort.BL}/{ID}-{o['ding']}{'-grob' if GROB else ''}.json"
    if z not in POSE: POSE[z]={b['n']:b for b in json.load(open(z))['bilder']}
    return POSE[z].get(n-n%5 if GROB else n)
def korn(x,r=2,e=.004):
    """Rechenkorn in durchscheinendem Gewebe glaetten, Haerchen stehen lassen: gefuehrter Filter, nur wo die Flaeche im Mittel durchsichtig ist"""
    I=x[...,3]; B=lambda y:cv2.blur(y,(2*r+1,2*r+1)); mI=B(I); mx=B(x); a=(B(x*I[...,None])-mx*mI[...,None])/(B(I*I)-mI*mI+e)[...,None]; k=np.clip((.95-mI)/.35,0,1)[...,None]*.85; return x*(1-k)+(B(a)*I[...,None]+B(mx-a*mI[...,None]))*k
def ebene(n,o):
    """(RGBA vormultipliziert, Lage) im Rohbild"""
    d=f"{ort.BL}/z-{ID}-{o['ding']}"+('-grob' if GROB else ''); k=n-n%5 if GROB else n; p=f'{d}/{k:04d}.png'
    if not os.path.exists(p): return None
    a=cv2.imread(p,-1).astype(np.float32)/65535; x0,y0,x1,y1=o['feld']
    if o.get('fein'): a=np.dstack([a[...,:3]*a[...,3:],a[...,3:]]); a=korn(a); a[...,:3]/=np.maximum(a[...,3:],1e-4)
    if a.shape[1]!=x1-x0: a=np.clip(cv2.resize(a,(x1-x0,y1-y0),interpolation=cv2.INTER_AREA if a.shape[1]>x1-x0 else cv2.INTER_CUBIC),0,1)
    x=np.dstack([a[...,:3]*a[...,3:]*np.float32(o.get('hell',1.)),a[...,3:]]); w=cv2.resize(cv2.blur(4*a[...,3]*(1-a[...,3]),(11,11)),None,fx=.25,fy=.25,interpolation=cv2.INTER_AREA); m=cv2.resize(cv2.GaussianBlur(np.clip((w-.18)/.22,0,1),(0,0),1.5),(x1-x0,y1-y0))[...,None]   # breite halbdurchsichtige Zone = Bewegungsunschaerfe: dort das Korn der Rechnung glaetten
    f=cv2.GaussianBlur(x,(0,0),o.get('weich',.55)); return (f*(1-m)+cv2.GaussianBlur(x,(0,0),2.2)*m if m.max()>.02 and not o.get('fein') else f),pose(n,o)
def schatten(x,o,b):
    """Wurfschatten an der Wand: Licht kommt von links oben vorn; je weiter der Gegenstand vor der Wand haengt, desto weiter und weicher"""
    z=b.get('z',.075)+o.get('hoehe',.0); x0,y0,x1,y1=o['feld']; v=4; s=np.zeros((512,288),np.float32); q=cv2.resize(x[...,3],((x1-x0)//v,(y1-y0)//v),interpolation=cv2.INTER_AREA); s[y0//v:y0//v+q.shape[0],x0//v:x0//v+q.shape[1]]=q
    s=cv2.warpAffine(s,np.float32([[1,0,680*z/v],[0,1,530*z/v]]),(288,512)); s=cv2.GaussianBlur(s,(0,0),max(.8,130*z/v)); return cv2.resize(s,(1152,2048),interpolation=cv2.INTER_CUBIC)*o.get('schatten',.5)*min(1,1.15-.9*z)*(z<=o.get('schattenmax',9))
_y,_x=np.mgrid[-1:1:128j,-1:1:72j]; BASIS=np.stack([_x*0+1,_x,_y,_x*_x,_x*_y,_y*_y],-1).reshape(-1,6).astype(np.float32); _y,_x=np.mgrid[-1:1:512j,-1:1:288j]; BASIS4=np.stack([_x*0+1,_x,_y,_x*_x,_x*_y,_y*_y],-1).astype(np.float32)
def frei(q,n,f,WD={}):
    """1 = leere Wand, 0 = davor ist etwas (Andrea, Haar, Buegel, Clips, Haende). Abstand zur leeren Wand; die Automatik der Kamera (Helligkeit, Weissabgleich) wird als glatter Verlauf herausgerechnet, den nur sichere Wandstellen bestimmen"""
    if q.v not in WD:
        a,b=q.wand(); w=cv2.cvtColor(a.astype(np.float32),cv2.COLOR_BGR2LAB); u=np.ones((5,5),np.uint8); sk=np.float32([.9,1.5,.8]); WD[q.v]=w,cv2.resize(b,(72,128),interpolation=cv2.INTER_AREA).ravel()>.99,cv2.GaussianBlur(cv2.erode(b,np.ones((9,9))),(0,0),4),(cv2.erode(w,u)-w)*sk,(cv2.dilate(w,u)-w)*sk   # Spielraum an harten Kanten (Blatt gegen Wand): zwei Pixel Versatz sind kein Gegenstand
    F=cv2.cvtColor(f.astype(np.float32),cv2.COLOR_BGR2LAB); D=(F-WD[q.v][0])*np.float32([.9,1.5,.8]); m0=K.person(q,n,f); k=cv2.resize(D,(72,128),interpolation=cv2.INTER_AREA).reshape(-1,3); ok=WD[q.v][1]&(cv2.dilate(cv2.resize(m0,(72,128),interpolation=cv2.INTER_AREA),np.ones((5,5))).ravel()<.1); c=np.zeros((6,3),np.float32); c[0]=np.median(k[ok],0); g=18.
    for _ in range(6): r=np.sqrt(((k-BASIS@c)**2).sum(1)); w=ok&(r<g); g=max(3.,g*.6); c=np.linalg.lstsq(np.r_[BASIS[w],np.diag(np.float32([0,2,2,4,4,4]))],np.r_[k[w],np.zeros((6,3),np.float32)],rcond=None)[0]
    D=D-cv2.resize(BASIS4@c.astype(np.float32),(1152,2048),interpolation=cv2.INTER_LINEAR); D=D-np.clip(D,WD[q.v][3],WD[q.v][4]); d=np.sqrt((cv2.GaussianBlur(D,(0,0),1.2)**2).sum(2)); d=d*WD[q.v][2]+np.clip((52-F[...,0])*1.6,0,30)*(1-WD[q.v][2])   # wo sie immer sitzt, ist die Wand unbekannt: dort sperrt nur Dunkles (Haar) und die Personenmaske
    g=np.clip((d-5)/6,0,1); g=cv2.morphologyEx(g,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9)))
    st=(d.reshape(512,4,288,4).max((1,3))>12).astype(np.uint8); z,L,A,_=cv2.connectedComponentsWithStats(st,connectivity=8); gut=np.r_[False,A[1:,4]>=40]; kern=(gut[L]|(cv2.resize(m0,(288,512),interpolation=cv2.INTER_AREA)>.25)).astype(np.uint8)
    zone=cv2.GaussianBlur(cv2.resize(cv2.dilate(kern,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(7,7))).astype(np.float32),(1152,2048)),(0,0),4)
    o4=(((cv2.resize(g,(288,512),interpolation=cv2.INTER_AREA)>.5)&(kern>0))|(cv2.resize(m0,(288,512),interpolation=cv2.INTER_AREA)>.5)).astype(np.uint8); v4=cv2.morphologyEx(o4,cv2.MORPH_CLOSE,np.ones((29,1),np.uint8)).astype(np.float32)*(cv2.resize(WD[q.v][2],(288,512),interpolation=cv2.INTER_AREA)<.9)   # heller Holzbuegel vor ihrem Koerper: oben Clips, unten Haar, also gehoert das dazwischen dazu
    return (1-np.maximum(g*zone,np.clip(cv2.GaussianBlur(cv2.resize(v4,(1152,2048),interpolation=cv2.INTER_LINEAR),(0,0),1.5)*1.6-.3,0,1)))*(1-cv2.resize(m0,(1152,2048),interpolation=cv2.INTER_LINEAR))
def vergroessern(f,b,z):
    """echte Vergroesserung im Glas: Ausschnitt der Aufnahme selbst, zum Rand hin gewoelbt"""
    p=6/(6-b['z']-.02); cx,cy=576+(b['x']*1000-576)*p,1024+(b['y']*1000-1024)*p; r=.985*.21*1000*b.get('mass',1)*p; rx,ry=r*math.cos(math.radians(b['dreh'])),r*math.cos(math.radians(b['kipp'])); x0,x1,y0,y1=int(max(0,cx-r-2)),int(min(1152,cx+r+3)),int(max(0,cy-r-2)),int(min(2048,cy+r+3))
    if x1-x0<4 or y1-y0<4: return f
    y,x=np.mgrid[y0:y1,x0:x1].astype(np.float32); u,v=(x-cx)/rx,(y-cy)/ry; q=np.sqrt(u*u+v*v); g=(1/z)*(1+.42*np.clip(q,0,1)**4*(z-1)); s=cv2.remap(f.astype(np.float32),cx+(x-cx)*g,cy+(y-cy)*g,cv2.INTER_LANCZOS4,borderMode=cv2.BORDER_REFLECT); s=np.clip(s+.22*(s-cv2.GaussianBlur(s,(0,0),2)),0,1); s=s*(1-.28*np.clip((q-.72)/.28,0,1)**2)[...,None]; m=np.clip((1-q)*r,0,1)[...,None]; f=f.copy(); f[y0:y1,x0:x1]=f[y0:y1,x0:x1]*(1-m)+s*m; return f
def wehen(z,t,form,C={}):
    """Zeile an der Wand, die der Wind Buchstabe fuer Buchstabe bringt und mitnimmt. z['ruhe']=[[von,bis,her,hin],...]: von..bis steht sie; her/hin: -1 = links, 1 = rechts"""
    k=json.dumps(z)
    if k not in C:
        from PIL import Image,ImageDraw,ImageFont
        g=z['gr']; F=ImageFont.truetype(f"{K.HIER}/public/schrift/{'kursiv' if z.get('kursiv') else 'gerade'}.ttf",g); rg=np.random.default_rng(g+len(z['text'])); G=[]; x=0.
        for w in z['text'].split(' '):
            for i,ch in enumerate(w): m=Image.new('L',(2*g,2*g),0); ImageDraw.Draw(m).text((g-F.getlength(ch)/2,g*1.25),ch,255,F,anchor='ls'); G.append((x+F.getlength(w[:i+1])-F.getlength(ch)/2,np.asarray(m,np.float32)/255,rg.random(4)))
            x+=F.getlength(w)+g*.24
        C[k]=G,x-g*.24
    G,b=C[k]; g=z['gr']; x0=z['x']*form[1]-(0 if z.get('links') else b/2); y0=z['y']*form[0]+.32*g-.25*g; A=np.zeros(form,np.float32)
    for x,m,r in G:
        L=[]
        for a,e,her,hin in z['ruhe']: d=1.0+.35*r[1]; l=a-.30*x/b-.10*r[0]; s_=e+.30*x/b+.10*r[0]; L.append((max((l-t)/d,(t-s_)/d,0.),her if t<l else hin))      # 0 = steht, 1 = fort
        u,seite=min(L)
        if u>=1: continue
        e=u**1.6; al=1-np.clip((u-.3)/.7,0,1)**1.5; w=math.radians(seite*(25+95*r[1])*e*(1 if r[3]>.3 else -1)); sx=math.cos(math.radians(300*(r[2]-.2)*e)); sk=1+.35*e; cx=x0+x+seite*(430+420*r[2])*e; cy=y0-(60+330*r[3])*e+46*math.sin(5*u+6*r[0])*u
        M=np.float32([[math.cos(w)*sx*sk,-math.sin(w)*sk,0],[math.sin(w)*sx*sk,math.cos(w)*sk,0]]); h=int(g*1.45); M[:,2]=np.float32([h,h])-M[:,:2]@np.float32([g,g])+np.float32([cx-int(cx),cy-int(cy)]); q=cv2.warpAffine(m if e<.01 else cv2.GaussianBlur(m,(0,0),.2+5*e),M,(2*h,2*h),flags=cv2.INTER_LINEAR)*al
        X,Y=int(cx)-h,int(cy)-h; a,b_,c_,d_=max(0,X),max(0,Y),min(form[1],X+2*h),min(form[0],Y+2*h)
        if c_>a and d_>b_: A[b_:d_,a:c_]=np.maximum(A[b_:d_,a:c_],q[b_-Y:d_-Y,a-X:c_-X])
    return A
def haarmaske(v,n):
    """0..1 im Rohbild, aus haarmaske.py; fehlt sie, wird abgebrochen statt eine Strähne in falscher Farbe zu zeigen"""
    m=cv2.imread(f'{B}/hoch/v{v}/haar/{n:05d}.png',0)
    if m is None and not os.environ.get('ROHBILD'): raise RuntimeError(f'Haarmaske fehlt: Film {v} Bild {n}')
    return None if m is None else cv2.resize(m,(1152,2048),interpolation=cv2.INTER_CUBIC).astype(np.float32)/255
def quelle(v):
    q=K.Quelle(v)
    if v==4: q.haar=lambda n,f:f if (m:=haarmaske(4,n)) is None else (blond(f.astype(np.float32)/255,m)*255+.5).clip(0,255).astype(np.uint8)      # Topper: Laengen im Fensterblau, Ansatz im Lampengelb
    return q
Q={}; TX=[(z,K.schrift(z)) for z in E.get('texte',[])]
def bild(n):
    t=n/FPS; v,i,e,u=roh(t); q=Q[v] if v in Q else Q.setdefault(v,quelle(v)); f=q.bild(i).astype(np.float32); fr=None
    hin=[(o,x) for o in E['dinge'] if o['ort']=='hinten' and o['von']<=t<o['bis'] and (x:=ebene(n,o)) is not None]; wt=[(z,w) for z,w in TX if z.get('ort')=='wand' and z['at']<=t<z['bis']]
    if hin or wt: fr=frei(q,i,q.vor.get(i,f) if q.haar else f); fr=fr if not q.haar or (m:=haarmaske(v,i)) is None else fr*(1-np.clip(m*1.25-.1,0,1))      # ausgeglichenes Haar liegt farblich nah an der Wand: dort entscheidet die Maske
    def tinte(f,z,w):
        A=wehen(z,t,(2048,1152)) if 'ruhe' in z else K.ebene({**z,'bis':z['bis']+(.31 if z.get('hart') else 0)},w,t,(2048,1152),z['x']*1152,z['y']*2048)      # hart: steht bis zum Schnitt, ohne Blende
        if 'wisch' in z: A=A*np.clip((np.interp(t,*zip(*z['wisch']))-np.arange(1152,dtype=np.float32))/80,0,1)                # wisch=[[t,x],...]: ein Gegenstand zieht nach rechts weg und gibt die Schrift frei
        A=(A*fr)[...,None]; return f*(1-A*(1-np.float32([.13,.17,.24])*.9))
    for z,w in wt:
        if not z.get('vor'): f=tinte(f,z,w)
    for o,(x,b) in hin:
        f=f*(1-(np.clip(schatten(x,o,b),0,1)*fr)[...,None]); x0,y0,x1,y1=o['feld']; m=fr
        for a,b_,cx,cy,rx,ry in o.get('davor',[]):                                        # davor=[[von,bis,mitte x,y,radius x,y],...]: hier liegt der Gegenstand kurz vor allem (z. B. vor dem schnellen Buegelhaken, den die Maske nur halb erkennt)
            if a<=t<b_: yy,xx=np.ogrid[:2048,:1152]; m=np.maximum(m,np.clip((1-np.sqrt(((xx/1000-cx)/rx)**2+((yy/1000-cy)/ry)**2))*min(rx,ry)*80,0,1).astype(np.float32))
        m=m[y0:y1,x0:x1,None]; f[y0:y1,x0:x1]=f[y0:y1,x0:x1]*(1-x[...,3:]*m)+x[...,:3]*m
    for z,w in wt:
        if z.get('vor'): f=tinte(f,z,w)                                                # Schluesselwort: liegt vor den Dingen an der Wand, damit nichts die Buchstaben verdeckt
    for o in E['dinge']:
        if o['ort']!='vorn' or not o['von']<=t<o['bis'] or (x:=ebene(n,o)) is None: continue
        x,b=x; x0,y0,x1,y1=o['feld']; s=np.zeros((2048,1152),np.float32); s[y0:y1,x0:x1]=x[...,3]; s=cv2.GaussianBlur(cv2.warpAffine(s,np.float32([[1,0,26],[0,1,44]]),(1152,2048)),(0,0),22)*o.get('vornschatten',.5); f=f*(1-s[...,None])
        if o.get('lupe'): f=vergroessern(f,b,o['lupe'])
        f[y0:y1,x0:x1]=f[y0:y1,x0:x1]*(1-x[...,3:])+x[...,:3]
    c=E['kamera'][str(e)]; x,y,zo=K.kamera({'kamera':c},u)
    for s in E.get('stoss',[]):                                                       # kurzer Ruck, wenn etwas aufschlaegt
        if 0<=t-s['at']<.4: a=s['px']*math.exp(-11*(t-s['at'])); x+=a/1152*math.sin(70*(t-s['at'])); y+=a/2048*math.cos(63*(t-s['at'])); zo*=1+.012*math.exp(-9*(t-s['at']))
    k=W/1152*zo; bw,bh=W/k,H/k; x=np.clip(x*1152,bw/2,1152-bw/2); y=np.clip(y*2048,bh/2,2048-bh/2); o=cv2.warpAffine(f.astype(np.float32),np.float32([[k,0,W/2-k*x],[0,k,H/2-k*y]]),(W,H),flags=cv2.INTER_LANCZOS4 if k>1 else cv2.INTER_AREA)
    for z,w in TX:
        if z.get('ort')=='wand' or not z['at']<=t<z['bis']: continue
        A=K.ebene(z,w,t,(H,W),z['x'],z['y']); S=np.clip(cv2.resize(cv2.GaussianBlur(cv2.resize(A,(W//8,H//8),interpolation=cv2.INTER_AREA),(0,0),3.2),(W,H))*.95,0,.6)[...,None]; o=o*(1-S); A=A[...,None]; o=o*(1-A)+A*np.float32(z.get('farbe',[.882,.949,.984]))
    return (np.clip(o,0,1)*255+np.random.default_rng(n).random((H,W,1))).clip(0,255).astype(np.uint8)
def stueck(a):
    von,bis,z=a; s=int(os.environ.get('SPRUNG',1)); p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r',str(FPS/s),'-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int,format=yuv420p','-c:v','libx264','-preset','veryfast','-crf','8','-threads','1',z],stdin=subprocess.PIPE)
    for n in range(von,bis,s): p.stdin.write(bild(n).tobytes())
    p.stdin.close(); p.wait(); return z
if __name__=='__main__':
    from multiprocessing import Pool
    if sys.argv[2]=='still':
        t=[float(x) for x in sys.argv[3].split(',')]; I=Pool(4).map(bild,[round(x*FPS) for x in t]); k=float(os.environ.get('GR',.34)); I=[cv2.resize(x,None,fx=k,fy=k,interpolation=cv2.INTER_AREA) for x in I]; [cv2.putText(x,f'{a:.2f}',(6,18),0,.5,(0,255,255),1,16) for x,a in zip(I,t)]; c=int(os.environ.get('SP',8)); I+=[I[0]*0]*(-len(I)%c); cv2.imwrite(sys.argv[4],np.vstack([np.hstack(I[i:i+c]) for i in range(0,len(I),c)]),[1,88])
    else:
        # fertig: Bildteile nach out/teile, Mischung nach out, dann dieselbe Endfassung wie bei allen Reels (tools/master.py: Korn, Lautheit, H.264)
        z=sys.argv[3]; n_='stimme-'+ID; g=[i*N//4 for i in range(5)]; t_=f'{R_}/out/teile/{n_}'; os.makedirs(R_+'/out/teile',exist_ok=True)
        with Pool(4) as p: p.map(stueck,[(g[i],g[i+1],f'{t_}-{i}.mp4') for i in range(4)],chunksize=1)
        import shutil; shutil.copy(f'{B}/loop/{ID}-mix.wav',f'{R_}/out/{n_}.wav'); subprocess.run([sys.executable,R_+'/tools/master.py',n_,z],env={'KORN':'5',**os.environ},check=True)
