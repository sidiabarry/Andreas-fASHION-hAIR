"""wendeschild.py: emailliertes Wendeschild im Messingrahmen, das an Ketten von einer Messingstange haengt (Edit „Tschüss!").
Es klappt um seine Querachse und zeigt jedes Mal ein anderes Wort. Bei „Verlängerung" laufen die Ketten aus, bei „Verdichtung" werden es mehr: die Stange ist die Tresse, die Ketten sind das Haar.
Lage: x,y = Mitte der Stange, mass = Groesse, lang = Kettenlaenge, pendel = Ausschlag der Ketten (Grad), dicht = 0..1 Anteil der inneren Ketten, innen = ihr eigener Ueberschwinger,
      kipp = Drehung der Platte (Grad, 180 je Wort), v,h = Inhalt vorn/hinten (Name der Oberflaeche), minute = Zeiger in Minuten"""
import math,bpy
HB,HH=.215,.137; PB,PH=.1985,.1205; GL=.0118; NK=21      # halbe Breite/Hoehe Rahmen und Platte, Gliedabstand, Zahl der Ketten
def bau(r):
    netz,drehteil,messing,stoff,leer,ring,platte,bild,knoten,an,C,AUF,R=[r[k] for k in ('netz','drehteil','messing','stoff','leer','ring','platte','bild','knoten','an','C','AUF','R')]
    M,M2=messing(),messing('dunkel',.30,(.74,.47,.16)); O=leer('alles'); S=leer('stange',O); H=leer('haenger',O); K=leer('platte',H)
    def quer(o): o.rotation_euler=(0,math.pi/2,0); return o
    a=.204; st=quer(drehteil('stab',[(0,-a),(.0068,-a),(.0068,a),(0,a)],M,40)); an(S,st)
    for s in (-1,1):
        k=quer(drehteil('knauf',[(0,0),(.0088,0),(.0098,.004),(.0078,.009),(.0078,.013),(.0125,.018),(.0158,.027),(.0150,.037),(.0100,.045),(.0055,.049),(.0062,.053),(0,.056)],M,48)); k.location=(s*a,0,0); k.rotation_euler=(0,s*math.pi/2,0)
        ro=drehteil('rosette',[(0,-.052),(.026,-.052),(.027,-.048),(.022,-.044),(.012,-.041),(.0062,-.036),(.0062,-.006),(0,-.006)],M2,60); ro.location=(s*.134,0,0); oe=quer(ring('schelle',.0092,.0036,M2,40,14)); oe.location=(s*.134,0,0); an(S,k,ro,oe)
    def rohr(name,P,rad,m,k=16):
        """geschlossener Messingzug durch die Punkte P in der Ebene"""
        n=len(P); V=[]
        for i in range(n):
            (x0,y0),(x1,y1)=P[i-1],P[(i+1)%n]; l=math.hypot(x1-x0,y1-y0); nx,ny=-(y1-y0)/l,(x1-x0)/l; V+=[(P[i][0]+nx*rad*math.cos(w),P[i][1]+ny*rad*math.cos(w),rad*math.sin(w)) for w in [2*math.pi*j/k for j in range(k)]]
        return netz(name,V,[(i*k+j,((i+1)%n)*k+j,((i+1)%n)*k+(j+1)%k,i*k+(j+1)%k) for i in range(n) for j in range(k)],m)
    eck=lambda b,h,e,n=12:[(sx*(b-e)+e*math.cos(w),sy*(h-e)+e*math.sin(w)) for sx,sy,a0 in ((1,1,0),(-1,1,90),(-1,-1,180),(1,-1,270)) for w in [R(a0+90*i/n) for i in range(n+1)]]
    an(H,rohr('rahmen',eck(HB,HH,.030),.0072,M))
    for s in (-1,1):
        p=quer(drehteil('zapfen',[(0,-.012),(.0046,-.012),(.0046,.006),(.0085,.008),(.0098,.013),(.0070,.019),(0,.021)],M2,32)); p.location=(s*HB,0,0); p.rotation_euler=(0,s*math.pi/2,0); an(H,p)
    X=[-.190+.380*i/(NK-1) for i in range(NK)]
    for x in X: o=ring('oese',.0062,.0021,M2,24,10); o.location=(x,HH+.0105,0); an(H,o)
    # Platte: Kante aus Messing, beide Seiten leicht gewoelbtes Email
    E=eck(PB,PH,.021); n=len(E); d=.0052; ka=netz('kante',[(x,y,z) for z,f in ((-d,.992),(-d*.5,1.0),(d*.5,1.0),(d,.992)) for x,y in [(x*f,y*f) for x,y in E]],[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(3) for i in range(n)],M); an(K,ka)
    def seite(tex,sp):
        m,N,L,b=stoff(f'{tex}{sp}',rau=.34,Coat_Weight=1.,Coat_Roughness=.03); t=bild(N,f'wende-{tex}.png'); g=bild(N,f'wende-{tex}-gold.png',True); L.new(t.outputs['Color'],b.inputs['Base Color']); L.new(g.outputs['Color'],b.inputs['Metallic'])
        bu=N.new('ShaderNodeBump'); bu.inputs['Strength'].default_value=.35; bu.inputs['Distance'].default_value=.0010; bw=N.new('ShaderNodeRGBToBW'); L.new(t.outputs['Color'],bw.inputs[0]); L.new(bw.outputs[0],bu.inputs['Height']); bu.invert=True; L.new(bu.outputs['Normal'],b.inputs['Normal'])
        no=N.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value=11; co=N.new('ShaderNodeTexCoord'); L.new(co.outputs['Object'],no.inputs['Vector']); b2=N.new('ShaderNodeBump'); b2.inputs['Strength'].default_value=.16; b2.inputs['Distance'].default_value=.004; L.new(no.outputs[0],b2.inputs['Height']); L.new(b2.outputs['Normal'],b.inputs['Coat Normal'])      # Email ist nie ganz eben: die Spiegelung schwimmt leicht
        nx,ny=48,30; V=[];F=[]; rf=.021
        for j in range(ny+1):
            for i in range(nx+1):
                x,y=(i/nx*2-1)*PB*.992,(j/ny*2-1)*PH*.992; ax,ay,cx,cy=abs(x),abs(y),PB*.992-rf,PH*.992-rf
                if ax>cx and ay>cy: q=max(ax-cx,ay-cy)/max(math.hypot(ax-cx,ay-cy),1e-9); x,y=math.copysign(cx+(ax-cx)*q,x),math.copysign(cy+(ay-cy)*q,y)
                V.append((x,y,sp*(d+.0070*(1-(x/PB)**2)**.5*(1-(y/PH)**2)**.5)))
        F=[(j*(nx+1)+i,j*(nx+1)+i+1,(j+1)*(nx+1)+i+1,(j+1)*(nx+1)+i)[::sp] for j in range(ny) for i in range(nx)]
        o=netz(f'{tex}{sp}',V,F,m,uv=lambda c:(.5+c.x/PB/1.984,.5+sp*c.y/PH/1.984)); o.parent=K; return o
    T=AUF.get('seiten',['tschuess','hallo','neu','uhr','phoenix']); F={(t,sp):seite(t,sp) for t in T for sp in (1,-1)}
    # Zeiger auf beiden Seiten moeglich; die Rueckseite steht auf dem Kopf und wird beim Klappen richtig herum
    SZ,*_=stoff('zeigerschwarz',(.012,.010,.009),.2,.25); Z={}
    breg=lambda l,b0,b1:[(-b0*.55,-l*.20),(b0*.55,-l*.20),(b0*.42,0),(b1,l*.60),(.0007,l),(-.0007,l),(-b1,l*.60),(-b0*.42,0)]
    for sp in (1,-1):
        u=leer(f'werk{sp}',K); u.location=(0,0,sp*(d+.0070)); u.rotation_euler=(0 if sp>0 else math.pi,0,0); h1=platte('stunde',breg(.062,.0095,.0085),.0020,SZ,.0006); h1.location=(0,0,.0022); h2=platte('minute',breg(.0985,.0078,.0055),.0020,SZ,.0006); h2.location=(0,0,.0058); nb=drehteil('nabe',[(0,.0115),(.0055,.0110),(.0082,.0085),(.0082,0)],M,40); an(u,h1,h2,nb); Z[sp]=(u,h1,h2,nb)
    # Ketten: Glieder wandern mit dem Schild, was ueber der Stange laege, ist aufgerollt und unsichtbar
    me=ring('glied',.0060,.0019,M,20,8,.74,1.28); ng=int(.24/GL)+2; GK=[]
    for k,x in enumerate(X):
        Gk=[]
        for i in range(ng): g=bpy.data.objects.new(f'g{k}-{i}',me.data); C.objects.link(g); g.parent=O; g.rotation_euler=(0,R(90 if i%2 else 8),0); g.hide_render=True; Gk.append(g)
        GK.append(Gk)
    me.hide_render=True
    rang=[sorted(range(1,NK-1),key=lambda k:(min(k,NK-1-k),k)).index(k) if 0<k<NK-1 else -1 for k in range(NK)]
    def st(b):
        L_=b['lang']; w=R(b.get('pendel',0)); O.location=(b['x'],-b['y'],b.get('z',.056)); O.scale=(b.get('mass',1),)*3; H.location=(L_*math.sin(w),-L_*math.cos(w)-HH-.0165,0); H.rotation_euler=(R(b.get('nick',0)),0,R(b.get('schief',0))); K.rotation_euler=(R(b['kipp']),0,0)
        for (t,sp),o in F.items(): o.hide_render=t!=(b['v'] if sp>0 else b['h'])
        for sp,(u,h1,h2,nb) in Z.items():
            an_='uhr'==(b['v'] if sp>0 else b['h'])
            for o in (h1,h2,nb): o.hide_render=not an_
            mi=b.get('minute',0); h2.rotation_euler=(0,0,-2*math.pi*mi/60); h1.rotation_euler=(0,0,-2*math.pi*(mi/720+b.get('stunde',0)/12))
        di=b.get('dicht',0)*(NK-2+3)
        for k,x in enumerate(X):
            u=1. if rang[k]<0 else min(1.,max(0.,(di-rang[k])/3)); l=L_*u
            for i,g in enumerate(GK[k]):
                s=max(0.,l-GL*(i+.35)); g.hide_render=s<=.001 or u<=.01; g.location=(x+s*math.sin(w),-s*math.cos(w),0)
    return st
