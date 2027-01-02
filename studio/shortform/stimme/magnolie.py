"""magnolie.py: Magnolienzweig, der wie im Zeitraffer waechst und aufblueht. requisit.py ruft bau() auf.
AUF: ast=[[x,y,z],...] (Rohbild/1000, y nach unten), dicke, blueten=[{s,ort:[x,y,z],achse:[x,y,z],achse0,l,saat}, ...] (s = Stelle am Ast 0..1, achse mit y nach oben, achse0 = solange sie Knospe ist, l = Laenge eines Blatts)
Lage: g = wie weit der Ast gewachsen ist (0..1), o = Oeffnung je Bluete (0 Knospe im Pelz .. 1 ganz offen), nick = Nicken je Bluete x,y in Grad (flach hintereinander), w = Durchbiegung der Spitze"""
import math,bpy,numpy as np
NU,NV=24,11; U_=np.linspace(0,1,NU); V_=np.linspace(-1,1,NV); FEIN_=np.linspace(0,1,61)
glatt=lambda x:(lambda u:u*u*(3-2*u))(np.clip(x,0,1)); mix=lambda a,b,k:a+(b-a)*k; norm=lambda v:v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-9)
BREIT=np.interp(FEIN_,[0,.06,.18,.35,.52,.66,.78,.88,.945,.985,1],[.20,.24,.38,.68,.92,1,.95,.77,.53,.25,.03]); BREIT=np.convolve(np.pad(BREIT,2,'edge'),[.1,.2,.4,.2,.1],'valid')
def blatt(u,v,L,p0,p1,breite,rho,k,r0,aus,welle=(0,0,0),seite=0.):
    """Blattflaeche um die Achse z. u laengs, v quer (gleich lange Felder). p0,p1 = Neigung am Grund und an der Spitze (Grad gegen die Achse), k = 0 um die Achse gewickelt .. 1 frei gewoelbt mit Halbmesser rho"""
    ph=np.radians(p0+(p1-p0)*FEIN_**.95); h=FEIN_[1]; r=np.r_[0,np.cumsum((np.sin(ph[1:])+np.sin(ph[:-1]))*h/2)]*L+r0; z=np.r_[0,np.cumsum((np.cos(ph[1:])+np.cos(ph[:-1]))*h/2)]*L
    R,Z,PH,B=(np.interp(u,FEIN_,x) for x in (r,z,ph,BREIT*breite*L)); q=1/mix(1/np.maximum(R+aus,.045*L),1/(rho*L),k); a=np.clip(v*B*q**-1,-2.5,2.5); quer=q*np.sin(a); ein=q*(1-np.cos(a))-aus
    ein=ein+L*k*(.026*v*v*np.sin(2*math.pi*(1.5*u+welle[0]))+.016*v*np.sin(2*math.pi*(.9*u+welle[1]))+.010*np.sin(2*math.pi*(2.3*u+welle[2]))*u); return np.stack([R-np.cos(PH)*ein,quer+seite*L*u*u*k,Z+np.sin(PH)*ein],-1)
def drehz(P,a): c,s=math.cos(a),math.sin(a); return np.stack([P[...,0]*c-P[...,1]*s,P[...,0]*s+P[...,1]*c,P[...,2]],-1)
def rahmen(a):
    """Achse -> Drehmatrix (Spalten e1,e2,Achse)"""
    a=norm(np.float64(a)); h=np.array([0,0,1.]) if abs(a[2])<.9 else np.array([1.,0,0]); e1=norm(np.cross(h,a)); return np.stack([e1,np.cross(a,e1),a],1)
def kipp(n):
    x,y=math.radians(n[0]),math.radians(n[1]); return np.array([[1,0,0],[0,math.cos(x),-math.sin(x)],[0,math.sin(x),math.cos(x)]])@np.array([[math.cos(y),0,math.sin(y)],[0,1,0],[-math.sin(y),0,math.cos(y)]])
def linie(P,n=900):
    P=np.array(P,float); m=np.gradient(P,axis=0); k=len(P); u=np.linspace(0,k-1,n); i=np.minimum(u.astype(int),k-2); f=(u-i)[:,None]; B=(2*f**3-3*f**2+1)*P[i]+(f**3-2*f**2+f)*m[i]+(-2*f**3+3*f**2)*P[i+1]+(f**3-f**2)*m[i+1]; return B,np.r_[0,np.cumsum(np.linalg.norm(np.diff(B,axis=0),axis=1))]
def schlauch(Q,r,n):
    """Rohr um die Punkte Q mit Halbmesser r: (len(Q)*n,3)"""
    T=norm(np.gradient(Q,axis=0)+1e-9); N_=norm(np.cross(T,[.12,.25,.96])); B=np.cross(T,N_); a=2*math.pi*np.arange(n)/n; return (Q[:,None]+(N_[:,None]*np.cos(a)[None,:,None]+B[:,None]*np.sin(a)[None,:,None])*r[:,None,None]).reshape(-1,3)
def feld(n,m,b=0,rund=False): return [(b+i*m+j,b+i*m+(j+1)%m,b+(i+1)*m+(j+1)%m,b+(i+1)*m+j) for i in range(n-1) for j in range(m if rund else m-1)]
def blattbild(aussen,pfad,H=1024,B=384):
    """Zeichnung eines Blatts: unten (Grund) altrosa, oben Elfenbein, feine Laengsadern"""
    import cv2; rg=np.random.default_rng(5 if aussen else 6); u=np.linspace(0,1,H)[:,None]*np.ones((1,B)); v=np.ones((H,1))*np.linspace(-1,1,B)[None]
    K=([.0,.18,.42,.68,.88,1],[[.48,.11,.21],[.66,.27,.35],[.85,.60,.585],[.945,.835,.78],[.972,.925,.87],[.978,.94,.895]]) if aussen else ([.0,.09,.24,.50,1],[[.70,.38,.39],[.875,.69,.635],[.950,.885,.825],[.970,.930,.880],[.976,.942,.897]])
    f=np.stack([np.interp(u,K[0],[c[i] for c in K[1]]) for i in range(3)],-1); x=v*(.30+.70*np.interp(u,[0,.3,.7,1],[0,.35,1,1.25]))**-1*.5          # Adern faechern sich nach oben auf
    s=rg.normal(0,1,4096); s=np.convolve(s,np.hanning(9)/np.hanning(9).sum(),'same'); s2=np.convolve(rg.normal(0,1,4096),np.hanning(60)/np.hanning(60).sum(),'same'); ader=np.interp(x*700+2048,np.arange(4096),s)*.55+np.interp(x*700+2048,np.arange(4096),s2)*1.5
    ader+=cv2.GaussianBlur(rg.normal(0,1,(H,B)),(0,0),sigmaX=1.0,sigmaY=26)*2.6; st=(np.interp(u,[0,.45,1],[.13,.085,.02]) if aussen else np.interp(u,[0,.4,1],[.07,.03,.012]))*ader; rosa=np.array([.35,1,.72]); f=f-st[...,None]*rosa*.8
    mitte=np.exp(-(v/.045)**2)*np.interp(u,[0,.8,1],[.10,.045,0]); f=f-mitte[...,None]*rosa*(.8 if aussen else .4); f=f-(cv2.GaussianBlur(rg.normal(0,1,(H,B)),(0,0),14)*.5*.03)[...,None]; cv2.imwrite(pfad,(np.clip(f[::-1,:,::-1],0,1)*255).astype(np.uint8))
def blattstoff(r):
    """Bluetenblatt: aussen altrosa, innen Elfenbein, leicht durchscheinend"""
    D=r['D']; pa,pi=D+f'magnolie-aussen-{r["os"].getpid()}.png',D+f'magnolie-innen-{r["os"].getpid()}.png'; blattbild(True,pa); blattbild(False,pi)
    M1=bpy.data.materials.new('bluetenblatt'); N,K=r['knoten'](M1); N.clear(); au=N.new('ShaderNodeOutputMaterial'); T=[]
    for p in (pa,pi): t=N.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(p); t.interpolation='Cubic'; t.image.pack(); T.append(t)
    ge=N.new('ShaderNodeNewGeometry'); x=N.new('ShaderNodeMix'); x.data_type='RGBA'; K.new(ge.outputs['Backfacing'],x.inputs[0]); K.new(T[0].outputs[0],x.inputs[6]); K.new(T[1].outputs[0],x.inputs[7]); b=N.new('ShaderNodeBsdfPrincipled'); b.inputs['Roughness'].default_value=.52; b.inputs['Specular IOR Level'].default_value=.32; b.inputs['Sheen Weight'].default_value=.12; K.new(x.outputs[2],b.inputs['Base Color']); tr=N.new('ShaderNodeBsdfTranslucent'); K.new(x.outputs[2],tr.inputs[0]); bu=N.new('ShaderNodeBump'); bu.inputs['Strength'].default_value=.30; bu.inputs['Distance'].default_value=.0022; K.new(T[0].outputs[0],bu.inputs['Height']); K.new(bu.outputs['Normal'],b.inputs['Normal']); mi=N.new('ShaderNodeMixShader'); mi.inputs[0].default_value=.30; K.new(b.outputs[0],mi.inputs[1]); K.new(tr.outputs[0],mi.inputs[2]); K.new(mi.outputs[0],au.inputs[0])
    for p in (pa,pi): r['os'].remove(p)
    return M1
def bau(r):
    AUF,stoff,zart,D,C=(r[k] for k in ('AUF','stoff','zart','D','C')); BL=AUF['blueten']; AST,AL=linie(AUF['ast']); LG=AL[-1]; DI=AUF.get('dicke',.0135); NA,MA,NS,MS=170,14,26,10; nz=len(BL)
    # ---- Zufall je Bluete, einmal gezogen
    E=[]
    for i,b in enumerate(BL):
        rg=np.random.default_rng(b.get('saat',i+1)); E.append(dict(az=[[math.radians(120*j+(0,60,28)[w]+rg.normal(0,7)) for j in range(3)] for w in range(3)],l=rg.normal(1,.045,(3,3))*[[.97],[1.03],[.95]],p=rg.normal(0,5.5,(3,3,2)),we=rg.random((3,3,3)),se=rg.normal(0,.055,(3,3)),hz=rg.random((2,420,4)),hr=rg.uniform(0,2*math.pi),kn=rg.random((60,3))))
    nh=420; STEMPEL=44; FADEN=46
    def huelle(u,v,L,o): k=glatt((o-.16)/.26); return blatt(u,v,L*mix(.47,.36,k),mix(43,70,k),mix(-43,58,k),mix(.44,.34,k),.34,k*.75,.040*L,.006*L)
    def bluete(i,b,o):
        """Punkte einer Bluete um ihre Achse (z), Grund im Ursprung"""
        e=E[i]; L=b['l']; X=[]; gr=.40+.60*glatt((o-.05)/.50); uu,vv=np.meshgrid(U_,V_,indexing='ij'); uu,vv=uu.ravel(),vv.ravel()
        for w in range(3):
            k=glatt((o-(.34,.42,.50)[w])/(.58,.56,.50)[w]); a0,a1=((50,86),(41,64),(27,20))[w]
            for j in range(3):
                d=e['p'][w,j]; P=blatt(uu,vv,L*gr*e['l'][w,j],mix(40,a0+d[0]*.6,k),mix(-39,a1+d[1]*1.6,k),(.285,.315,.27)[w],(.40,.36,.30)[w],k,.030*L*gr,(.016,.008,.0)[w]*L*gr+vv*.006*L*gr*(1-k),e['we'][w,j],e['se'][w,j]); X.append(drehz(P,e['az'][w][j]))
        for s in range(2): X.append(drehz(huelle(uu,vv,L,o),e['hr']+math.pi*s))
        for s in range(2):                                                               # Pelz der Knospenschalen: feine Dreiecke, zur Spitze gestrichen
            z=e['hz'][s]; u,v=z[:,0]**.8*.97,z[:,1]*1.9-.95; P=huelle(u,v,L,o); Pu=huelle(u+.02,v,L,o)-P; Pv=huelle(u,v+.02,L,o)-P; n_=norm(np.cross(Pv,Pu)); t_=norm(Pu); q=norm(Pv); l=(.030+.030*z[:,2:3])*L; sp=P+(n_*.62+t_*.78+q*(z[:,3:4]-.5)*.5)*l; X.append(drehz(np.stack([P-q*.0016*L,P+q*.0016*L,sp],1).reshape(-1,3),e['hr']+math.pi*s))
        off=glatt((o-.32)/.35); a=np.arange(STEMPEL)*2.39996; h=(np.arange(STEMPEL)+.5)/STEMPEL                # Stempel: gruener Zapfen mit gekruemmten Narben
        zk=.045+.205*h; rk=.046*np.sqrt(np.clip(1-h**2.4,0,1))+.004; c_=np.stack([np.cos(a),np.sin(a),0*a],1); up=np.array([0,0,1.]); W=[]
        for t_,(da,dz,ra) in enumerate(((0,0,.0125),(.016,.012,.0105),(.030,.030,.006),(.046,.033,.0015))): M_=c_*(rk+da)[:,None]+up*(zk+dz)[:,None]; q=np.stack([-np.sin(a),np.cos(a),0*a],1); W.append(np.stack([M_+q*ra,M_+up*ra,M_-q*ra,M_-up*ra],1))
        X.append((np.stack(W,1)*L*off*gr).reshape(-1,3)); kz=np.linspace(0,1,9); X.append((np.stack([np.stack([(.043*np.sqrt(np.clip(1-kz**3,0,1))+.001)*math.cos(2*math.pi*j/10),(.043*np.sqrt(np.clip(1-kz**3,0,1))+.001)*math.sin(2*math.pi*j/10),.02+.235*kz],1) for j in range(10)],1)*L*off*gr).reshape(-1,3))
        f=e['kn'][:FADEN]; a=np.arange(FADEN)*2.39996+.3; el=np.radians(38+30*f[:,0]); c_=np.stack([np.cos(a),np.sin(a),0*a],1); q=np.stack([-np.sin(a),np.cos(a),0*a],1); ri=c_*np.sin(el)[:,None]+up*np.cos(el)[:,None]; W=[]
        for t_,ra in ((0,.006),(.35,.0085),(.8,.0085),(1,.002)): M_=c_*.040+up*(.018+.03*f[:,1:2])+ri*(t_*(.085+.03*f[:,2:3])); W.append(np.stack([M_+q*ra,M_+np.cross(ri,q)*ra,M_-q*ra,M_-np.cross(ri,q)*ra],1))
        X.append((np.stack(W,1)*L*off*gr).reshape(-1,3)); return np.concatenate(X)
    def ast(g,w):
        """Punkte laengs des gewachsenen Asts samt Halbmesser"""
        s=np.linspace(0,1,NA)*max(g,.02)*LG; Q=np.stack([np.interp(s,AL,AST[:,j]) for j in range(3)],1); Q[:,1]+=w*(s/LG)**2; ra=DI*(1-.66*(s/LG))*np.clip((max(g,.02)*LG-s)/.13,0,1)**.55
        for b in BL: ra=ra*(1+.34*np.exp(-((s-b['s']*LG)/.011)**2))                          # Knoten, wo ein Zweig abgeht
        ra=ra*(1+.05*np.sin(s*61)+.035*np.sin(s*137+1)); return s,Q,ra
    RI=[]
    def punkte(b,merken=False):
        s,Q,ra=ast(b['g'],b.get('w',0)); Q=Q*[1,-1,1]; X=[schlauch(Q,ra,MA)]; A_=[np.stack([np.repeat(s,MA),np.tile(np.cos(2*math.pi*np.arange(MA)/MA),NA)*.012,np.tile(np.sin(2*math.pi*np.arange(MA)/MA),NA)*.012],1)]
        for i,e in enumerate(BL):
            k=float(glatt((b['g']-e['s'])*LG/.10+.02)); p=np.array([np.interp(e['s']*LG,AL,AST[:,j]) for j in range(3)]); dw=b.get('w',0)*e['s']**2; p=(p+[0,dw,0])*[1,-1,1]; z=(np.array(e['ort'])+[0,dw*1.3,0])*[1,-1,1]; z=p+(z-p)*(.25+.75*k)
            h_=float(glatt((b['o'][i]-.44)/.46)); Ra=kipp(b['nick'][2*i:2*i+2])@rahmen(mix(norm(np.float64(e.get('achse0',e['achse']))),norm(np.float64(e['achse'])),h_)); a=Ra[:,2]; d=np.linalg.norm(z-p); t0=norm(np.array([np.interp(e['s']*LG+.01,AL,AST[:,j])-np.interp(e['s']*LG-.01,AL,AST[:,j]) for j in range(3)])*[1,-1,1]); m0=norm(norm(z-p)+t0*.9)*d*1.1; m1=a*d*1.15
            f=np.linspace(0,1,NS)[:,None]; S_=(2*f**3-3*f**2+1)*p+(f**3-2*f**2+f)*m0+(-2*f**3+3*f**2)*z+(f**3-f**2)*m1; f=f[:,0]; r_=e['l']*(.046+.010*np.cos(2*math.pi*f)+.030*np.exp(-((f-1)/.10)**2))*max(k,.001); X.append(schlauch(S_,r_,MS)); A_.append(np.stack([np.repeat(f*d+7+i,MS),np.tile(np.cos(2*math.pi*np.arange(MS)/MS),NS)*.008,np.tile(np.sin(2*math.pi*np.arange(MS)/MS),NS)*.008],1))
            X.append(bluete(i,e,float(b['o'][i]))*max(k,.001)@Ra.T+z)
        if merken: RI[:]=[np.concatenate(A_)]
        return np.concatenate(X).astype(np.float32)
    # ---- Flaechen, Stoffe
    F=feld(NA,MA,0,True); MI=[0]*len(F); n0=NA*MA; rohr=lambda b0,z:[(b0+z*16+4*t+j,b0+z*16+4*t+(j+1)%4,b0+z*16+4*t+4+(j+1)%4,b0+z*16+4*t+4+j) for t in range(3) for j in range(4)]; UVB=[]                                                                # Reihenfolge wie in punkte()
    for i in range(nz):
        G=feld(NS,MS,n0,True); F+=G; MI+=[0]*len(G); n0+=NS*MS
        for w in range(11): G=[f[::-1] for f in feld(NU,NV,n0)]; F+=G; MI+=[1 if w<9 else 2]*len(G); UVB.append(n0); n0+=NU*NV
        for w in range(2): F+=[(n0+3*j,n0+3*j+1,n0+3*j+2) for j in range(nh)]; MI+=[3]*nh; n0+=3*nh
        for z in range(STEMPEL): G=rohr(n0,z); F+=G; MI+=[4]*len(G)
        n0+=STEMPEL*16; G=feld(9,10,n0,True); F+=G; MI+=[4]*len(G); n0+=90
        for z in range(FADEN): G=rohr(n0,z); F+=G; MI+=[5]*len(G)
        n0+=FADEN*16
    X0=punkte(AUF['bilder'][0],True); assert len(X0)==n0,(len(X0),n0); me=bpy.data.meshes.new('zweig'); me.from_pydata(X0.tolist(),[],F); me.polygons.foreach_set('material_index',MI); me.polygons.foreach_set('use_smooth',[m!=3 for m in MI]); uv=np.zeros((n0,2),np.float32); uu,vv=np.meshgrid(U_,V_,indexing='ij')
    for b0 in UVB: uv[b0:b0+NU*NV]=np.stack([vv.ravel()*.5+.5,uu.ravel()],1)
    li=np.empty(len(me.loops),np.int32); me.loops.foreach_get('vertex_index',li); me.uv_layers.new(name='uv').data.foreach_set('uv',uv[li].ravel()); at=me.attributes.new('rinde','FLOAT_VECTOR','POINT'); rv=np.zeros((n0,3),np.float32)
    ix=[np.arange(NA*MA)]; n1=NA*MA; je=(n0-NA*MA)//nz
    for i in range(nz): ix.append(np.arange(n1,n1+NS*MS)); n1+=je
    ix=np.concatenate(ix)
    def rinde(): rv[ix]=RI[0]; at.data.foreach_set('vector',rv.ravel())
    rinde()
    M0,N,K,b=stoff('rinde',(.2,.15,.11),0,.78); q=N.new('ShaderNodeAttribute'); q.attribute_name='rinde'; n1_=N.new('ShaderNodeTexNoise'); n1_.inputs['Scale'].default_value=34; n1_.inputs['Detail'].default_value=6; x=N.new('ShaderNodeMix'); x.data_type='RGBA'; x.inputs[6].default_value=(.085,.058,.042,1); x.inputs[7].default_value=(.27,.205,.15,1); K.new(q.outputs['Vector'],n1_.inputs['Vector']); K.new(n1_.outputs[0],x.inputs[0]); vo=N.new('ShaderNodeTexVoronoi'); vo.inputs['Scale'].default_value=95; K.new(q.outputs['Vector'],vo.inputs['Vector']); ra=N.new('ShaderNodeMapRange'); ra.inputs['From Min'].default_value=.10; ra.inputs['From Max'].default_value=.22; ra.inputs['To Min'].default_value=1; ra.inputs['To Max'].default_value=0; K.new(vo.outputs['Distance'],ra.inputs['Value']); y=N.new('ShaderNodeMix'); y.data_type='RGBA'; y.inputs[7].default_value=(.42,.34,.26,1); K.new(ra.outputs['Result'],y.inputs[0]); K.new(x.outputs[2],y.inputs[6]); K.new(y.outputs[2],b.inputs['Base Color']); bu=N.new('ShaderNodeBump'); bu.inputs['Strength'].default_value=.7; bu.inputs['Distance'].default_value=.0016; K.new(n1_.outputs[0],bu.inputs['Height']); K.new(bu.outputs['Normal'],b.inputs['Normal'])
    M1=blattstoff(r)
    for m in (M0,M1,stoff('schale',(.30,.27,.17),0,.75)[0],zart('pelz',(.66,.63,.52),.35),stoff('stempel',(.52,.50,.16),0,.5)[0],stoff('faden',(.86,.70,.55),0,.5)[0]): me.materials.append(m)
    o=bpy.data.objects.new('zweig',me); C.objects.link(o); G0=o.shape_key_add(name='Basis'); G1=o.shape_key_add(name='bis'); me.update()
    def st(b): v=punkte(b,True).ravel(); rinde(); G0.data.foreach_set('co',v); G1.data.foreach_set('co',v); G1.value=0; me.vertices.foreach_set('co',v); me.update()
    def form(a,b):
        v=punkte(a,True).ravel(); rinde(); G0.data.foreach_set('co',v); me.vertices.foreach_set('co',v); G1.data.foreach_set('co',punkte(b).ravel()); me.shape_keys.animation_data_clear()
        for f_,x in ((1,0.),(2,1.)): G1.value=x; G1.keyframe_insert('value',frame=f_)
        me.update()
    st.form=form; return st
def lose(r):
    """einzelne Bluetenblaetter in der Luft. AUF: blaetter=[[laenge,saat],...]; Lage: s=[nr,x,y,z,qw,qx,qy,qz, ...] in Blender-Richtung (y nach oben), Ursprung in der Blattmitte"""
    from mathutils import Quaternion
    AUF,C=r['AUF'],r['C']; M=blattstoff(r); O=[]; u,v=np.meshgrid(U_,V_,indexing='ij'); u,v=u.ravel(),v.ravel()
    for i,(l,saat) in enumerate(AUF['blaetter']):
        rg=np.random.default_rng(saat); P=blatt(u,v,l,20+rg.normal(0,5),62+rg.normal(0,9),.31,.40,1,0,0,rg.random(3),rg.normal(0,.07)); P-=P.mean(0); me=bpy.data.meshes.new(f'b{i}'); me.from_pydata(P.tolist(),[],[f[::-1] for f in feld(NU,NV)]); me.materials.append(M); me.polygons.foreach_set('use_smooth',[True]*len(me.polygons)); li=np.empty(len(me.loops),np.int32); me.loops.foreach_get('vertex_index',li); me.uv_layers.new(name='uv').data.foreach_set('uv',np.stack([v*.5+.5,u],1).astype(np.float32)[li].ravel()); me.update()
        o=bpy.data.objects.new(f'b{i}',me); C.objects.link(o); o.rotation_mode='QUATERNION'; o.hide_render=True; O.append(o)
    if AUF.get('fokus'): r['SCHAERFE']=(AUF['fokus'],AUF.get('blende',3.5))
    def st(b):
        s=b['s']; da=set()
        for k in range(0,len(s),8): o=O[int(s[k])]; q=Quaternion(s[k+4:k+8]); o.location=s[k+1:k+4]; o.rotation_quaternion=-q if q.dot(o.rotation_quaternion)<0 else q; o.hide_render=False; da.add(int(s[k]))
        for i,o in enumerate(O):
            if i not in da: o.hide_render=True
    return st
