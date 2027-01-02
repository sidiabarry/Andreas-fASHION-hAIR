"""krone.py: eine Krone aus 72 Einzelteilen, die als Collier um Andrea schweben und sich Teil fuer Teil zusammensetzen (Edit „Alles selbst gemacht").
Reihenfolge der Teile: 6 Reifstuecke, 6 grosse Zacken, 6 kleine Zacken, 6 Steine (Email im Ton ihres Haars), 6 grosse Perlen, 6 kleine Perlen, 36 Perlchen auf dem Reif.
Lage: x,y,z,kipp,dreh,roll,mass = Krone; u = je Teil 0 (schwebt) bis 1 (sitzt), negativ = fliegt aus der Lage `weg` davon; mitte, ring = Mitte und Drehwinkel des Colliers; t = Zeit fuers Schweben"""
import math,random,bpy
from mathutils import Vector,Quaternion,Matrix
NT=72; R0=.150
def bau(r):
    netz,drehteil,messing,stoff,leer,C,AUF=[r[k] for k in ('netz','drehteil','messing','stoff','leer','C','AUF')]; rn=random.Random(8)
    def glanz(m,e): b=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED'); b.inputs['Emission Color'].default_value=(1,.56,.13,1); b.inputs['Emission Strength'].default_value=e; return m
    GO=glanz(messing('gold',.17,(1.,.66,.21)),.08); G2=glanz(messing('gold2',.26,(.96,.54,.13)),.06); PE=stoff('perle',(.93,.86,.76),0,.20,Coat_Weight=.9,Coat_Roughness=.06,Emission_Strength=.05,Emission_Color=(1,.93,.84,1))[0]; EM=stoff('email',(.060,.020,.008),0,.12,Coat_Weight=1,Coat_Roughness=.02)[0]
    auf=lambda th,u,v,w=0:Vector(((R0+.16*v+1.1*v*v+w)*math.sin(th+u/R0),v,(R0+.16*v+1.1*v*v+w)*math.cos(th+u/R0)))                 # Zeichnung (Breite u, Hoehe v) auf den leicht ausgestellten Kronenmantel gelegt
    def rohr(P,rad,m,zu=False,k=10):
        """Draht entlang der Punkte P; rad = Zahl oder Liste"""
        n=len(P); V=[];F=[]; N=None
        for i in range(n):
            a,b=(P[(i-1)%n],P[(i+1)%n]) if zu else (P[max(0,i-1)],P[min(n-1,i+1)]); t=(b-a).normalized()
            if N is None: N=t.orthogonal().normalized()
            N=(N-t*N.dot(t)).normalized(); B=t.cross(N); q=rad[i] if isinstance(rad,list) else rad; V+=[P[i]+(N*math.cos(2*math.pi*j/k)+B*math.sin(2*math.pi*j/k))*q for j in range(k)]
        for i in range(n if zu else n-1): F+=[(i*k+j,((i+1)%n)*k+j,((i+1)%n)*k+(j+1)%k,i*k+(j+1)%k) for j in range(k)]
        if not zu: F+=[tuple(range(k))[::-1],tuple(range((n-1)*k,n*k))]
        return V,F,m
    def kugel(p,rad,m,n=20,s=(1,1,1),ax=None):
        V=[];F=[]; h=n//2; ax=ax or (Vector((1,0,0)),Vector((0,1,0)),Vector((0,0,1)))
        for i in range(h+1):
            for j in range(n): a,b=math.pi*i/h,2*math.pi*j/n; V.append(p+ax[0]*(rad*s[0]*math.sin(a)*math.cos(b))+ax[1]*(-rad*s[1]*math.cos(a))+ax[2]*(rad*s[2]*math.sin(a)*math.sin(b)))
        for i in range(h): F+=[(i*n+j,(i+1)*n+j,(i+1)*n+(j+1)%n,i*n+(j+1)%n) for j in range(n)]
        return V,F,m
    def bez(a,b,c,d,n=22): return [tuple((1-s)**3*a[i]+3*(1-s)**2*s*b[i]+3*(1-s)*s*s*c[i]+s**3*d[i] for i in (0,1)) for s in [q/n for q in range(n+1)]]
    spi=lambda x,y,r0,r1,w0,dr,n=30:[(x+(r0+(r1-r0)*s)*math.cos(w0+dr*s),y+(r0+(r1-r0)*s)*math.sin(w0+dr*s)) for s in [q/n for q in range(n+1)]]
    TE=[]                                                                                   # je Teil: (Schwerpunkt in der Krone, Lager)
    def teil(G):
        """mehrere Netze zu einem Teil, um seinen Schwerpunkt zentriert"""
        A=[v for V,_,_ in G for v in V]; lo=[min(v[i] for v in A) for i in range(3)]; hi=[max(v[i] for v in A) for i in range(3)]; c=Vector([(a+b)/2 for a,b in zip(lo,hi)]); e=leer(f'teil{len(TE)}'); e.rotation_mode='QUATERNION'; M={}
        for V,F,m in G:
            W,H=M.setdefault(m.name,([],[])); k=len(W); W+=[tuple(v-c) for v in V]; H+=[tuple(k+i for i in f) for f in F]
        for nm,(W,H) in M.items(): o=netz(f'n{len(TE)}{nm}',W,H,bpy.data.materials[nm]); o.parent=e
        TE.append((c,e))
    th=lambda i,ve=0:2*math.pi*(i+ve)/6
    for i in range(6):                                                                      # Reif: gewoelbtes Band mit zwei Wulsten
        a,b=th(i,-.5)+.0015,th(i,.5)-.0015; n=26; W=[a+(b-a)*q/n for q in range(n+1)]; pr=[(-.0030,.002),(-.0030,.030),(.0005,.030),(.0030,.023),(.0036,.016),(.0030,.009),(.0005,.002)]; V=[auf(w,0,v,q) for w in W for q,v in pr]; k=len(pr)
        F=[(x*k+j,x*k+(j+1)%k,(x+1)*k+(j+1)%k,(x+1)*k+j) for x in range(n) for j in range(k)]+[tuple(range(k))[::-1],tuple(range(n*k,n*k+k))]; seil=lambda v,ra,ph:[auf(a+(b-a)*q/150,0,v+ra*math.sin(ph+q*.62),ra*math.cos(ph+q*.62)) for q in range(151)]
        teil([(V,F,G2)]+[rohr([auf(w,0,v) for w in W],.0040,GO) for v in (.0015,.0305)]+[rohr(seil(v,.0021,p),.0017,GO,k=6) for v in (.0365,) for p in (0,math.pi)])
    sp=lambda K:[(-x,y) for x,y in K]; V0=.036
    for i in range(6):                                                                      # grosse Zacke: Zwiebelbogen, innen ein Tropfen, unten zwei Schnecken
        z=lambda K,rad,m,zu=False:rohr([auf(th(i),x,V0+y) for x,y in K],rad,m,zu); l=bez((-.006,.001),(-.056,.016),(-.030,.056),(0,.084)); q=bez((0,.016),(-.027,.030),(-.015,.050),(0,.062)); s=spi(-.024,.0135,.0115,.0030,-1.2,8.2)
        t=[auf(th(i),.62*x,V0+.039+.62*(y-.039),.001) for x,y in q+sp(q)[::-1][1:-1]]; c=auf(th(i),0,V0+.037,.0050); n=len(t)
        teil([z(l,.0036,GO),z(sp(l),.0036,GO),z(q+sp(q)[::-1][1:-1],.0027,G2,True),(t+[c],[(j,(j+1)%n,n) for j in range(n)],EM)]+[z(k,[.0027-.0011*j/30 for j in range(31)],GO) for k in (s,sp(s))]+[kugel(auf(th(i),x,V0+.0135),.0042,GO) for x in (-.024,.024)]+[kugel(auf(th(i),0,V0+.0865),.0058,GO)])
    for i in range(6):                                                                      # kleine Zacke
        z=lambda K,rad,m:rohr([auf(th(i,.5),x,V0+y) for x,y in K],rad,m); l=bez((-.020,.001),(-.030,.018),(-.009,.030),(0,.046)); q=bez((-.004,.001),(-.020,.010),(-.010,.022),(0,.029))
        teil([z(l,.0031,GO),z(sp(l),.0031,GO),z(q,.0021,G2),z(sp(q),.0021,G2),kugel(auf(th(i,.5),0,V0+.048),.0046,GO)])
    for i in range(6):                                                                      # Steine in Haarfarbe auf dem Reif
        c=auf(th(i),0,.016,.0045); nx=auf(th(i),1e-3,.016)-auf(th(i),0,.016); nx.normalize(); ny=Vector((0,1,0)); nz=nx.cross(ny); ax=(nx,ny,nz); teil([kugel(c,.0100,EM,28,(1.25,.92,.62),ax),rohr([c+nx*(.0131*math.cos(w))+ny*(.0098*math.sin(w))-nz*.0010 for w in [2*math.pi*j/40 for j in range(40)]],.0021,GO,True)])
    for i in range(6): p=auf(th(i),0,V0+.1015); teil([kugel(p,.0118,PE,32),kugel(p-Vector((0,.0105,0)),.0052,GO,16,(1,.5,1))])
    for i in range(6): p=auf(th(i,.5),0,V0+.0600); teil([kugel(p,.0086,PE,28)])
    for i in range(36): teil([kugel(auf(th(i/6,1/12),0,.0015,.0062),.0036,PE,14)])
    assert len(TE)==NT
    # Schwebeplaetze: geordnet wie ein Collier um sie herum; innen die Goldteile, aussen 48 Perlen; alle Spitzen zeigen nach aussen
    WI,RA,TH=[],[],[th(i) for i in range(6)]*2+[th(i,.5) for i in range(6)]+[th(i) for i in range(12)]+[th(i,.5) for i in range(6)]+[th(i/6,1/12) for i in range(36)]
    for i in range(6): WI.append(60*i)
    for v,n in ((30,6),(45,6),(16.5,6),(30,6),(45,6)): WI+=[60*i+v for i in range(n)]
    WI+=[60*(j//6)+7.5*(0,1,2,3,5,7)[j%6] for j in range(36)]; RA=[1]*24+[AUF.get('perlring',1.155)]*48
    RX,RY=AUF.get('ring',(.345,.425)); DR=[(rn.uniform(0,6.28),rn.uniform(0,6.28),rn.uniform(.25,.45),rn.uniform(.10,.17)) for _ in range(NT)]; alt=[None]*NT; X3,Y3,Z3=Vector((1,0,0)),Vector((0,1,0)),Vector((0,0,1))
    def st(b):
        R=math.radians; lage=lambda b:Matrix.Translation((b['x'],-b['y'],b.get('z',.24)))@Matrix.Rotation(R(b.get('roll',0)),4,'Z')@Matrix.Rotation(R(b.get('kipp',12)),4,'X')@Matrix.Rotation(R(b.get('dreh',0)),4,'Y'); K1=lage(b); K2=lage(dict(zip(('x','y','z','kipp','roll','dreh','mass'),b['weg']))) if 'weg' in b else K1; ma=b.get('mass',1); t=b.get('t',0); hx,hy=b.get('mitte',(.435,.70))
        for i,(c,e) in enumerate(TE):
            u=b['u'][i]; K=K1 if u>=0 else K2; qk=K.to_quaternion(); u=abs(u); p0,p1,f,z=DR[i]; w=R(WI[i]+b.get('ring',0)); ra=RA[i]+.012*math.sin(f*6.28*t+p0); x,y=hx+RX*ra*math.sin(w),hy-RY*ra*math.cos(w); k=(6-z)/6; h=Vector((.576+(x-.576)*k,-(1.024+(y-1.024)*k),z)); ta=Vector((math.cos(w),-math.sin(w),0))
            q0=Quaternion(Z3,-math.atan2(RY*math.sin(w),RX*math.cos(w)) if i<24 else -w)@Quaternion(X3,.16*math.sin(f*5*t+p1))@Quaternion(Y3,.34*math.sin(f*6.28*t+p0)-TH[i])
            e.location=h.lerp(K@(c*ma),u)+ta*(.13*math.sin(math.pi*u)*(1-u*.5)); v=min(1,u**.8); q=q0.slerp(qk if q0.dot(qk)>=0 else -qk,v)
            if alt[i] is not None: q.make_compatible(alt[i])
            alt[i]=q.copy(); e.rotation_quaternion=q; e.scale=(ma*(1+(.17 if i<24 else .45 if i>35 else .2)*(1-v)),)*3
    return st
