"""kalender.py: Abreisskalender „Friseur“ an der Tuer (Edit „Warum?“). Mo voll, Di voll ... die Tage reissen ab und fliegen mit dem Wind davon; unter „Heute“ steckt die Jokerkarte.
Lage: x,y = Mitte der Tafel, mass, pendel = Ausschlag am Nagel (Grad), haken = 0..1 wie weit der goldene Haken auf „Heute“ gezogen ist, karte = [x,y,z,dreh,roll,mass] oder leer,
      bl = [Blatt, frei (0 haengt an der Oberkante, 1 fliegt um seine Mitte), x,y,z, kipp,dreh,roll (Grad), rolle (Bogenmass), welle, phase, ...] fuer jedes sichtbare Blatt; Ort in Tafelmass, Ursprung Tafelmitte"""
import math,numpy as np
BW,BH=.345,.362; OBEN=.150; TB,TH=.2025,.250; NP,NQ=22,26                       # Blatt, Oberkante des Blocks, halbe Tafel, Gitter
SEITEN=['mo','di','mi','do','fr','sa','so','heute']
def bogen(rolle,welle,phase,n=NQ):
    """Seitenlinie des Blatts von der Oberkante an: (y,z); rolle hebt die Unterkante zur Kamera"""
    q=(np.arange(n)+.5)/n; w=rolle*q**1.25+welle*np.sin(2*math.pi*.85*q-phase)*q**.6; d=BH/n; return np.r_[0,-np.cumsum(np.cos(w))*d],np.r_[0,np.cumsum(np.sin(w))*d]
def dreh3(a,b,c):
    a,b,c=map(math.radians,(a,b,c)); ca,sa,cb,sb,cc,sc=math.cos(a),math.sin(a),math.cos(b),math.sin(b),math.cos(c),math.sin(c)
    return np.array([[cc,-sc,0],[sc,cc,0],[0,0,1]])@np.array([[cb,0,sb],[0,1,0],[-sb,0,cb]])@np.array([[1,0,0],[0,ca,-sa],[0,sa,ca]])
def mitte(rolle,welle,phase): y,z=bogen(rolle,welle,phase); return y[NQ//2],z[NQ//2]
def flaeche(frei,x,y,z,a,b,c,rolle,welle,phase):
    Y,Z=bogen(rolle,welle,phase); ym,zm=Y[NQ//2]*frei,Z[NQ//2]*frei; p=(np.arange(NP+1)/NP-.5)*BW; V=np.stack([np.tile(p,NQ+1),np.repeat(Y-ym,NP+1),np.repeat(Z-zm,NP+1)],1)
    V[:,2]+=.05*welle*(V[:,0]/BW)*np.repeat(np.linspace(0,1,NQ+1),NP+1)                 # leichte Verwindung, sonst wirkt Papier wie Blech
    return V@dreh3(a,b,c).T+np.array([x,y,z])
def bau(r):
    import bpy
    netz,drehteil,messing,stoff,leer,ring,bild,knoten,an,C,AUF,R=[r[k] for k in ('netz','drehteil','messing','stoff','leer','ring','bild','knoten','an','C','AUF','R')]
    M,M2=messing(),messing('dunkel',.30,(.74,.47,.16)); O=leer('nagel'); T=leer('tafel',O); hoch=TH+.034; T.location=(0,-hoch,0)
    eck=lambda b,h,e,n=10:[(sx*(b-e)+e*math.cos(w),sy*(h-e)+e*math.sin(w)) for sx,sy,a0 in ((1,1,0),(-1,1,90),(-1,-1,180),(1,-1,270)) for w in [R(a0+90*i/n) for i in range(n+1)]]
    E=eck(TB,TH,.020); n=len(E); m,N,L,b=stoff('email',rau=.30,Coat_Weight=1.,Coat_Roughness=.035); t=bild(N,'kal-tafel.png'); g=bild(N,'kal-tafel-gold.png',True); L.new(t.outputs['Color'],b.inputs['Base Color']); L.new(g.outputs['Color'],b.inputs['Metallic'])
    an(T,netz('front',[(x,y,.004) for x,y in E],[tuple(range(n))],m,False,uv=lambda c:(.5+c.x/TB/2,.5+c.y/TH/2)),netz('kante',[(x*f,y*f,z) for z,f in ((-.004,1),(-.0005,1.007),(.0035,1.007),(.0052,1.0),(.0042,.988)) for x,y in E],[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(4) for i in range(n)],M))
    ri=ring('oese',.0125,.0032,M,48,12); ri.location=(0,TH+.0165,.002); na=drehteil('nagelkopf',[(0,-.030),(.0050,-.030),(.0050,.006),(.0115,.008),(.0128,.012),(.0100,.0175),(0,.0200)],M,40); ro=drehteil('rosette',[(0,-.030),(.022,-.030),(.023,-.026),(.018,-.022),(.008,-.019),(0,-.019)],M2,50); an(T,ri); an(O,na,ro); na.location=(0,-.008,0); ro.location=(0,-.008,0)
    # Block: Papierstapel mit Messingleiste und zwei Schrauben
    PA,*_=stoff('papier',(.86,.82,.73),0,.85); x0,x1,y0,y1,z0,z1=-BW/2,BW/2,OBEN-BH,OBEN,.0045,.0190; an(T,netz('block',[(x,y,z) for z in (z0,z1) for x,y in ((x0,y0),(x1,y0),(x1,y1),(x0,y1))],[(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],PA,False))
    le=netz('leiste',[(x,y+OBEN-.001,z) for y,z in ((-.0100,.0225),(-.0100,.0285),(-.0070,.0315),(.0070,.0315),(.0100,.0285),(.0100,.0045)) for x in (-BW/2-.007,BW/2+.007)],[(2*i,2*i+1,2*i+3,2*i+2) for i in range(5)]+[(0,2,4,6,8,10),(11,9,7,5,3,1)],M,False); bv=le.modifiers.new('f','BEVEL'); bv.width=.0012; bv.segments=3; an(T,le)
    for s in (-1,1): q=drehteil('schraube',[(0,.0385),(.0045,.0380),(.0078,.0350),(.0086,.0315),(.0086,.0300)],M2,36); q.location=(s*.128,OBEN-.001,0); an(T,q)
    import random; rd=random.Random(3); V=[]; F=[]; n_=70                                # Reste der abgerissenen Blaetter unter der Leiste
    for i in range(n_+1): x=-BW/2+BW*i/n_; V+=[(x,OBEN-.008,.0222),(x,OBEN-.0115-rd.random()**2*.0045,.0218)]
    an(T,netz('rest',V,[(2*i,2*i+1,2*i+3,2*i+2) for i in range(n_)],PA,False))
    BL=[]; haken=None
    for s in SEITEN:
        m=bpy.data.materials.new('blatt-'+s); N,L=knoten(m); N.clear(); o=N.new('ShaderNodeOutputMaterial'); p=N.new('ShaderNodeBsdfPrincipled'); p.inputs['Roughness'].default_value=.72; p.inputs['Specular IOR Level'].default_value=.25; tl=N.new('ShaderNodeBsdfTranslucent'); mx=N.new('ShaderNodeMixShader'); mx.inputs[0].default_value=.16
        t=bild(N,f'kal-{s}.png'); farbe=t.outputs['Color']
        if s=='heute':
            t2=bild(N,'kal-heute-ok.png'); g=bild(N,'kal-heute-ok-gold.png',True); uv=N.new('ShaderNodeTexCoord'); se=N.new('ShaderNodeSeparateXYZ'); L.new(uv.outputs['UV'],se.inputs[0]); haken=N.new('ShaderNodeMath'); haken.operation='LESS_THAN'; L.new(se.outputs[0],haken.inputs[0]); q=N.new('ShaderNodeMix'); q.data_type='RGBA'; L.new(haken.outputs[0],q.inputs[0]); L.new(farbe,q.inputs[6]); L.new(t2.outputs['Color'],q.inputs[7]); farbe=q.outputs[2]
            gm=N.new('ShaderNodeMath'); gm.operation='MULTIPLY'; L.new(g.outputs['Color'],gm.inputs[0]); L.new(haken.outputs[0],gm.inputs[1]); ge_=N.new('ShaderNodeMath'); ge_.operation='MULTIPLY'; ge_.inputs[1].default_value=.9; L.new(gm.outputs[0],ge_.inputs[0]); L.new(ge_.outputs[0],p.inputs['Metallic']); mr=N.new('ShaderNodeMapRange'); mr.inputs['To Min'].default_value=.72; mr.inputs['To Max'].default_value=.24; L.new(gm.outputs[0],mr.inputs['Value']); L.new(mr.outputs[0],p.inputs['Roughness'])
        rs=N.new('ShaderNodeMix'); rs.data_type='RGBA'; rs.inputs[0].default_value=.06; rs.inputs[6].default_value=(.80,.755,.665,1); L.new(farbe,rs.inputs[7]); ge=N.new('ShaderNodeNewGeometry'); fb=N.new('ShaderNodeMix'); fb.data_type='RGBA'; L.new(ge.outputs['Backfacing'],fb.inputs[0]); L.new(farbe,fb.inputs[6]); L.new(rs.outputs[2],fb.inputs[7])
        no=N.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value=90; no.inputs['Detail'].default_value=4; bu=N.new('ShaderNodeBump'); bu.inputs['Strength'].default_value=.10; bu.inputs['Distance'].default_value=.002; L.new(no.outputs[0],bu.inputs['Height']); L.new(bu.outputs['Normal'],p.inputs['Normal'])
        for a_ in (p.inputs['Base Color'],tl.inputs['Color']): L.new(fb.outputs[2],a_)
        L.new(p.outputs[0],mx.inputs[1]); L.new(tl.outputs[0],mx.inputs[2]); L.new(mx.outputs[0],o.inputs[0])
        me=bpy.data.meshes.new('b-'+s); me.from_pydata(flaeche(0,0,OBEN,.022,0,0,0,0,0,0).tolist(),[],[((j+1)*(NP+1)+i,(j+1)*(NP+1)+i+1,j*(NP+1)+i+1,j*(NP+1)+i) for j in range(NQ) for i in range(NP)]); me.materials.append(m); uv=me.uv_layers.new(name='uv')
        for l in me.loops: j,i=divmod(l.vertex_index,NP+1); uv.data[l.index].uv=(i/NP,1-j/NQ)
        for p_ in me.polygons: p_.use_smooth=True
        ob=bpy.data.objects.new('blatt-'+s,me); C.objects.link(ob); ob.parent=T; BL.append((ob,ob.shape_key_add(name='Basis'),ob.shape_key_add(name='bis')))
    ks=r['karte'](); KP=bpy.data.objects['karte']; KP.parent=T; KT=[o for o in C.objects if o.parent==KP]
    def lagen(b): s=b['bl']; return {int(s[k]):s[k+1:k+11] for k in range(0,len(s),11)}
    def st(b):
        O.location=(b['x'],-b['y']+hoch*b.get('mass',1),b.get('z',.032)); O.scale=(b.get('mass',1),)*3; O.rotation_euler=(0,0,R(b.get('pendel',0))); haken.inputs[1].default_value=b.get('haken',0); d=lagen(b)
        for i,(o,a,c) in enumerate(BL):
            o.hide_render=i not in d
            if i in d: v=flaeche(*d[i]).astype(np.float32).ravel(); a.data.foreach_set('co',v); c.data.foreach_set('co',v); c.value=0; o.data.update()
        k=b.get('karte') or []
        for o in KT: o.hide_render=not k
        if k: ks(dict(x=k[0],y=-k[1],z=k[2],dreh=k[3],roll=k[4],mass=k[5],kipp=k[6]))
    def form(a,b):                                                                     # Bewegungsunschaerfe ueber die Form der Blaetter
        A,B=lagen(a),lagen(b)
        for i,(o,g0,g1) in enumerate(BL):
            k=o.data.shape_keys; k.animation_data_clear()
            if i not in A: continue
            g0.data.foreach_set('co',flaeche(*A[i]).astype(np.float32).ravel()); g1.data.foreach_set('co',flaeche(*B.get(i,A[i])).astype(np.float32).ravel())
            for f_,x in ((1,0.),(2,1.)): g1.value=x; g1.keyframe_insert('value',frame=f_)
            o.data.update()
    st.form=form; return st
