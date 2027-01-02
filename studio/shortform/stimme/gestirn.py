"""gestirn.py: Sonne und Mond an einem Messingarm, der hinter Andreas Kopf gelagert ist (Edit „Tag oder Nacht?").
Lage: x,y,z = Lager; w,v = Winkel von Sonne und Mond in Grad (0 = senkrecht ueber ihr, im Uhrzeigersinn; jeder hat seinen eigenen Arm); r1,r2 = Drehung der beiden Strahlenkraenze; puls = Groesse der Strahlen;
phase = Drehung der Mondkugel (0 = Vollmond, 180 = nachtblaue Seite vorn); so,mo = sichtbar (0/1: was hinter ihr steht, wird nicht gerechnet)"""
import math,random,bpy
def bau(r):
    netz,ring,drehteil,messing,stoff,leer,an,C,AUF=[r[k] for k in ('netz','ring','drehteil','messing','stoff','leer','an','C','AUF')]; R=math.radians; RAD=AUF.get('radius',.43); P=leer('lager')
    def glanz(m,e):
        b=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED'); b.inputs['Emission Color'].default_value=(1,.56,.13,1); b.inputs['Emission Strength'].default_value=e; return m
    M=messing('arm',.2); GO=glanz(messing('gold',.20,(1.,.66,.20)),.10); G2=glanz(messing('gold2',.28,(.95,.50,.11)),.07); sg,mg=AUF.get('sonne',1.28),AUF.get('mond',1.2)
    def stange(name,a,b,d,m,n=20): o=drehteil(name,[(0,a),(d*.75,a),(d,a+d*.5),(d,b-d*.5),(d*.75,b),(0,b)],m,n); o.rotation_euler=(-math.pi/2,0,0); return o            # entlang +y
    def kugel(name,rad,m,n=40): return drehteil(name,[(rad*math.sin(math.pi*i/(n//2)),-rad*math.cos(math.pi*i/(n//2))) for i in range(n//2+1)],m,n)
    def strahl(name,a,b,br,ho,m,welle=0.,n=22):
        """ein Strahl mit Grat: zwei schraege Flaechen, die das Licht verschieden fangen"""
        V=[];F=[]
        for s in (-1,1):
            k=len(V)
            for i in range(n+1):
                u=i/n; y=a+(b-a)*u; x=welle*math.sin(u*math.pi*2.15)*(.35+.65*u); w=br*((1-u)**.82 if welle else 1-u)+.0004; V+=[(x,y,ho*(1-.72*u)),(x+s*w,y,0.),(x+s*w,y,-.004)]
            F+=[(k+3*i+j,k+3*i+j+1,k+3*i+j+4,k+3*i+j+3)[::-s] for i in range(n) for j in (0,1)]
        return netz(name,V,F,m)
    # ---- Sonne
    A=leer('sonnenarm',P); SO=leer('sonne',A); SO.location=(0,RAD,0); K1=leer('kranz1',SO); K2=leer('kranz2',SO); K1.location=(0,0,.010); K2.location=(0,0,.001); T1=[stange('arm1',.16,RAD-.06*sg,.0062,M)]
    for i in range(12):
        o=strahl(f'g{i}',.050,.128,.0130,.0105,GO); o.parent=K1; o.rotation_euler=(0,0,R(30*i)); o=strahl(f'f{i}',.050,.117,.0135,.0085,G2,.0075); o.parent=K2; o.rotation_euler=(0,0,R(30*i+15))
    an(SO,drehteil('scheibe',[(.0,.041),(.016,.0395),(.031,.035),(.043,.0275),(.0515,.018),(.0535,.012)],GO,120)); q=ring('fassung',.0565,.0042,G2,120,18); q.location=(0,0,.014); an(SO,q); PE=[]
    for i in range(30): o=kugel(f'perle{i}',.0035,GO,16); o.location=(.0645*math.cos(2*math.pi*i/30),.0645*math.sin(2*math.pi*i/30),.0155); o.parent=SO
    an(A,*T1)
    # ---- Mond
    B=leer('mondarm',P); MO=leer('mond',B); MO.location=(0,RAD,0); KU=leer('kugel',MO); rm=.092; T2=stange('arm2',.16,RAD-.111*mg,.0062,M); an(B,T2)
    m=bpy.data.materials.new('mondstoff'); N,L=r['knoten'](m); N.clear(); aus=N.new('ShaderNodeOutputMaterial'); mix=N.new('ShaderNodeMixShader'); si=N.new('ShaderNodeBsdfPrincipled'); bl=N.new('ShaderNodeBsdfPrincipled'); co=N.new('ShaderNodeTexCoord'); tr=N.new('ShaderNodeSeparateXYZ'); gr=N.new('ShaderNodeMath'); gr.operation='GREATER_THAN'; gr.inputs[1].default_value=0
    L.new(co.outputs['Object'],tr.inputs[0]); L.new(tr.outputs['Z'],gr.inputs[0]); L.new(gr.outputs[0],mix.inputs[0]); L.new(bl.outputs[0],mix.inputs[1]); L.new(si.outputs[0],mix.inputs[2]); L.new(mix.outputs[0],aus.inputs[0])
    def setz(b,**k):
        for a,v in k.items(): b.inputs[a.replace('_',' ')].default_value=v
    setz(si,Metallic=.30,Roughness=.38,Emission_Strength=.05,Emission_Color=(.80,.88,1,1)); setz(bl,Base_Color=(.010,.030,.125,1),Roughness=.16,Coat_Weight=1,Coat_Roughness=.03)
    meer=N.new('ShaderNodeTexNoise'); meer.inputs['Scale'].default_value=12; meer.inputs['Detail'].default_value=3; L.new(co.outputs['Object'],meer.inputs['Vector']); ra=N.new('ShaderNodeValToRGB'); ra.color_ramp.elements[0].position=.43; ra.color_ramp.elements[0].color=(.36,.39,.47,1); ra.color_ramp.elements[1].position=.55; ra.color_ramp.elements[1].color=(.98,.98,1.,1); L.new(meer.outputs[0],ra.inputs[0]); L.new(ra.outputs[0],si.inputs['Base Color']); h=None
    for sk,st in ((23,1.),(47,.55)):                                                        # Krater in zwei Groessen: Wall und flache Mulde
        v=N.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value=sk; v.inputs['Randomness'].default_value=1; L.new(co.outputs['Object'],v.inputs['Vector']); q=N.new('ShaderNodeValToRGB'); e=q.color_ramp.elements; e[0].position=0; e[0].color=(.35,)*3+(1,); e[1].position=.62; e[1].color=(.5,)*3+(1,); x=e.new(.24); x.color=(.38,)*3+(1,); x=e.new(.33); x.color=(.72,)*3+(1,); x=e.new(.44); x.color=(.52,)*3+(1,); L.new(v.outputs['Distance'],q.inputs[0]); k=N.new('ShaderNodeMath'); k.operation='MULTIPLY'; k.inputs[1].default_value=st; L.new(q.outputs[0],k.inputs[0])
        if h: s=N.new('ShaderNodeMath'); s.operation='ADD'; L.new(h.outputs[0],s.inputs[0]); L.new(k.outputs[0],s.inputs[1]); h=s
        else: h=k
    bu=N.new('ShaderNodeBump'); bu.inputs['Strength'].default_value=.55; bu.inputs['Distance'].default_value=.006; L.new(h.outputs[0],bu.inputs['Height']); L.new(bu.outputs[0],si.inputs['Normal'])
    an(KU,kugel('mondkugel',rm,m,128)); q=ring('naht',rm+.0006,.0026,GO,140,14); an(KU,q); rnd=random.Random(4); i=0
    while i<22:                                                                             # goldene Punkte auf der Nachtseite
        a,b=rnd.uniform(-1.15,1.15),rnd.uniform(-1.1,1.1); x,y=rm*math.sin(a)*math.cos(b),rm*math.sin(b); z=-rm*math.cos(a)*math.cos(b); o=kugel(f'punkt{i}',rnd.choice((.0016,.0022,.0031)),GO,12); o.location=(x,y,z); o.parent=KU; i+=1
    an(MO,ring('reif',.1085,.0036,M,160,16))
    for s in (-1,1): o=stange(f'zapfen{s}',rm-.002,.1085,.0034,M); o.parent=MO; o.rotation_euler=(-math.pi/2 if s>0 else math.pi/2,0,0); k=kugel(f'knauf{s}',.0068,GO,24); k.location=(0,s*.1135,0); k.parent=MO
    teil=lambda e:[e]+[y for x in e.children for y in teil(x)]; SON,MON=teil(A),teil(B)
    def st(b):
        P.location=(b['x'],-b['y'],b.get('z',.1)); P.rotation_euler=(R(b.get('kipp',0)),R(b.get('dreh',0)),0); w,v=b['w'],b['v']; A.rotation_euler=(0,0,R(-w)); B.rotation_euler=(0,0,R(-v)); SO.rotation_euler=(0,0,R(w)); SO.scale=(sg,)*3; MO.scale=(mg,)*3; MO.rotation_euler=(R(b.get('mk',-9)),0,R(v-b.get('achse',21))); KU.rotation_euler=(0,R(b.get('phase',0)),0)
        K1.rotation_euler=(0,0,R(b.get('r1',0))); K2.rotation_euler=(0,0,R(-b.get('r2',0))); p=b.get('puls',1); K1.scale=(p,p,1); K2.scale=(p,p,1)
        for l,s in ((SON,b.get('so',1)),(MON,b.get('mo',1))):
            for o in l: o.hide_render=not s
    return st
