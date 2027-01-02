"""requisit.py <was> <auftrag.json> <ausgabeordner>: echte 3D-Gegenstaende fuer Andreas Zimmer (Blender/Cycles, lokal).
Weltmass: 1000 Rohbild-Pixel (1152 x 2048) = 1 Einheit, Ursprung oben links, y nach unten negativ, z zur Kamera. Wand bei z = 0 faengt nur den Schatten.
auftrag.json: {"feld":[x0,y0,x1,y1], "proben":48, "bilder":[{"n":0, ...Lage...}, ...]}"""
import bpy,sys,json,math,os
import ort; os.chdir(ort.BL)
from mathutils import Matrix,Vector
WAS,AUF,ZIEL=sys.argv[1],json.load(open(sys.argv[2])),sys.argv[3]; D=ort.BL+'/'; os.makedirs(ZIEL,exist_ok=True); R=math.radians
bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene; C=bpy.context.collection
def knoten(m): m.use_nodes=True; return m.node_tree.nodes,m.node_tree.links
def stoff(name,farbe=(.8,.8,.8),metall=0,rau=.4,**k):
    m=bpy.data.materials.new(name); N,L=knoten(m); b=next(n for n in N if n.type=='BSDF_PRINCIPLED'); b.inputs['Base Color'].default_value=(*farbe,1); b.inputs['Metallic'].default_value=metall; b.inputs['Roughness'].default_value=rau
    for a,v in k.items(): b.inputs[a.replace('_',' ')].default_value=v
    return m,N,L,b
def lade(p):      # unlesbares Bild sofort melden, Cycles rechnet es sonst stillschweigend pink
    i=bpy.data.images.load(p); assert i.size[0],f'Bild nicht lesbar: {p}'; return i
def bild(N,p,daten=False):
    t=N.new('ShaderNodeTexImage'); t.image=lade(D+p); t.interpolation='Cubic'
    if daten: t.image.colorspace_settings.name='Non-Color'
    return t
def messing(name='messing',rau=.2,farbe=(.86,.58,.22)):
    m,N,L,b=stoff(name,farbe,1,rau); n=N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=9; r=N.new('ShaderNodeMapRange'); r.inputs['To Min'].default_value=rau*.7; r.inputs['To Max'].default_value=rau*1.5; c=N.new('ShaderNodeTexCoord'); L.new(c.outputs['Object'],n.inputs['Vector']); L.new(n.outputs['Fac' if 'Fac' in n.outputs else 0],r.inputs['Value']); L.new(r.outputs['Result'],b.inputs['Roughness']); return m
def netz(name,verts,faces,m,glatt=True,uv=None):
    me=bpy.data.meshes.new(name); me.from_pydata(verts,[],faces); me.update(); o=bpy.data.objects.new(name,me); C.objects.link(o); me.materials.append(m)
    if glatt:
        for p in me.polygons: p.use_smooth=True
    if uv:
        u=me.uv_layers.new(name='uv')
        for l in me.loops: u.data[l.index].uv=uv(me.vertices[l.vertex_index].co)
    return o
def drehteil(name,profil,m,n=160):
    """Profil [(r,z)] um die z-Achse gedreht"""
    V=[(r*math.cos(2*math.pi*i/n),r*math.sin(2*math.pi*i/n),z) for i in range(n) for r,z in profil]; k=len(profil); F=[(i*k+j,((i+1)%n)*k+j,((i+1)%n)*k+j+1,i*k+j+1) for i in range(n) for j in range(k-1)]; return netz(name,V,F,m)
def ring(name,R_,r,m,n=120,k=24,sx=1,sy=1): return netz(name,[((R_+r*math.cos(b))*math.cos(a)*sx,(R_+r*math.cos(b))*math.sin(a)*sy,r*math.sin(b)) for a in [2*math.pi*i/n for i in range(n)] for b in [2*math.pi*j/k for j in range(k)]],[(i*k+j,((i+1)%n)*k+j,((i+1)%n)*k+(j+1)%k,i*k+(j+1)%k) for i in range(n) for j in range(k)],m)
def scheibe(name,r,m,z=0,n=160): return netz(name,[(0,0,z)]+[(r*math.cos(2*math.pi*i/n),r*math.sin(2*math.pi*i/n),z) for i in range(n)],[(0,i+1,(i+1)%n+1) for i in range(n)],m,uv=lambda c:(.5+c.x/r/2,.5+c.y/r/2))
def platte(name,punkte,dicke,m,fase=.0):
    """ebenes Vieleck mit Dicke (Zeiger)"""
    n=len(punkte); V=[(x,y,0) for x,y in punkte]+[(x,y,dicke) for x,y in punkte]; o=netz(name,V,[tuple(range(n-1,-1,-1)),tuple(range(n,2*n))]+[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)],m,False)
    if fase: b=o.modifiers.new('f','BEVEL'); b.width=fase; b.segments=2
    return o
def glas():
    m=bpy.data.materials.new('glas'); N,L=knoten(m); N.clear(); o=N.new('ShaderNodeOutputMaterial'); x=N.new('ShaderNodeMixShader'); t=N.new('ShaderNodeBsdfTransparent'); g=N.new('ShaderNodeBsdfGlossy'); g.inputs['Roughness'].default_value=.02; f=N.new('ShaderNodeFresnel'); f.inputs['IOR'].default_value=1.45; L.new(f.outputs[0],x.inputs[0]); L.new(t.outputs[0],x.inputs[1]); L.new(g.outputs[0],x.inputs[2]); L.new(x.outputs[0],o.inputs[0]); return m
def leer(name,eltern=None): o=bpy.data.objects.new(name,None); C.objects.link(o); o.parent=eltern; return o
def an(e,*t):
    for o in t: o.parent=e
# ---- Gegenstaende: bauen() -> stelle(bild)
def uhr():
    r=.195; P=leer('pendel'); K=leer('korpus',P); M,M2=messing(),messing('dunkel',.32,(.72,.45,.15)); E,N,L,b=stoff('email',rau=.28,Coat_Weight=.6,Coat_Roughness=.05); t=bild(N,'blatt.png'); L.new(t.outputs['Color'],b.inputs['Base Color'])
    geh=drehteil('gehaeuse',[(0,-.045),(r*.55,-.043),(r*.85,-.034),(r*.985,-.014),(r*1.0,0),(r*.985,.014),(r*.95,.022)],M); luen=drehteil('luenette',[(r*.95,.016),(r*.965,.026),(r*.945,.036),(r*.915,.036),(r*.895,.027),(r*.887,.014)],M); blatt=scheibe('blatt',r*.89,E,.014)
    G=drehteil('glas',[(0,.046)]+[(r*.9*math.sin(a),.046-.018*(1-math.cos(a))/(1-math.cos(1.2))) for a in [1.2*i/14 for i in range(1,15)]],glas()); an(K,geh,luen,blatt,G)
    hals=drehteil('hals',[(.0,0),(.018,0),(.018,.03),(.012,.034),(.012,.04)],M2); hals.rotation_euler=(-math.pi/2,0,0); hals.location=(0,r*.985,0); kro=drehteil('krone',[(.0,0),(.021,.0),(.026,.005),(.026,.03),(.02,.037),(0,.038)],M); kro.rotation_euler=(-math.pi/2,0,0); kro.location=(0,r+.033,0); an(K,hals,kro)
    for i in range(26): a=2*math.pi*i/26; q=netz(f'rille{i}',[(x*.0016,y,z*.0016) for x in (-1,1) for y in (.004,.031) for z in (-1,1)],[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)],M2,False); q.parent=K; q.location=(.0262*math.cos(a),r+.033,.0262*math.sin(a))
    bue=ring('buegel',.036,.006,M); bue.location=(0,r+.082,0); an(K,bue)
    S1,*_=stoff('schwarz',(.012,.01,.009),.2,.3); S2=messing('zeiger',.16,(.9,.55,.16)); l=r*.80; z1=platte('zeiger',[(-.0042,-.045),(.0042,-.045),(.0032,l*.6),(.0009,l),(-.0009,l),(-.0032,l*.6)],.0022,S1,.0006); z1.location=(0,0,.022); nab=drehteil('nabe',[(0,.006),(.007,.006),(.0095,.003),(.0095,0)],S2); nab.location=(0,0,.0235); an(K,z1,nab)
    z2=platte('klein',[(-.0022,-.01),(.0022,-.01),(.0012,.034),(-.0012,.034)],.0016,S1); z2.location=(0,-r*.89*.33,.0165); an(K,z2)
    for i in range(AUF.get('glieder',16)):                                                               # Kette nach oben aus dem Bild
        g=ring(f'glied{i}',.0105,.0034,M,28,10,.72,1.25); g.parent=P; g.location=(0,0,0); g.rotation_euler=(0,R(90 if i%2 else 12),0); g['y']=r+.082+.036+.009+i*.0195
    def st(b):
        L_=b.get('laenge',.95); P.location=(b['x'],L_*b.get('mass',1)-b['y'],b.get('z',.075)); kro.location=(0,r+.033-.012*b.get('druck',0),0); P.rotation_euler=(0,0,R(b.get('winkel',0))); K.location=(0,-L_,0); K.rotation_euler=(R(b.get('kipp',0)),R(b.get('dreh',0)),0); P.scale=(b.get('mass',1),)*3; z1.rotation_euler=(0,0,-2*math.pi*b.get('sek',0)); z2.rotation_euler=(0,0,-math.pi/2*b.get('minute',b.get('sek',0)))
        for o in C.objects:
            if 'y' in o: o.location=(0,o['y']-L_,0)
    return st
def karte():
    w,h,d,e=.36,.504,.0035,.022; P=leer('karte'); n=10; E=[(sx*(w/2-e)+e*math.cos(a),sy*(h/2-e)+e*math.sin(a)) for sx,sy,a0 in ((1,1,0),(-1,1,90),(-1,-1,180),(1,-1,270)) for a in [R(a0+90*i/n) for i in range(n+1)]]
    import bmesh
    def seite(name,p,z,spiegel):
        m,N,L,b=stoff(name,rau=.42,Coat_Weight=.25,Coat_Roughness=.2); t=bild(N,p+'.png'); g=bild(N,p+'-gold.png',True); L.new(t.outputs['Color'],b.inputs['Base Color']); L.new(g.outputs['Color'],b.inputs['Metallic']); r=N.new('ShaderNodeMapRange'); r.inputs['To Min'].default_value=.45; r.inputs['To Max'].default_value=.22; L.new(g.outputs['Color'],r.inputs['Value']); L.new(r.outputs['Result'],b.inputs['Roughness']); bu=N.new('ShaderNodeBump'); bu.inputs['Strength'].default_value=.25; bu.inputs['Distance'].default_value=.0006; L.new(g.outputs['Color'],bu.inputs['Height']); L.new(bu.outputs['Normal'],b.inputs['Normal'])
        bm=bmesh.new(); nx,ny=36,50; u_=bm.loops.layers.uv.new('uv'); V=[[bm.verts.new(((i/nx-.5)*w,(j/ny-.5)*h,z)) for i in range(nx+1)] for j in range(ny+1)]
        for j in range(ny):
            for i in range(nx):
                q=[V[j][i],V[j][i+1],V[j+1][i+1],V[j+1][i]]; f=bm.faces.new(q if not spiegel else q[::-1]); f.smooth=True
                for l in f.loops: l[u_].uv=((.5-l.vert.co.x/w) if spiegel else (.5+l.vert.co.x/w),.5+l.vert.co.y/h)
        for v in bm.verts:                                                            # runde Ecken: Randpunkte auf den Bogen ziehen
            x,y=abs(v.co.x),abs(v.co.y); cx,cy=w/2-e,h/2-e
            if x>cx and y>cy: k=max(x-cx,y-cy)/max(math.hypot(x-cx,y-cy),1e-9); v.co.x=math.copysign(cx+(x-cx)*k,v.co.x); v.co.y=math.copysign(cy+(y-cy)*k,v.co.y)
        me=bpy.data.meshes.new(name); bm.to_mesh(me); o=bpy.data.objects.new(name,me); me.materials.append(m); C.objects.link(o); o.parent=P; return o
    a,b_=seite('karte-v',"karte-v",d/2,False),seite('karte-h',"karte-h",-d/2,True); K,*_=stoff('kante',(.78,.5,.18),1,.25); k=netz('kante',[(x,y,-d/2) for x,y in E]+[(x,y,d/2) for x,y in E],[(i,(i+1)%len(E),len(E)+(i+1)%len(E),len(E)+i) for i in range(len(E))],K); k.parent=P
    B=[(o,[v.co.copy() for v in o.data.vertices]) for o in (a,b_,k)]
    def st(b):
        P.location=(b['x'],-b['y'],b.get('z',.3)); P.rotation_mode='XYZ'; P.rotation_euler=(R(b.get('kipp',0)),R(b.get('dreh',0)),R(b.get('roll',0))); s=b.get('mass',1); P.scale=(s,s,s); bg=b.get('biegung',0)
        for o,V in B:
            for v,c in zip(o.data.vertices,V): v.co.z=c.z+bg*(c.x/(w/2))**2*.03+bg*.5*(c.y/(h/2))**2*.03
            o.data.update()
    return st
def siegel():
    import numpy as np; from PIL import Image
    r=.155; P=leer('siegel'); H=np.asarray(Image.open(D+AUF.get('relief','siegel-h.png')).resize((512,512)),dtype=float)/65535; m,N,L,b=stoff('wachs',(.80,.50,.17),.92,.3,Coat_Weight=.25); n=N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=40; bu=N.new('ShaderNodeBump'); bu.inputs['Strength'].default_value=.12; bu.inputs['Distance'].default_value=.002; co=N.new('ShaderNodeTexCoord'); L.new(co.outputs['Object'],n.inputs['Vector']); L.new(n.outputs[0],bu.inputs['Height']); L.new(bu.outputs['Normal'],b.inputs['Normal'])
    na,nr=720,230; V=[(0,0,.02)]; F=[]; rg=np.random.default_rng(4); ph=rg.uniform(0,6.28,6)
    def aussen(a): return 1.13+.035*math.sin(3*a+ph[0])+.03*math.sin(5*a+ph[1])+.018*math.sin(8*a+ph[2])
    for j in range(1,nr+1):
        u=j/nr
        for i in range(na):
            a=2*math.pi*i/na; rr=u*aussen(a)
            if rr<.97: x,y=(.5+rr*math.cos(a)/.97*.485)*511,(.5-rr*math.sin(a)/.97*.485)*511; x0,y0=int(x),int(y); fx,fy=x-x0,y-y0; h=H[y0,x0]*(1-fx)*(1-fy)+H[y0,min(x0+1,511)]*fx*(1-fy)+H[min(y0+1,511),x0]*(1-fx)*fy+H[min(y0+1,511),min(x0+1,511)]*fx*fy; z=.0125+.011*h
            else: q=(rr-.97)/(aussen(a)-.97); z=.0152+.0155*math.sin(min(1,q*1.02)*math.pi)**.75*(1 if q<.5 else 1)-(.0152 if q>.5 else 0)*((q-.5)*2)**2
            V.append((r*rr*math.cos(a),r*rr*math.sin(a),z))
    F=[(0,1+i,1+(i+1)%na) for i in range(na)]+[(1+(j-1)*na+i,1+j*na+i,1+j*na+(i+1)%na,1+(j-1)*na+(i+1)%na) for j in range(1,nr) for i in range(na)]; o=netz('siegel',V,F,m); o.parent=P
    def st(b): P.location=(b['x'],-b['y'],b.get('z',.0)); P.rotation_euler=(R(b.get('kipp',0)),R(b.get('dreh',0)),R(b.get('roll',0))); s=b.get('mass',1); P.scale=(s,s,s)
    return st
def lupe():
    r=.21; P=leer('lupe'); M=messing(); a=drehteil('fassung',[(r*.985,-.014),(r*1.04,-.016),(r*1.085,-.004),(r*1.085,.008),(r*1.05,.02),(r*1.0,.018),(r*.985,.01),(r*.985,-.014)],M,200); h1=drehteil('zwinge',[(0,0),(.02,0),(.022,.01),(.018,.03),(.021,.045),(.021,.06),(0,.06)],M); H,N,L,b=stoff('griff',(.02,.014,.01),0,.22,Coat_Weight=.8); h2=drehteil('griff',[(0,0),(.018,0),(.024,.05),(.027,.15),(.025,.25),(.02,.3),(.012,.315),(0,.318)],H); G=drehteil('linse',[(0,.02)]+[(r*.985*math.sin(a_)/math.sin(1.),.02-.016*(1-math.cos(a_))/(1-math.cos(1.))) for a_ in [1.*i/14 for i in range(1,15)]],glas())
    w=R(-38); 
    for o,s in ((h1,r*1.07),(h2,r*1.07+.055)): o.rotation_euler=(math.pi/2,0,0); o.location=(0,-s,0)
    T=leer('stiel',P); an(T,h1,h2); T.rotation_euler=(0,0,-w); an(P,a,G)
    def st(b): P.location=(b['x'],-b['y'],b.get('z',.12)); P.rotation_euler=(R(b.get('kipp',0)),R(b.get('dreh',0)),R(b.get('roll',0))); s=b.get('mass',1); P.scale=(s,s,s)
    return st
def falter():
    import bmesh
    P=leer('falter'); K=leer('koerper',P); dk,N,L,b=stoff('pelz',(.035,.022,.014),0,.75,Sheen_Weight=.6,Sheen_Roughness=.5); n=N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=260; bu=N.new('ShaderNodeBump'); bu.inputs['Strength'].default_value=.8; bu.inputs['Distance'].default_value=.002; co=N.new('ShaderNodeTexCoord'); L.new(co.outputs['Object'],n.inputs['Vector']); L.new(n.outputs[0],bu.inputs['Height']); L.new(bu.outputs['Normal'],b.inputs['Normal'])
    for nm,pr,y in (('leib',[(0,0),(.006,.004),(.0092,.02),(.0095,.04),(.008,.065),(.0055,.085),(.002,.097),(0,.098)],-.012),('brust',[(0,0),(.009,.003),(.0125,.014),(.0115,.028),(.006,.037),(0,.038)],.024),('kopf',[(0,0),(.0055,.002),(.0075,.008),(.006,.014),(0,.016)],.040)):
        o=drehteil(nm,pr,dk,40); o.parent=K; o.rotation_euler=(math.pi/2,0,0); o.location=(0,y,0) 
    for s_ in (-1,1):
        q=[(s_*(.002+.036*u**1.1),.038+.062*u-.012*u*u,.003+.012*u) for u in [i/18 for i in range(19)]]; V=[];F=[]
        for i,(x,y,z) in enumerate(q): r_=.0007 if i<16 else .0016; V+=[(x+r_*math.cos(a),y,z+r_*math.sin(a)) for a in [2*math.pi*j/8 for j in range(8)]]
        F=[(i*8+j,i*8+(j+1)%8,(i+1)*8+(j+1)%8,(i+1)*8+j) for i in range(18) for j in range(8)]; o=netz('fuehler',V,F,dk); o.parent=K
    G=[]
    def fl(name,tex,lo,s_,mass,dz):
        m=bpy.data.materials.new(name); N,L=knoten(m); N.clear(); o=N.new('ShaderNodeOutputMaterial'); t=bild(N,tex+'.png'); h=bild(N,tex+'-h.png',True); pr=N.new('ShaderNodeBsdfPrincipled'); pr.inputs['Roughness'].default_value=.5; pr.inputs['Sheen Weight'].default_value=.35; tl=N.new('ShaderNodeBsdfTranslucent'); mx=N.new('ShaderNodeMixShader'); mx.inputs[0].default_value=.38; tr=N.new('ShaderNodeBsdfTransparent'); al=N.new('ShaderNodeMixShader'); bu=N.new('ShaderNodeBump'); bu.inputs['Strength'].default_value=.35; bu.inputs['Distance'].default_value=.0012
        L.new(t.outputs['Color'],pr.inputs['Base Color']); L.new(t.outputs['Color'],tl.inputs['Color']); L.new(h.outputs['Color'],bu.inputs['Height']); L.new(bu.outputs['Normal'],pr.inputs['Normal']); L.new(pr.outputs[0],mx.inputs[1]); L.new(tl.outputs[0],mx.inputs[2]); L.new(t.outputs['Alpha'],al.inputs[0]); L.new(tr.outputs[0],al.inputs[1]); L.new(mx.outputs[0],al.inputs[2]); L.new(al.outputs[0],o.inputs[0])
        bm=bmesh.new(); u_=bm.loops.layers.uv.new('uv'); n=26; V=[[None]*(n+1) for _ in range(n+1)]
        for j in range(n+1):
            for i in range(n+1):
                x,y=i/n*1.06,lo+j/n*1.06; V[j][i]=bm.verts.new((s_*x*mass,y*mass,mass*(.10*x*x-.05*x+.02*math.sin(y*9+x*3)*x)+dz))
        for j in range(n):
            for i in range(n):
                f=bm.faces.new([V[j][i],V[j][i+1],V[j+1][i+1],V[j+1][i]][::s_]); f.smooth=True
                for l in f.loops:
                    x=abs(l.vert.co.x)/mass/1.06; y=(l.vert.co.y/mass-lo)/1.06; l[u_].uv=((60+x*1280)/1400,(60+y*1280)/1400)
        me=bpy.data.meshes.new(name); bm.to_mesh(me); q=bpy.data.objects.new(name,me); me.materials.append(m); C.objects.link(q); g=leer('gelenk'+name,K); q.parent=g; return g
    for s_ in (-1,1): G.append((s_,fl(f'v{s_}','fl-v',-.08,s_,.215,.0035),0.)); G.append((s_,fl(f'h{s_}','fl-h',-.86,s_,.190,.001),1.))
    def st(b):
        P.location=(b['x'],-b['y'],b.get('z',.3)); P.scale=(b.get('mass',1),)*3
        if 'h' in b:
            y=Vector(b['h']).normalized(); z=Vector(b['o']); z=(z-y*z.dot(y)).normalized(); x=y.cross(z); q=Matrix((x,y,z)).transposed().to_quaternion(); P.rotation_mode='QUATERNION'; q=-q if q.dot(P.rotation_quaternion)<0 else q; P.rotation_quaternion=q
        else: P.rotation_mode='ZYX'; P.rotation_euler=(R(b.get('kipp',-35)),R(b.get('dreh',0)),R(b.get('roll',0)))
        for s_,g,h in G: w=R(b.get('schlag',20)-(6 if h else 0)); g.location=(s_*.006,.018 if not h else .004,.004); g.rotation_mode='XYZ'; g.rotation_euler=(0,-s_*w,s_*R(b.get('weit',0)*(1 if not h else .4)))
    return st
def feder():
    import random; rd=random.Random(5); P=leer('feder'); l=.40; m=bpy.data.materials.new('fahne'); N,L=knoten(m); N.clear(); o=N.new('ShaderNodeOutputMaterial'); d=N.new('ShaderNodeBsdfDiffuse'); d.inputs[0].default_value=(.94,.90,.82,1); t=N.new('ShaderNodeBsdfTranslucent'); t.inputs[0].default_value=(1,.95,.85,1); mx=N.new('ShaderNodeMixShader'); mx.inputs[0].default_value=.42; L.new(d.outputs[0],mx.inputs[1]); L.new(t.outputs[0],mx.inputs[2]); L.new(mx.outputs[0],o.inputs[0]); kiel,*_=stoff('kiel',(.80,.62,.34),0,.35,Coat_Weight=.5)
    def achse(u): return Vector((.055*math.sin(u*2.1)-.03*u,(u-.5)*l,.055*u*(1-u)*2+.03*u*u))
    V=[];F=[]
    for i in range(61):
        u=i/60; a=achse(u); r_=.0030*(1-u)**.8+.0003; V+=[(a.x+r_*math.cos(w),a.y,a.z+r_*.8*math.sin(w)) for w in [2*math.pi*j/8 for j in range(8)]]
    F=[(i*8+j,i*8+(j+1)%8,(i+1)*8+(j+1)%8,(i+1)*8+j) for i in range(60) for j in range(8)]; an(P,netz('kiel',V,F,kiel))
    V=[];F=[]; nb=520
    for s_ in (-1,1):
        kl=0.
        for i in range(nb):
            u=.13+.87*i/nb; v=(u-.13)/.87; br=(.058 if s_>0 else .046)*min(1,v/.10)**.7*(1-v**3.2)**.75+.002; flaum=max(0,1-v/.16)
            if i%23==0: kl=rd.uniform(-.10,.10)*(1 if rd.random()<.55 else .2)
            a=achse(u); w0=R(38+24*(1-v))+kl+rd.uniform(-.012,.012)+flaum*rd.uniform(-.5,.5); br*=rd.uniform(.94,1.03)*(1-.25*flaum*rd.random()); k0=len(V); m_=9; wd=.00052+.0004*flaum*0
            for j in range(m_+1):
                q=j/m_; w=w0+.42*q*q; x=a.x+s_*br*q*math.sin(w0+.16*q)*(1-.05*q); y=a.y+br*q*math.cos(w)*.92; z=a.z+.010*q-.030*q*q*(br/.058)+flaum*.01*math.sin(i*1.7+q*3)*q; b_=wd*(1-.55*q)+.00012; V+=[(x-b_*.6,y+b_,z),(x+b_*.6,y-b_,z)]
            F+=[(k0+2*j,k0+2*j+1,k0+2*j+3,k0+2*j+2) for j in range(m_)]
    an(P,netz('fahne',V,F,m))
    def st(b): P.location=(b['x'],-b['y'],b.get('z',.25)); P.rotation_euler=(R(b.get('kipp',0)),R(b.get('dreh',0)),R(b.get('roll',0))); P.scale=(b.get('mass',1),)*3
    return st
def wanduhr():
    r=.25; P=leer('wanduhr'); M=messing(); E,N,L,b=stoff('email12',rau=.3,Coat_Weight=.6,Coat_Roughness=.05); t=bild(N,'blatt12.png'); L.new(t.outputs['Color'],b.inputs['Base Color']); an(P,drehteil('reif',[(r*1.0,.0),(r*1.045,.0),(r*1.075,.012),(r*1.08,.026),(r*1.055,.042),(r*1.02,.046),(r*.99,.040),(r*.965,.026),(r*.955,.012)],M,200),scheibe('blatt',r*.96,E,.012,200),drehteil('glas',[(0,.05)]+[(r*.985*math.sin(a),.05-.014*(1-math.cos(a))/(1-math.cos(1.2))) for a in [1.2*i/14 for i in range(1,15)]],glas(),160))
    S1,*_=stoff('schwarz',(.012,.01,.009),.2,.3); S2=messing('nabe',.16,(.9,.55,.16)); breg=lambda l,b0,b1:[(-b0*.6,-l*.17),(b0*.6,-l*.17),(b0*.45,0),(b1,l*.62),(.0008,l),(-.0008,l),(-b1,l*.62),(-b0*.45,0)]; h1=platte('stunde',breg(r*.50,.0085,.0075),.0024,S1,.0007); h1.location=(0,0,.019); h2=platte('minute',breg(r*.76,.0070,.0048),.0024,S1,.0007); h2.location=(0,0,.0235); nb=drehteil('nabe',[(0,.008),(.008,.0075),(.0115,.004),(.0115,0)],S2); nb.location=(0,0,.026); an(P,h1,h2,nb)
    GR,N,L,b=stoff('goldring',(.95,.60,.16),1,.16); b.inputs['Emission Color'].default_value=(1,.55,.12,1); b.inputs['Emission Strength'].default_value=.10; me=bpy.data.meshes.new('ring'); ro=bpy.data.objects.new('ring',me); C.objects.link(ro); ro.parent=P; me.materials.append(GR); n=180
    def st(b):
        P.location=(b['x'],-b['y'],b.get('z',.012)); P.rotation_euler=(R(b.get('kipp',0)),R(b.get('dreh',0)),R(b.get('winkel',0))); P.scale=(b.get('mass',1),)*3; h1.rotation_euler=(0,0,-2*math.pi*b.get('zeit',0)/12); h2.rotation_euler=(0,0,-2*math.pi*b.get('zeit',0)); f=max(1e-4,min(1,b.get('ring',0))); ro.hide_render=b.get('ring',0)<=.002
        pr=[(r*.846,.0122),(r*.853,.0165),(r*.872,.0185),(r*.92,.0185),(r*.940,.0165),(r*.947,.0122)]; k=len(pr); V=[(a*math.sin(2*math.pi*f*i/n),a*math.cos(2*math.pi*f*i/n),z) for i in range(n+1) for a,z in pr]; me.clear_geometry(); me.from_pydata(V,[],[(i*k+j,i*k+j+1,(i+1)*k+j+1,(i+1)*k+j) for i in range(n) for j in range(k-1)]+[tuple(range(k)),tuple(range(n*k+k-1,n*k-1,-1))]); me.update()
        for p in me.polygons: p.use_smooth=len(p.vertices)==4
    return st
def schild():
    import bmesh
    w,h,d,e=.46,.26,.010,.022; P=leer('schild'); K=leer('platte',P); M=messing(); n=12; E=[(sx*(w/2-e)+e*math.cos(a),sy*(h/2-e)+e*math.sin(a)) for sx,sy,a0 in ((1,1,0),(-1,1,90),(-1,-1,180),(1,-1,270)) for a in [R(a0+90*i/n) for i in range(n+1)]]
    for nm,tex,z,sp in (('v','schild-v.png',d/2,1),('h','schild-h.png',-d/2,-1)):
        m=bpy.data.materials.new('s'+nm); N,L=knoten(m); b=next(q for q in N if q.type=='BSDF_PRINCIPLED'); t=bild(N,tex,True); mx=N.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.inputs[6].default_value=(.90,.62,.26,1); mx.inputs[7].default_value=(.045,.025,.012,1); L.new(t.outputs['Color'],mx.inputs[0]); L.new(mx.outputs[2],b.inputs['Base Color']); b.inputs['Metallic'].default_value=1; b.inputs['Roughness'].default_value=.3; no=N.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value=14; mp=N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(1,28,1); co=N.new('ShaderNodeTexCoord'); L.new(co.outputs['Object'],mp.inputs[0]); L.new(mp.outputs[0],no.inputs['Vector']); r=N.new('ShaderNodeMapRange'); r.inputs['To Min'].default_value=.24; r.inputs['To Max'].default_value=.42; L.new(no.outputs[0],r.inputs['Value']); L.new(r.outputs['Result'],b.inputs['Roughness']); bu=N.new('ShaderNodeBump'); bu.invert=True; bu.inputs['Strength'].default_value=.7; bu.inputs['Distance'].default_value=.0016; L.new(t.outputs['Color'],bu.inputs['Height']); L.new(bu.outputs['Normal'],b.inputs['Normal'])
        o=netz('seite'+nm,[(x,y,z) for x,y in E],[tuple(range(len(E)))[::sp]],m,False,uv=(lambda c:(.5+c.x/w,.5+c.y/h)) if sp>0 else (lambda c:(.5-c.x/w,.5+c.y/h))); o.parent=K
    k=netz('kante',[(x,y,-d/2) for x,y in E]+[(x,y,d/2) for x,y in E],[(i,(i+1)%len(E),len(E)+(i+1)%len(E),len(E)+i) for i in range(len(E))],M); k.parent=K
    for s_ in (-1,1):
        o=ring('oese',.011,.0032,M,40,12); o.parent=K; o.location=(s_*.17,h/2+.007,0)
        for i in range(AUF.get('glieder',26)): g=ring('glied',.0085,.0027,M,24,8,.72,1.25); g.parent=K; g.location=(s_*.17,h/2+.026+i*.0158,0); g.rotation_euler=(0,R(90 if i%2 else 10),0)
    def st(b):
        l=b.get('laenge',.55); P.location=(b['x'],l-b['y'],b.get('z',.08)); P.rotation_euler=(R(b.get('kipp',0)),0,R(b.get('winkel',0))); K.location=(0,-l,0); K.rotation_euler=(0,R(b.get('dreh',0)),0); P.scale=(1,)*3
    return st
def zart(name,farbe,durch=.42):
    """duennes, durchscheinendes Gewebe (Haerchen, Federn): halb gestreut, halb durchleuchtet"""
    m=bpy.data.materials.new(name); N,L=knoten(m); N.clear(); o=N.new('ShaderNodeOutputMaterial'); d=N.new('ShaderNodeBsdfDiffuse'); d.inputs[0].default_value=(*farbe,1); t=N.new('ShaderNodeBsdfTranslucent'); t.inputs[0].default_value=(*farbe,1); x=N.new('ShaderNodeMixShader'); x.inputs[0].default_value=durch; L.new(d.outputs[0],x.inputs[1]); L.new(t.outputs[0],x.inputs[2]); L.new(x.outputs[0],o.inputs[0]); return m
def blume(nur_schirme=False):
    """Pusteblume. Jede Lage bringt ihre Schirmchen fertig berechnet mit: s=[nr,x,y,z,qw,qx,qy,qz, nr,...] in Blender-Richtung (y nach oben), Ursprung in der Nabe des Schirms"""
    import random; from mathutils import Quaternion
    ma=AUF.get('mass',1.15); H_=zart('haerchen',tuple(AUF.get('haarfarbe',(.93,.90,.84))),.45); ST,*_=stoff('stielchen',(.60,.48,.30),0,.5); FR,*_=stoff('frucht',(.17,.095,.045),0,.55); M3=(H_,ST,FR)
    def schirm(k):
        rd=random.Random(k); V=[];F=[];I=[]
        def rohr(Q,rad,mi,n=3):
            b0=len(V)
            for i,(p_,r_) in enumerate(zip(Q,rad)):
                t_=(Q[min(i+1,len(Q)-1)]-Q[max(i-1,0)]).normalized(); a=t_.cross(Vector((.31,.77,.55))).normalized(); c_=t_.cross(a); V.extend(p_+a*(r_*math.cos(2*math.pi*j/n))+c_*(r_*math.sin(2*math.pi*j/n)) for j in range(n))
            for i in range(len(Q)-1):
                for j in range(n): F.append((b0+i*n+j,b0+i*n+(j+1)%n,b0+(i+1)*n+(j+1)%n,b0+(i+1)*n+j)); I.append(mi)
        nh=AUF.get('haerchen',44)
        for h in range(nh):
            az=2*math.pi*(h+rd.uniform(-.35,.35))/nh; el=R(64+rd.uniform(-9,9)); l=.060*rd.uniform(.86,1.07); p_=Vector((0,0,0)); Q=[p_.copy()]
            for i in range(5): w=el+R(-16+30*(i+.5)/5); p_=p_+Vector((math.sin(w)*math.cos(az),math.sin(w)*math.sin(az),math.cos(w)))*(l/5); Q.append(p_.copy())
            rohr(Q,[AUF.get('haardicke',.00052)*(1-.55*i/5) for i in range(6)],0)
        b1,b2=rd.uniform(-.004,.004),rd.uniform(-.004,.004); rohr([Vector((b1*math.sin(u*3.1),b2*math.sin(u*3.1),-.088*u)) for u in [i/7 for i in range(8)]],[.0008]*8,1,5); rohr([Vector((0,0,-.088-.022*u)) for u in [i/7 for i in range(8)]],[.0006,.0019,.0026,.0029,.0027,.0021,.0011,.0002],2,7)
        me=bpy.data.meshes.new(f'schirm{k}'); me.from_pydata([tuple(v*ma) for v in V],[],F)
        for m in M3: me.materials.append(m)
        me.polygons.foreach_set('material_index',I); me.polygons.foreach_set('use_smooth',[True]*len(F)); me.update(); return me
    FORM=[schirm(k) for k in range(5)]; SCH=[]
    for i in range(AUF.get('schirme',150)): o=bpy.data.objects.new(f's{i}',FORM[i%5]); C.objects.link(o); o.rotation_mode='QUATERNION'; o.hide_render=True; SCH.append(o)
    P=leer('kopf')
    if not nur_schirme:
        G_,N,L,b=stoff('stiel',(.34,.33,.13),0,.42,Coat_Weight=.15); n=N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=14; x=N.new('ShaderNodeMix'); x.data_type='RGBA'; x.inputs[6].default_value=(.30,.33,.12,1); x.inputs[7].default_value=(.42,.25,.13,1); co=N.new('ShaderNodeTexCoord'); L.new(co.outputs['Object'],n.inputs['Vector']); L.new(n.outputs[0],x.inputs[0]); L.new(x.outputs[2],b.inputs['Base Color'])
        Q=[Vector((.12*(i/40)**2,-1.15*i/40,-.04*i/40)) for i in range(41)]; V=[(q.x+r_*math.cos(a),q.y,q.z+r_*math.sin(a)) for i,q in enumerate(Q) for r_ in [.0062+.0035*i/40] for a in [2*math.pi*j/16 for j in range(16)]]; an(P,netz('stiel',V,[(i*16+j,i*16+(j+1)%16,(i+1)*16+(j+1)%16,(i+1)*16+j) for i in range(40) for j in range(16)],G_))
        B_,N,L,b=stoff('boden',(.30,.25,.13),0,.7); v=N.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value=190; bu=N.new('ShaderNodeBump'); bu.inputs['Strength'].default_value=.7; bu.inputs['Distance'].default_value=.002; co=N.new('ShaderNodeTexCoord'); L.new(co.outputs['Object'],v.inputs['Vector']); L.new(v.outputs['Distance'],bu.inputs['Height']); L.new(bu.outputs['Normal'],b.inputs['Normal'])
        k_=drehteil('boden',[(0,.0165)]+[(.0165*math.sin(a),.0165*math.cos(a)) for a in [math.pi*i/18 for i in range(1,18)]]+[(0,-.0165)],B_,48); k_.scale=(ma,)*3; an(P,k_)
        for i in range(13):                                                                # zurueckgeschlagene Huellblaetter unter dem Kopf
            a=2*math.pi*i/13; V=[]
            for j in range(9): u=j/8; r_=.012+.030*math.sin(u*1.9); y=-.012-.050*u**1.3; w=.0042*math.sin(math.pi*min(1,.15+u*.85))+.0003; c_=Vector((math.cos(a),0,math.sin(a))); q=Vector((-math.sin(a),0,math.cos(a))); V+=[tuple(c_*r_+Vector((0,y,0))+q*w),tuple(c_*r_+Vector((0,y,0))-q*w)]
            an(P,netz(f'blatt{i}',V,[(2*j,2*j+1,2*j+3,2*j+2) for j in range(8)],G_))
    if AUF.get('fokus'): global SCHAERFE; SCHAERFE=(AUF['fokus'],AUF.get('blende',3.5))
    def st(b):
        P.location=(b['x'],-b['y'],b.get('z',.2)); P.rotation_euler=(0,R(b.get('dreh',0)),R(b.get('winkel',0))); s=b['s']; da=set()
        for k in range(0,len(s),8):
            o=SCH[int(s[k])]; q=Quaternion(s[k+4:k+8]); o.location=s[k+1:k+4]; o.rotation_quaternion=-q if q.dot(o.rotation_quaternion)<0 else q; o.hide_render=False; da.add(int(s[k]))
        for i,o in enumerate(SCH):
            if i not in da: o.hide_render=True
    return st
def massband():
    """Schneidermassband als Band im Wind. Lage: s = Weg der Messingspitze auf der Bahn, t = Zeit fuers Flattern. AUF: bahn=[[x,y,z],...] (Rohbild/1000, y nach unten), laenge, breite"""
    import numpy as np; from PIL import Image,ImageDraw,ImageFont
    L_,B_=AUF.get('laenge',1.9),AUF.get('breite',.062); q=2600; bw,bh=int(L_*q),int(B_*q); im=Image.new('RGB',(bw,bh),(236,224,196)); d=ImageDraw.Draw(im); F=ImageFont.truetype(AUF['schrift'],int(bh*.50)); cm=.046*q; k=1
    for i in range(int(bw/cm*10)):
        x=i*cm/10; h=.30 if i%10==0 else .21 if i%5==0 else .13; d.line([(x,0),(x,bh*h)],fill=(48,38,30),width=5 if i%10==0 else 3); d.line([(x,bh*(1-h*.72)),(x,bh)],fill=(48,38,30),width=3)
        if i%10==5 and i>5: t=str(i//10+1); d.text((x+cm*.5-F.getlength(t)/2,bh*.80),t,(150,32,26) if (i//10+1)%10==0 else (40,32,26),F,anchor='ls') if x+cm<bw-.05*q else None
    d.line([(0,2),(bw,2)],fill=(200,186,152),width=4); d.line([(0,bh-3),(bw,bh-3)],fill=(200,186,152),width=4); z=D+'massband.png'; im.save(t:=f'{z[:-4]}.{os.getpid()}.png'); os.replace(t,z)      # erst fertig schreiben, dann tauschen: sonst liest der zweite Arbeiter eine halbe Datei und rechnet pink
    TU,N,K_,b=stoff('tuch',(1,1,1),0,.46,Coat_Weight=.18,Coat_Roughness=.3); t=N.new('ShaderNodeTexImage'); t.image=lade(z); K_.new(t.outputs[0],b.inputs['Base Color']); w_=N.new('ShaderNodeTexWave'); w_.inputs['Scale'].default_value=260; bu=N.new('ShaderNodeBump'); bu.inputs['Strength'].default_value=.10; bu.inputs['Distance'].default_value=.0006; co=N.new('ShaderNodeTexCoord'); K_.new(co.outputs['UV'],w_.inputs['Vector']); K_.new(w_.outputs['Color'],bu.inputs['Height']); K_.new(bu.outputs['Normal'],b.inputs['Normal'])
    ME=messing('spitze',.24)
    P=np.array(AUF['bahn'],float); n=len(P); m=np.gradient(P,axis=0); u=np.linspace(0,n-1,6000); i=np.minimum(u.astype(int),n-2); f=(u-i)[:,None]; B=(2*f**3-3*f**2+1)*P[i]+(f**3-2*f**2+f)*m[i]+(-2*f**3+3*f**2)*P[i+1]+(f**3-f**2)*m[i+1]; l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(B,axis=0),axis=1))]; print('Bahnlaenge',round(l[-1],3)); NX,NY=520,6
    def punkte(b):
        s=b['s']-L_*(1-np.arange(NX+1)/NX); X=np.stack([np.interp(s,l,B[:,j]) for j in range(3)],1); ue=np.maximum(0,s-l[-1])[:,None]; un=np.maximum(0,-s)[:,None]; X=X+ue*(B[-1]-B[-9])/np.linalg.norm(B[-1]-B[-9])-un*(B[8]-B[0])/np.linalg.norm(B[8]-B[0])
        T=np.gradient(X,axis=0); T/=np.linalg.norm(T,axis=1)[:,None]; NO=np.stack([-T[:,1],T[:,0],T[:,0]*0],1); NO/=np.maximum(np.linalg.norm(NO,axis=1),1e-6)[:,None]
        we=2*math.pi*(s/.62-1.1*b['t']); X=X+NO*(.016*np.sin(we))[:,None]; X[:,2]+=.045*np.sin(we*.8+1); ta=.55*np.sin(2*math.pi*(s/1.05-.5*b['t'])+.6); W_=NO*np.cos(ta)[:,None]+np.array([0,0,1])*np.sin(ta)[:,None]
        V=X[:,None]+W_[:,None]*(np.linspace(-.5,.5,NY+1)*B_)[None,:,None]; V=V.reshape(-1,3); return np.stack([V[:,0],-V[:,1],V[:,2]],1).astype(np.float32).ravel()
    FL=[(a*(NY+1)+j,(a+1)*(NY+1)+j,(a+1)*(NY+1)+j+1,a*(NY+1)+j+1) for a in range(NX) for j in range(NY)]; me=bpy.data.meshes.new('band'); me.from_pydata(punkte(AUF['bilder'][0]).reshape(-1,3).tolist(),[],FL); me.materials.append(TU); me.materials.append(ME); uv=me.uv_layers.new(name='uv')
    for fl in me.polygons:
        a,j=divmod(fl.index,NY); fl.use_smooth=True; fl.material_index=int(a<NX*.026/L_ or a>=NX*(1-.030/L_))
        for li,(x,y) in zip(fl.loop_indices,((a,j),(a+1,j),(a+1,j+1),(a,j+1))): uv.data[li].uv=(x/NX,1-y/NY)
    o=bpy.data.objects.new('band',me); C.objects.link(o); G0=o.shape_key_add(name='Basis'); G1=o.shape_key_add(name='bis')
    def st(b): v=punkte(b); G0.data.foreach_set('co',v); G1.data.foreach_set('co',v); G1.value=0; me.update()
    def form(a,b):                                                                     # verformtes Band: Bewegungsunschaerfe ueber die Form, nicht ueber die Lage
        G0.data.foreach_set('co',punkte(a)); G1.data.foreach_set('co',punkte(b)); k=me.shape_keys; k.animation_data_clear()
        for f_,x in ((1,0.),(2,1.)): G1.value=x; G1.keyframe_insert('value',frame=f_)
        me.update()
    st.form=form; return st
SCHAERFE=None
# ---- Zimmer: Kamera, Licht, Schattenwand
stelle=dict(uhr=uhr,karte=karte,siegel=siegel,lupe=lupe,falter=falter,feder=feder,wanduhr=wanduhr,schild=schild,blume=blume,schirme=lambda:blume(True),massband=massband,magnolie=lambda:__import__('magnolie').bau(globals()),blaetter=lambda:__import__('magnolie').lose(globals()),gestirn=lambda:__import__('gestirn').bau(globals()),krone=lambda:__import__('krone').bau(globals()),tafel=lambda:__import__('tafel').bau(globals()),wendeschild=lambda:__import__('wendeschild').bau(globals()),sanduhr=lambda:__import__('sanduhr').bau(globals()),kalender=lambda:__import__('kalender').bau(globals()),faecher=lambda:__import__('faecher').bau(globals()))[WAS]()
ca=bpy.data.cameras.new('k'); k=bpy.data.objects.new('k',ca); C.objects.link(k); S.camera=k; k.location=(.576,-1.024,6); ca.sensor_fit='HORIZONTAL'; ca.sensor_width=36; ca.lens=36*6/1.152
if SCHAERFE: ca.dof.use_dof=True; ca.dof.focus_distance,ca.dof.aperture_fstop=SCHAERFE                 # Vordergrund unscharf wie durch eine lange Brennweite
W=bpy.data.worlds.new('w'); S.world=W; N,L=knoten(W); N.clear(); o=N.new('ShaderNodeOutputWorld'); bg=N.new('ShaderNodeBackground'); t=N.new('ShaderNodeTexEnvironment'); t.image=lade(D+'raum.png'); L.new(t.outputs[0],bg.inputs[0]); L.new(bg.outputs[0],o.inputs[0]); bg.inputs[1].default_value=AUF.get('raumlicht',1.25); tc=N.new('ShaderNodeTexCoord'); mp=N.new('ShaderNodeMapping'); mp.inputs['Rotation'].default_value=(math.pi/2,0,0); L.new(tc.outputs['Generated'],mp.inputs[0]); L.new(mp.outputs[0],t.inputs[0])
def lampe(ort,ziel,gr,watt,farbe):
    l=bpy.data.lights.new('l','AREA'); l.size=gr; l.energy=watt; l.color=farbe; o=bpy.data.objects.new('l',l); C.objects.link(o); o.location=ort; o.rotation_euler=(Vector(ziel)-Vector(ort)).to_track_quat('-Z','Y').to_euler(); return o
mitte=AUF.get('licht_auf',[.6,-.5,0]); lampe((-.9,.9,2.6),mitte,1.3,AUF.get('watt',82),(1,.95,.88))
streif=lampe((-.6,.3,.9),mitte,.25,0,(1,.97,.9))
if AUF.get('wand',1):
    we=netz('wand',[(-3,-6,0),(5,-6,0),(5,4,0),(-3,4,0)],[(0,1,2,3)],stoff('wand',(.78,.68,.54),0,.9)[0]); we.is_shadow_catcher=True
S.render.engine='CYCLES'; cy=S.cycles; cy.device='CPU'; cy.samples=AUF.get('proben',48); cy.use_denoising=True; cy.use_light_tree=False; cy.denoiser='OPENIMAGEDENOISE'; cy.denoising_prefilter=AUF.get('vorfilter','ACCURATE'); cy.denoising_quality=AUF.get('entrauschen','HIGH'); cy.use_adaptive_sampling=True; cy.adaptive_threshold=AUF.get('rauschen',.03); cy.adaptive_min_samples=AUF.get('mindest',0); cy.max_bounces=AUF.get('spruenge',4); cy.transparent_max_bounces=6; cy.caustics_reflective=False; cy.caustics_refractive=False; cy.sample_clamp_indirect=6
S.render.film_transparent=True; S.view_settings.view_transform='Standard'; S.view_settings.look='None'; q=AUF.get('masstab',1); S.render.resolution_x,S.render.resolution_y=1152,2048; S.render.resolution_percentage=int(100*q); x0,y0,x1,y1=AUF['feld']; S.render.use_border=S.render.use_crop_to_border=True; S.render.border_min_x,S.render.border_max_x=x0/1152,x1/1152; S.render.border_min_y,S.render.border_max_y=1-y1/2048,1-y0/2048
im=S.render.image_settings; im.file_format='PNG'; im.color_mode='RGBA'; im.color_depth='16'; im.compression=30; S.render.threads_mode='FIXED'; S.render.threads=int(os.environ.get('KERNE',AUF.get('kerne',2))); S.render.use_persistent_data=True
if AUF.get('unschaerfe',1): S.render.use_motion_blur=True; S.render.motion_blur_shutter=.5; S.render.motion_blur_position='START'; bpy.context.preferences.edit.keyframe_new_interpolation_type='LINEAR'
import numpy as np,cv2
WP,HP=int(1152*q),int(2048*q); FX0,FY0,FX1,FY1=(min(g_,round(v_*q)) for v_,g_ in ((x0,WP),(y0,HP),(x1,WP),(y1,HP)))
def kasten(lagen):
    """Bildrechteck des Gegenstands in diesen Lagen (Bildpunkte der Rechnung), mit Rand: nur dort wird gerechnet"""
    U=[];V=[]
    for l in lagen:
        stelle(l); bpy.context.view_layer.update(); dg=bpy.context.evaluated_depsgraph_get()
        for o in C.objects:
            if o.type not in('MESH','CURVE','CURVES') or o.hide_render: continue
            e=o.evaluated_get(dg)
            for c_ in e.bound_box: p_=e.matrix_world@Vector(c_); k_=6/max(.2,6-p_.z); U.append((.576+(p_.x-.576)*k_)*1000*q); V.append((1.024+(-p_.y-1.024)*k_)*1000*q)
    return max(FX0,int(min(U))-14),max(FY0,int(min(V))-14),min(FX1,int(max(U))+15),min(FY1,int(max(V))+15)
def rechne(z,r):
    """rechnet das Rechteck r und setzt es in das volle Feld; Rueckgabe: wurde am Rand etwas abgeschnitten?"""
    a0,b0,a1,b1=r; voll=np.zeros((FY1-FY0,FX1-FX0,4),np.uint16); rand=0
    if a1-a0>3 and b1-b0>3:
        S.render.border_min_x,S.render.border_max_x=(a0+.01)/WP,(a1+.01)/WP; S.render.border_min_y,S.render.border_max_y=(HP-b1+.01)/HP,(HP-b0+.01)/HP
        t_=z[:-4]+'.teil.png'; S.render.filepath=t_; bpy.ops.render.render(write_still=True); i_=cv2.imread(t_,-1); os.remove(t_); assert i_.shape==(b1-b0,a1-a0,4),(i_.shape,r); voll[b0-FY0:b1-FY0,a0-FX0:a1-FX0]=i_; A_=i_[...,3]
        rand=max([0]+[int(A_[:,0].max())]*(a0>FX0)+[int(A_[:,-1].max())]*(a1<FX1)+[int(A_[0].max())]*(b0>FY0)+[int(A_[-1].max())]*(b1<FY1))
    cv2.imwrite(z[:-4]+'.neu.png',voll,[cv2.IMWRITE_PNG_COMPRESSION,1]); os.replace(z[:-4]+'.neu.png',z); return rand>300
fertig={}; TEIL=[int(x) for x in os.environ.get('TEIL','0/1').split('/')]                  # zwei Arbeiter teilen sich die Bilder in Bloecken
for nr,b in enumerate(AUF['bilder']):
    if nr//12%TEIL[1]!=TEIL[0]: continue
    lage=json.dumps([AUF['feld'],q,{k_:v_ for k_,v_ in b.items() if k_!='n'}],sort_keys=True); z=f"{ZIEL}/{b['n']:04d}.png"; zl=z[:-3]+'lage'      # neben jedem Bild steht, fuer welche Lage es gerechnet wurde: aendert sich die Szene, rechnet nur neu, was anders ist
    if os.path.exists(z) and os.path.exists(zl) and open(zl).read()==lage: fertig[lage]=z; continue
    if os.path.exists(z): os.remove(z)
    if lage in fertig and os.path.exists(fertig[lage]): os.link(fertig[lage],z); open(zl,'w').write(lage); continue
    fertig[lage]=z; u=b.get('streif',-9); streif.data.energy=0 if u<-5 else AUF.get('streifwatt',14); streif.location=(AUF.get('streifx',.3)+u*.9,-AUF.get('streify',.3)+.35,.75); streif.rotation_euler=(Vector((AUF.get('streifx',.3),-AUF.get('streify',.3),0))-streif.location).to_track_quat('-Z','Y').to_euler()
    for o in list(C.objects): o.animation_data_clear()
    K_=kasten([b]+([b['bis']] if 'bis' in b else []))
    if S.render.use_motion_blur and 'bis' in b:                                       # Lage am Anfang und Ende der Belichtung als Schluessel
        for o in list(C.objects): o.animation_data_clear()
        for f,l in ((1,b),(2,b['bis'])):
            stelle(l)
            for o in C.objects:
                if o.type in('EMPTY','MESH') : o.keyframe_insert('location',frame=f); o.keyframe_insert('rotation_quaternion' if o.rotation_mode=='QUATERNION' else 'rotation_euler',frame=f); o.keyframe_insert('scale',frame=f)
        if hasattr(stelle,'form'): stelle.form(b,b['bis'])
        S.frame_set(1)
    else: stelle(b); S.frame_set(1)
    if rechne(z,K_): print('RAND',z,K_,flush=True); rechne(z,(FX0,FY0,FX1,FY1))
    open(zl,'w').write(lage)
