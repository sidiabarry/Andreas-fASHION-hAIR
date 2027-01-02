"""leerraum.py: lernt aus den Bildern, in denen das Haar gerade woanders ist, wie der Raum dahinter aussieht, und findet Stellen, an denen die Haarmaske Raum statt Haar trifft (Tischseite, Fell, Wand).
Ablauf je Stueck: Kamerabewegung aus Punkten im leeren Raum, Belichtung angleichen, Mittel ohne Ausreisser = leerer Raum, dann Vergleich. Nur Flaechen, die an den Rand der Maske stossen; Loecher mitten im Haar entstehen nie.
Ergebnis je Bild: blau = Raum, gruen = einzelne Straehnen, die davor haengen."""
import cv2,numpy as np
h,w=1024,576; E=lambda r:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,)*2); g=lambda v,u,o:(lambda t:t*t*(3-2*t))(np.clip((v-u)/(o-u),0,1)); maske=None
lab=lambda q:cv2.cvtColor((q/255).clip(0,1).astype(np.float32),cv2.COLOR_BGR2LAB); rauh=lambda l:np.sqrt(np.maximum(cv2.blur(l*l,(9,9))-cv2.blur(l,(9,9))**2,0))
def weg(a,b,fa,fb):
    """Abbildung Bild a -> Bild b (Drehung, Zoom, Verschiebung) aus Punkten im leeren Raum"""
    P=cv2.goodFeaturesToTrack(a,300,.005,8,mask=fa*255)
    if P is None or len(P)<12: return np.eye(3)
    Q,s,_=cv2.calcOpticalFlowPyrLK(a,b,P,None,winSize=(21,21),maxLevel=3); R,t,_=cv2.calcOpticalFlowPyrLK(b,a,Q,None,winSize=(21,21),maxLevel=3); ok=(s.ravel()>0)&(t.ravel()>0)&(np.abs(R-P).reshape(-1,2).max(1)<.7); p,q=P.reshape(-1,2)[ok],Q.reshape(-1,2)[ok]
    if len(q): z=np.round(q).astype(int); ok=fb[z[:,1].clip(0,h-1),z[:,0].clip(0,w-1)]>0; p,q=p[ok],q[ok]
    if len(p)<10: return np.eye(3)
    m,i=cv2.estimateAffinePartial2D(p,q,method=cv2.RANSAC,ransacReprojThreshold=1.2); return np.vstack([m,[0,0,1]]) if m is not None and i.sum()>=10 else np.eye(3)
def gleich(s,f,z,zf):
    """Belichtung von s an z angleichen: je Kanal eine Gerade, gemessen auf gemeinsam leerem Raum"""
    s=s.astype(np.float32); q=f&zf; q[::2]=False; q[:,::2]=False
    if q.sum()<400: return s
    o=s.copy()
    for k in range(3):
        u,v=s[...,k][q],z[...,k][q]; p=np.polyfit(u,v,1)
        for _ in range(2): r=np.abs(np.polyval(p,u)-v); t=r<max(4,np.percentile(r,70)); p=np.polyfit(u[t],v[t],1)
        o[...,k]=s[...,k]*p[0]+p[1]
    return o
def stueck(x):
    FILM,a,b,da,fell=x; cv2.setNumThreads(1); da=set(da); u=a
    while u-1 in da and a-u<60: u-=1
    o=b
    while o+1 in da and o-b<60: o+=1
    N=[n for n in range(u,o+1) if n in da and (a<=n<=b or (n-u)%2==0)]; c=cv2.VideoCapture(FILM); [c.grab() for _ in range(u)]; B={}
    for n in range(u,o+1):
        if n in N: B[n]=c.read()[1]
        else: c.grab()
    F=[B[n] for n in N]; M=[maske(n) for n in N]; G=[cv2.cvtColor(f,cv2.COLOR_BGR2GRAY) for f in F]; frei=[cv2.erode((m<40).astype(np.uint8),E(6)) for m in M]; k0=int(np.argmin([abs(n-(a+b)/2) for n in N])); H=[None]*len(N); H[k0]=np.eye(3)
    for i in list(range(k0+1,len(N)))+list(range(k0-1,-1,-1)): j=i-1 if i>k0 else i+1; H[i]=H[j]@weg(G[i],G[j],frei[i],frei[j])
    W=[(cv2.warpPerspective(f,q,(w,h)),cv2.warpPerspective(l,q,(w,h),flags=cv2.INTER_NEAREST)>0) for f,l,q in zip(F,frei,H)]; pl,n_=W[k0][0].astype(np.float32),W[k0][1].copy()
    for runde in range(3):
        S=np.zeros((h,w,3),np.float32); Z=np.zeros((h,w),np.float32)
        for s,f in W: q=gleich(s,f,pl,n_); ok=f&((np.abs(q-pl).max(2)<14)|~n_) if runde else f; S+=q*ok[...,None]; Z+=ok
        pl=np.where(Z[...,None]>0,S/np.maximum(Z,1)[...,None],0); n_=Z>=(3 if runde else 1)
    PL=lab(pl); PR=rauh(PL[...,0]); gut=n_&(PL[...,2]<10); O=[]; D={}; Q={}      # nur graue Flaechen: vor warmer Wand faellt ein Fehler nicht auf, der goldene Ansatz saehe ihr aber zu aehnlich
    for i,n in enumerate(N):
        if a-3<=n<=b+3: q=lab(gleich(*W[i],pl,n_)); d=cv2.GaussianBlur(np.sqrt(((q-PL)**2).sum(2)),(0,0),2); r=rauh(q[...,0])-PR; D[n]=((d<3.8)&(r<.9)&gut).astype(np.uint8),((d<6.5)&(r<2.4)&gut).astype(np.uint8),((d<16)&gut).astype(np.uint8); Q[n]=g(cv2.GaussianBlur(q[...,0]-PL[...,0],(0,0),1.3),2,5.2)*g(PL[...,0],38,50)*(1-g(PR,1.2,2.4))*(not fell)*cv2.GaussianBlur(cv2.erode(gut.astype(np.float32),E(3)),(0,0),1.5)      # heller als der leere Raum: eine Straehne davor. Gemessen: leerer Tisch -1 bis 2, Straehnen 4 bis 15. Nicht auf Fell ('raum von bis fell'), das ist selbst streifig
    for i,n in enumerate(N):
        if not a<=n<=b: continue
        sicher=D[n][0].copy(); M_=np.linalg.inv(H[i]); m=M[i]>76      # sicher: hier oder in einem der Nachbarbilder eindeutig Raum; moeglich: aehnlich genug. Gewachsen wird nur von sicheren Stellen aus, hoechstens 12 Bildpunkte
        for j in range(n-3,n+4):
            if j!=n and j in D: sicher|=cv2.erode(D[j][0],E(2))
        mgl=cv2.warpPerspective(D[n][1],M_,(w,h),flags=cv2.INTER_NEAREST)&m; z=cv2.morphologyEx(cv2.warpPerspective(sicher&D[n][1],M_,(w,h),flags=cv2.INTER_NEAREST)&m,cv2.MORPH_OPEN,E(3))
        for _ in range(4): z=cv2.dilate(z,E(3))&mgl
        z=cv2.morphologyEx(z,cv2.MORPH_CLOSE,E(6))&m; z|=cv2.morphologyEx(z,cv2.MORPH_CLOSE,E(11))&m&cv2.warpPerspective(D[n][2],M_,(w,h),flags=cv2.INTER_NEAREST); aus=cv2.dilate((~m).astype(np.uint8),E(4)); k,l,st,_=cv2.connectedComponentsWithStats(z.astype(np.uint8)); z=np.zeros((h,w),np.uint8)
        for j in range(1,k):
            if st[j,4]>=300 and (aus[l==j]>0).sum()>=25: z[l==j]=1
        if not z.any(): O.append((n,None)); continue
        re=(m&(z==0)).astype(np.uint8); kern=cv2.morphologyEx(re,cv2.MORPH_OPEN,E(4)); k,l,st,_=cv2.connectedComponentsWithStats(kern); nah=cv2.dilate(z,E(7))      # Splitter am Rand der herausgenommenen Flaeche mitnehmen
        for j in range(1,k):
            if st[j,4]<700 and nah[l==j].any(): kern[l==j]=0
        z=z|(re&(cv2.dilate(kern,E(3))==0)&nah); o=np.zeros((h,w,3),np.uint8); o[...,0]=z*255; o[...,1]=cv2.warpPerspective(Q[n].astype(np.float32),M_,(w,h)).clip(0,1)*255; O.append((n,o))
    return a,b,O
