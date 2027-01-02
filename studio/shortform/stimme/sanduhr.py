"""sanduhr.py: Sanduhr aus Messing und Glas an einem Wandlager, dreht sich in der Bildebene (Edit „Trotzdem“). Der Sand hat die Farbe des Haars.
Lage: x,y = Mitte, z = Abstand der Achse zur Wand, mass = Groesse, dreh = Drehung im Uhrzeigersinn (Grad), a = Anteil des Sands im Kolben A (liegt bei dreh = 0 oben), der Rest liegt in B,
      last = Richtung, in der der Sand liegt (Grad, hinkt der Drehung nach), rinnt = 0..1 Strahl, kegel/trichter = Steigung der Haeufchen, weg = wie weit der Sand schon gewandert ist, zeit = fuer das Flirren"""
import math,bpy,numpy as np
LG,VOLL=.178,.60                                                              # Laenge eines Kolbens, so viel eines Kolbens fuellt der ganze Sand
def bau(r):
    from scipy.interpolate import CubicSpline; from skimage.measure import marching_cubes
    netz,drehteil,messing,stoff,leer,ring,knoten,an,C,AUF,R=[r[k] for k in ('netz','drehteil','messing','stoff','leer','ring','knoten','an','C','AUF','R')]
    f=CubicSpline([0,.07,.17,.32,.50,.66,.82,.93,1.0],[.0046,.0062,.0180,.0440,.0655,.0722,.0680,.0530,.0350]); rad=lambda s:f(np.clip(s,0,1)); ab=f.derivative()
    O=leer('alles'); U=leer('uhr',O); M,M2=messing(),messing('dunkel',.30,(.74,.47,.16))
    def auf(o,y=0,s=1): o.rotation_euler=(-s*math.pi/2,0,0); o.location=(0,y,0); return o             # Drehteil: seine Achse zeigt nach oben (s=1) oder unten
    # Wandlager hinter dem Hals, steht still
    z0=AUF.get('achse',.135); EM,N,L,b=stoff('lager',(.018,.016,.015),0,.3,Coat_Weight=1.,Coat_Roughness=.04)
    an(O,drehteil('rosette',[(.0500,-z0+.004),(.0530,-z0),(.0630,-z0),(.0655,-z0+.004),(.0640,-z0+.010),(.0590,-z0+.0135),(.0545,-z0+.0125),(.0520,-z0+.0085)],M,90),drehteil('feld',[(0,-z0+.0125),(.020,-z0+.0120),(.040,-z0+.0095),(.0530,-z0+.0060)],EM,90),drehteil('zapfen',[(.0240,-z0+.010),(.0245,-z0+.0150),(.0200,-z0+.0190),(.0150,-z0+.0230),(.0115,-z0+.0300),(.0115,-.010),(0,-.010)],M2,60))
    # Glas: ein Koerper durch beide Kolben, aussen
    G=bpy.data.materials.new('kolben'); N,L=knoten(G); N.clear(); o=N.new('ShaderNodeOutputMaterial'); t=N.new('ShaderNodeBsdfTransparent'); g=N.new('ShaderNodeBsdfGlossy'); g.inputs['Roughness'].default_value=.012; x=N.new('ShaderNodeMixShader'); lw=N.new('ShaderNodeLayerWeight'); lw.inputs['Blend'].default_value=.5
    p=N.new('ShaderNodeMath'); p.operation='POWER'; p.inputs[1].default_value=4.6; L.new(lw.outputs['Facing'],p.inputs[0]); mr=N.new('ShaderNodeMapRange'); mr.inputs['To Min'].default_value=.022; mr.inputs['To Max'].default_value=.85; L.new(p.outputs[0],mr.inputs['Value'])
    fa=N.new('ShaderNodeMix'); fa.data_type='RGBA'; fa.inputs[6].default_value=(.995,.998,.992,1); fa.inputs[7].default_value=(.42,.43,.38,1); L.new(p.outputs[0],fa.inputs[0]); L.new(fa.outputs[2],t.inputs[0]); L.new(mr.outputs[0],x.inputs[0]); L.new(t.outputs[0],x.inputs[1]); L.new(g.outputs[0],x.inputs[2]); L.new(x.outputs[0],o.inputs[0])
    s=np.r_[-np.linspace(1,0,70)**1.15,np.linspace(0,1,70)[1:]**1.15]; an(U,auf(drehteil('glas',[(float(rad(abs(q)))+.0024,float(q*LG)) for q in s],G,140)))
    an(U,auf(drehteil('bund',[(.0066,-.0155),(.0125,-.0155),(.0148,-.0125),(.0128,-.0085),(.0118,-.0060),(.0165,-.0030),(.0172,0),(.0165,.0030),(.0118,.0060),(.0128,.0085),(.0148,.0125),(.0125,.0155),(.0066,.0155)],M,60)))
    for s_ in (1,-1):
        y=s_*(LG-.004); an(U,auf(drehteil('sitz',[(.0362,-.006),(.0415,-.006),(.0430,-.002),(.0430,.006),(.0300,.006)],M2,60),y,s_))
        an(U,auf(drehteil('teller',[(0,0),(.1085,0),(.1125,.0015),(.1140,.0050),(.1120,.0085),(.1065,.0105),(.1050,.0135),(.1075,.0165),(.1135,.0185),(.1165,.0225),(.1135,.0270),(.1060,.0285),(.0640,.0300),(.0600,.0330),(.0300,.0345),(.0260,.0375),(.0120,.0400),(.0095,.0430),(.0130,.0475),(.0140,.0530),(.0110,.0585),(.0045,.0615),(0,.0620)],M,110),s_*LG,s_))
    S3=[(0,.0092),(.016,.0098),(.026,.0060),(.036,.0050),(.046,.0068),(.055,.0052),(.20,.0079),(.30,.0076),(.415,.0046),(.430,.0062),(.445,.0062),(.460,.0050),(.478,.0094),(.5,.0104)]; S3=S3+[(1-a,b) for a,b in S3[-2::-1]]; us=np.linspace(0,1,150); ps=np.interp(us,*zip(*S3)); ps=np.convolve(np.r_[[ps[0]]*2,ps,[ps[-1]]*2],[.1,.2,.4,.2,.1],'valid')
    for w in (-38,218,38,142):
        q=auf(drehteil('saeule',[(float(b),float((a-.5)*2*LG)) for a,b in zip(us,ps)],M,26)); q.location=(.1060*math.cos(R(w)),0,-.1060*math.sin(R(w))); an(U,q)                      # vier Saeulen, paarweise hintereinander: die Mitte bleibt frei fuer den Strahl
    # Sand: blond wie das Haar, feine helle und dunkle Koerner, wandert mit
    SA,N,L,b=stoff('sand',rau=.92); co=N.new('ShaderNodeTexCoord'); mp=N.new('ShaderNodeMapping'); L.new(co.outputs['Object'],mp.inputs[0]); n1=N.new('ShaderNodeTexNoise'); n1.inputs['Scale'].default_value=560; n1.inputs['Detail'].default_value=1.5; n2=N.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value=34; n2.inputs['Detail'].default_value=3
    for n_ in (n1,n2): L.new(mp.outputs[0],n_.inputs['Vector'])
    ra=N.new('ShaderNodeValToRGB'); ra.color_ramp.elements[0].position=.34; ra.color_ramp.elements[0].color=(.40,.25,.105,1); ra.color_ramp.elements[1].position=.66; ra.color_ramp.elements[1].color=(.98,.80,.50,1); e=ra.color_ramp.elements.new(.5); e.color=(.80,.57,.285,1)
    mi=N.new('ShaderNodeMath'); mi.operation='MULTIPLY_ADD'; mi.inputs[1].default_value=.30; L.new(n2.outputs[0],mi.inputs[0]); m2=N.new('ShaderNodeMath'); m2.operation='MULTIPLY_ADD'; m2.inputs[1].default_value=.74; m2.inputs[2].default_value=-.01; L.new(n1.outputs[0],m2.inputs[0]); L.new(m2.outputs[0],mi.inputs[2]); L.new(mi.outputs[0],ra.inputs[0]); L.new(ra.outputs[0],b.inputs['Base Color'])
    bu=N.new('ShaderNodeBump'); bu.inputs['Strength'].default_value=.55; bu.inputs['Distance'].default_value=.0016; L.new(n1.outputs[0],bu.inputs['Height']); L.new(bu.outputs['Normal'],b.inputs['Normal'])
    me={k:bpy.data.meshes.new(k) for k in ('sandA','sandB','strahl')}
    for k,m in me.items(): q=bpy.data.objects.new(k,m); C.objects.link(q); q.parent=U; m.materials.append(SA)
    nx,ny=66,92; h=(.0755*2/(nx-1),(LG+.006)/(ny-1)); X,Y,Z=np.meshgrid(np.linspace(-.0755,.0755,nx),np.linspace(-.003,LG+.003,ny),np.linspace(-.0755,.0755,nx),indexing='ij'); rho=np.sqrt(X*X+Z*Z); q=np.clip(Y/LG,0,1); innen=np.maximum((rho-rad(q)+.0006)/np.sqrt(1+(ab(q)/LG)**2),np.maximum(.0005-Y,Y-LG+.0045)); drin=innen<0
    def haufen(m,vz,anteil,up,kegel):
        """Sand in einem Kolben: alles Innere unterhalb der Ebene quer zur Schwere, mit Kegel (Haeufchen) oder Trichter"""
        if anteil<.004: m.clear_geometry(); m.update(); return None
        uy=vz*up[1]; H=X*up[0]+Y*uy+kegel*rho*max(0,abs(uy))**6; h0=np.quantile(H[drin],min(.999,anteil*VOLL)); k=.0011; a_,b_=innen,H-h0; F=np.maximum(a_,b_)+np.maximum(k-np.abs(a_-b_),0)**2/(4*k)
        V,fl,_,_=marching_cubes(F.astype(np.float32),0.,spacing=(h[0],h[1],h[0])); V-=np.float32([.0755,.003,.0755]); V[:,1]*=vz; fl=fl if vz>0 else fl[:,::-1]; m.clear_geometry(); m.vertices.add(len(V)); m.vertices.foreach_set('co',V.ravel()); m.loops.add(fl.size); m.loops.foreach_set('vertex_index',fl.ravel().astype(np.int32)); m.polygons.add(len(fl)); m.polygons.foreach_set('loop_start',np.arange(0,fl.size,3,dtype=np.int32)); m.polygons.foreach_set('use_smooth',np.ones(len(fl),bool)); m.update(calc_edges=True); m.validate()
        return h0/uy if abs(uy)>.5 else None
    def st(b):
        s=b.get('mass',1); O.location=(b['x'],-b['y'],b.get('z',z0)*1.); O.scale=(s,)*3; U.rotation_euler=(0,0,-R(b['dreh'])); w=R(b.get('last',b['dreh'])); up=(-math.sin(w),math.cos(w)); a=b['a']; mp.inputs['Location'].default_value=(0,b.get('weg',0),0)
        oben=up[1]>0; kA,kB=(-b.get('trichter',0),b.get('kegel',0)) if oben else (b.get('kegel',0),-b.get('trichter',0)); tA=haufen(me['sandA'],1,a,up,kA); tB=haufen(me['sandB'],-1,1-a,up,kB); ri=b.get('rinnt',0); m=me['strahl']; m.clear_geometry()
        if ri>.02:
            vz=-1 if oben else 1; t_=tB if oben else tA; ende=min(LG-.005,t_ if t_ is not None else LG-.005); rg=np.random.default_rng(int(b.get('zeit',0)*1000)); n=34; k=9; V=[];F=[]
            for i in range(n+1):
                u=i/n; y=.004+(ende+.002-.004)*u; rr=ri*(.0030-.0008*u+.0007*math.sin(41*u-60*b.get('zeit',0))*u+rg.uniform(-.00035,.00035)); dx=.0007*u*math.sin(23*u+31*b.get('zeit',0)); V+=[(dx+rr*math.cos(2*math.pi*j/k),vz*y,rr*math.sin(2*math.pi*j/k)) for j in range(k)]
            F=[(i*k+j,i*k+(j+1)%k,(i+1)*k+(j+1)%k,(i+1)*k+j)[::-vz] for i in range(n) for j in range(k)]
            for _ in range(int(70*ri)):                                                     # Koerner, die am Haeufchen abspringen
                q=abs(rg.normal(0,.013)); az=rg.uniform(0,6.28); hh=max(0,.011-q*.45)*rg.uniform(0,1.1); y=ende-hh+.55*q;
                if q>float(rad(min(1,y/LG)))-.004: continue
                c=np.array([q*math.cos(az),vz*y,q*math.sin(az)]); d=rg.uniform(.0005,.0010); k0=len(V); V+=[tuple(c+d*np.array(e)) for e in ((1,1,1),(1,-1,-1),(-1,1,-1),(-1,-1,1))]; F+=[(k0,k0+1,k0+2),(k0,k0+3,k0+1),(k0,k0+2,k0+3),(k0+1,k0+3,k0+2)]
            m.from_pydata(V,[],F)
        m.update()
    return st
