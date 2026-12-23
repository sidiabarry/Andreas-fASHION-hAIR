import cv2,numpy as np,json
from scipy.ndimage import gaussian_filter1d
cap=cv2.VideoCapture('base30.mp4')
def frames(a,b):
    cap.set(cv2.CAP_PROP_POS_FRAMES,a); r=[]
    for _ in range(b-a): r.append(cap.read()[1])
    return r
def track(a,b,seed,pts,r=17,s=22,th=.55):
    fr=[cv2.cvtColor(f,cv2.COLOR_BGR2GRAY) for f in frames(a,b)]; n=len(fr); si=seed-a; out={}
    for k,(x,y) in pts.items():
        P=np.zeros((n,2)); Q=np.zeros(n)
        for d in (1,-1):
            c=np.array([x,y],float); vel=np.zeros(2); T0=T=fr[si][int(y)-r:int(y)+r+1,int(x)-r:int(x)+r+1]
            i=si; P[si]=c; Q[si]=1
            while 0<=i+d<n:
                i+=d; g=c+vel*.6; X,Y=int(round(g[0])),int(round(g[1])); x0,y0=X-r-s,Y-r-s
                W=fr[i][max(0,y0):Y+r+s+1,max(0,x0):X+r+s+1]
                m1=cv2.matchTemplate(W,T,cv2.TM_CCOEFF_NORMED); m2=cv2.matchTemplate(W,T0,cv2.TM_CCOEFF_NORMED); m=.5*m1+.5*m2
                _,v,_,l=cv2.minMaxLoc(m); nc=np.array([max(0,x0)+l[0]+r,max(0,y0)+l[1]+r],float); vel=nc-c; c=nc; P[i]=c; Q[i]=v
                if v>th: xx,yy=int(c[0]),int(c[1]); T=fr[i][yy-r:yy+r+1,xx-r:xx+r+1]
        P=np.stack([gaussian_filter1d(P[:,0],1.6),gaussian_filter1d(P[:,1],1.6)],1); out[k]={'p':P.round(2).tolist(),'q':float(Q.min().round(2))}
        print(k,'min',Q.min().round(2))
    return {'start':a,'pts':out}
R={'back':track(240,352,258,{'c1':(183,488),'c2':(250,595),'c3':(335,496),'c4':(191,626),'c5':(322,628),'vb':(257,576)}),
   'front':track(894,972,927,{'vl':(219,473),'vb':(269,585),'vr':(359,471)})}
json.dump(R,open('track.json','w'))
def draw(t,key):
    i=round(t*30); f=frames(i,i+1)[0]; k=i-R[key]['start']
    for n,v in R[key]['pts'].items(): cv2.circle(f,tuple(int(a) for a in v['p'][k]),7,(0,0,255),2); cv2.putText(f,n,tuple(int(a)+9 for a in v['p'][k]),0,.6,(0,0,255),2)
    return f[330:760,40:520]
cv2.imwrite('trk.jpg',np.hstack([draw(8.05,'back'),draw(9.4,'back'),draw(10.2,'back'),draw(11.2,'back'),draw(29.9,'front'),draw(32.2,'front')]))
