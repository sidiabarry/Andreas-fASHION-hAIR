"""faecher.py: Farbfaecher an der Wand (Edit „Egal“): zwoelf Farbkarten an einer Messingniete, dazu sieben Wortkarten mit Goldschnitt, die ihr Wort vormachen:
„Länger“ waechst, „Kürzer“ schrumpft, „Lockig“ ringelt sich, auf „Maßgefertigt“ laeuft ein Massband durch.
Lage: x,y = Niete, mass, k = [Karte, Winkel (Grad, rechts herum), neigung (Spitze zur Kamera), z, hinaus, ...], lang, kurz = Kartenlaenge, lock = 0..1, band = Massband-Vorschub"""
import math,numpy as np
BR,FE,LG,UN=.27,.215,.43,-.045; NP,NU=8,54                                            # Breite, Beginn des Farbfelds, Laenge, Unterkante
FARBEN=['silber','platin','blond','karamell','kupfer','burgund','beere','violett','blau','petrol','kastanie','schwarz']
WORTE=['w-schwarz','w-egal','w-phoenix','w-mass','w-laenger','w-kuerzer','w-lockig']; ALLE=FARBEN+WORTE; VF=(FE-UN)/(LG-UN)
def reihen(L,rt=.022):
    a=np.radians(np.linspace(0,90,8)); m=np.linspace(UN+.05,FE,7)[1:]; f=np.linspace(FE,L-rt,9)[1:]
    return np.r_[UN+.05*(1-np.cos(a)),m,f,L-rt+rt*np.sin(a[1:])],np.r_[BR/2-.05+.05*np.sin(a),np.full(len(m)+len(f),BR/2),BR/2-rt+rt*np.cos(a[1:])]
def flach(L,rt=.022): s,h=reihen(L,rt); p=np.linspace(-1,1,NP+1); return np.stack([np.outer(h,p).ravel(),np.repeat(s,NP+1),np.zeros(len(s)*(NP+1))],1)
def locken(c):
    """sechs Streifen des Farbfelds, bei c = 1 zu Korkenzieherlocken gewickelt"""
    u=np.linspace(0,1,NU); V=[]
    for j in range(6):
        ein=np.clip(u*3.4,0,1); ro=.0172*min(1.2,max(0,c))*ein*ein*(3-2*ein); ph=(1 if j%2 else -1)*c*2*math.pi*(2.75+.3*math.sin(j*2.1))*u; P=np.stack([(j-2.5)*.0438+ro*np.sin(ph),FE-.002+u*(LG-FE)*(1-.06*c+.05*c*math.sin(j*1.7)),.0006+ro*(1-np.cos(ph))+.010*c*ein],1)
        T=np.gradient(P,axis=0); T/=np.linalg.norm(T,axis=1)[:,None]; B=np.cross(T,np.stack([-np.sin(ph),np.zeros(NU),np.cos(ph)],1)); B/=np.linalg.norm(B,axis=1)[:,None]; br=.0213*(1-.5*np.clip((u-.86)/.14,0,1)**2*min(1,max(0,c)))
        V.append((P[:,None]+B[:,None]*np.linspace(-1,1,5)[None,:,None]*br[:,None,None]).reshape(-1,3))
    return np.concatenate(V)
def bau(r):
    import bpy
    netz,drehteil,messing,stoff,leer,bild,knoten,an,C,R=[r[k] for k in ('netz','drehteil','messing','stoff','leer','bild','knoten','an','C','R')]
    M,M2=messing('schnitt',.24),messing('dunkel',.30,(.74,.47,.16)); RU,*_=stoff('ruecken',(.84,.79,.69),0,.6); O=leer('niete')
    def haut(n):
        m,N,L,b=stoff('fa-'+n,rau=.46,Coat_Weight=.10,Coat_Roughness=.18,Specular_IOR_Level=.32); t=bild(N,f'fa-{n}.png'); g=bild(N,f'fa-{n}-gold.png',True); L.new(t.outputs['Color'],b.inputs['Base Color']); L.new(g.outputs['Color'],b.inputs['Metallic'])
        q=N.new('ShaderNodeMapRange'); q.inputs['To Min'].default_value=.46; q.inputs['To Max'].default_value=.27; L.new(g.outputs['Color'],q.inputs['Value']); L.new(q.outputs['Result'],b.inputs['Roughness']); bu=N.new('ShaderNodeBump'); bu.inputs['Strength'].default_value=.25; bu.inputs['Distance'].default_value=.0006; L.new(g.outputs['Color'],bu.inputs['Height']); L.new(bu.outputs['Normal'],b.inputs['Normal']); return m
    def karte(n,m,L=LG,rt=.022):
        V=flach(L,rt); nr=len(V)//(NP+1); o=netz('k-'+n,V.tolist(),[(j*(NP+1)+i,j*(NP+1)+i+1,(j+1)*(NP+1)+i+1,(j+1)*(NP+1)+i) for j in range(nr-1) for i in range(NP)],m,False,uv=lambda c:(.5+c.x/BR,(c.y-UN)/(LG-UN) if c.y<=FE+1e-6 else VF+(c.y-FE)/(L-FE)*(1-VF)))
        o.data.materials.append(RU); o.data.materials.append(M); s=o.modifiers.new('dicke','SOLIDIFY'); s.thickness=.0023; s.offset=-1; s.material_offset=1; s.material_offset_rim=2; return o
    ARM=[]; FORM={}
    for n in ALLE:
        A=leer('arm-'+n,O); N_=leer('neig-'+n,A); m=haut(n); o=karte(n,m,*((FE+.0045,.002) if n=='w-lockig' else ())); an(N_,o); T=[o]
        if n in('w-laenger','w-kuerzer'): FORM[n]=(o,o.shape_key_add(name='Basis'),o.shape_key_add(name='bis'))
        if n=='w-lockig':
            V=locken(0); q=netz('locken',V.tolist(),[(k*NU*5+j*5+i,k*NU*5+j*5+i+1,k*NU*5+(j+1)*5+i+1,k*NU*5+(j+1)*5+i) for k in range(6) for j in range(NU-1) for i in range(4)],m,True,uv=lambda c:(.5+c.x/BR*.96,VF+.02+(c.y-FE)/(LG-FE)*(1-VF)*.94)); s=q.modifiers.new('dicke','SOLIDIFY'); s.thickness=.0013; s.offset=0; an(N_,q); T.append(q); FORM[n]=(q,q.shape_key_add(name='Basis'),q.shape_key_add(name='bis'))
        if n=='w-mass':
            m2,N,L,b=stoff('band',rau=.46,Coat_Weight=.2); t=bild(N,'fa-band.png'); mp=N.new('ShaderNodeMapping'); uv=N.new('ShaderNodeTexCoord'); L.new(uv.outputs['UV'],mp.inputs[0]); L.new(mp.outputs[0],t.inputs[0]); L.new(t.outputs['Color'],b.inputs['Base Color']); band=mp
            q=netz('massband',[(x,y,.0007) for y in (.228,.417) for x in (-.122,.122)],[(0,1,3,2)],m2,False,uv=lambda c:(.5+c.x/.244,(c.y-.228)/.768)); an(N_,q); T.append(q)
        ARM.append((A,N_,T))
    ro=drehteil('rosette',[(0,-.034),(.040,-.034),(.041,-.029),(.034,-.024),(.014,-.021),(.0085,-.016),(.0085,.050)],M2,60); ko=drehteil('kopf',[(.0245,.0515),(.0265,.0530),(.0258,.0556),(.0215,.0568),(.0205,.0592),(.0150,.0640),(.0075,.0664),(0,.0670)],M,64); an(O,ro,ko)
    def lagen(b): s=b['k']; return {int(s[i]):s[i+1:i+5] for i in range(0,len(s),5)}
    def zeige(d):
        for i,(A,N_,T) in enumerate(ARM):
            for o in T: o.hide_render=i not in d
    def setze(k,b):
        for n,(o,g0,g1) in FORM.items():
            v=locken(b.get('lock',0)) if n=='w-lockig' else flach(b.get('lang' if n=='w-laenger' else 'kurz',LG)); (g0,g1)[k].data.foreach_set('co',v.astype(np.float32).ravel())
            if not k: o.data.update()
    def st(b):
        O.location=(b['x'],-b['y'],b.get('z',.036)); O.scale=(b.get('mass',1),)*3; d=lagen(b); zeige(d); band.inputs['Location'].default_value[1]=b.get('band',0)
        for i,(w,ne,z,hi) in d.items(): A,N_,T=ARM[i]; A.rotation_euler=(0,0,-R(w)); A.location=(0,0,z); N_.rotation_euler=(R(ne),0,0); N_.location=(0,hi,0)
        for n,(o,g0,g1) in FORM.items(): o.data.shape_keys.animation_data_clear(); g1.value=0
        setze(0,b); setze(1,b)
    def form(a,b):                                                                     # sichtbar ist, was zu Beginn der Belichtung da ist; Formen laufen von a nach b
        zeige(lagen(a)); setze(0,a); setze(1,b)
        for n,(o,g0,g1) in FORM.items():
            for f_,x in ((1,0.),(2,1.)): g1.value=x; g1.keyframe_insert('value',frame=f_)
    st.form=form; return st
