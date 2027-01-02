"""Sehtafel: gewoelbtes Emailleschild mit Messingrand an zwei Lederriemen, sechs Zeilen Lackbuchstaben, die immer kleiner werden. Ein Zeigestock faehrt darunter entlang, hinter ihm werden die Buchstaben golden.
Lage je Bild: x,y,z Mitte der Tafel; roll/dreh/kipp; g=[6 Werte 0..1] wie weit jede Zeile vergoldet ist; stock=[x,y,z Spitze, Winkel nach unten, Winkel zur Kamera]"""
import math,os
ZEILEN=[('SIEHT',.078),('MAN DAS?',.050),('GANZ FEIN',.037),('BUTTERFLY',.0285),('ECHTE HAARE',.0215),('GUTE AUGEN',.0168)]; B_,H_=.492,.476; OBEN=.050; TTF=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/public/schrift/sehtafel.ttf'
def satz():
    """je Zeile: Text, Versalhoehe, Grundlinie (y nach oben, 0 = Mitte), [(Zeichen, Stiftstelle x)], linker und rechter Rand, Wortgrenzen als Anteil der Breite"""
    from PIL import ImageFont
    F=ImageFont.truetype(TTF,1000); ver=-F.getbbox('H',anchor='ls')[1]/1000; A=[]; y=H_/2-OBEN
    for t,c in ZEILEN:
        k=c/ver; sp=.15*c; w=[F.getlength(z)/1000*k+sp for z in t]; b=sum(w)-sp; x=-b/2; G=[]; y-=c
        for z,v in zip(t,w): G.append((z,x)); x+=v
        W=[]; i=0
        for wort in t.split(' '): a=G[i][1]; e=G[i+len(wort)-1][1]+w[i+len(wort)-1]-sp; W.append(((a+b/2)/b,(e+b/2)/b)); i+=len(wort)+1
        A.append(dict(text=t,hoch=c,y=y,zeichen=[q for q in G if q[0]!=' '],l=-b/2,r=b/2,worte=W)); y-=.42*c+.0125
    return A
def bau(r):
    import bpy; from mathutils import Vector
    knoten,stoff,bild,messing,netz,drehteil,platte,leer,an,C,AUF,D=(r[q] for q in ('knoten','stoff','bild','messing','netz','drehteil','platte','leer','an','C','AUF','D')); R=math.radians; M=messing(rau=.17); ARM=.52
    P=leer('aufhaengung'); K=leer('tafel',P); K.location=(0,-ARM,0)
    e=.030; n=14; ECK=[(sx*(B_/2-e),sy*(H_/2-e),R(a0+90*i/n)) for sx,sy,a0 in ((1,1,0),(-1,1,90),(-1,-1,180),(1,-1,270)) for i in range(n+1)]; m=len(ECK)
    def reihe(einzug,z): return [(x+(e-einzug)*math.cos(a),y+(e-einzug)*math.sin(a),z) for x,y,a in ECK]
    # Schild: der Rand faellt weich ab, die Schriftflaeche ist eben
    from PIL import Image,ImageDraw
    q=4000; im=Image.new('RGB',(int(B_*q),int(H_*q)),(250,247,238)); d=ImageDraw.Draw(im); d.rounded_rectangle([.0165*q,.0165*q,(B_-.0165)*q,(H_-.0165)*q],int(.016*q),outline=(44,29,20),width=int(.0021*q)); z=D+'sehtafel.png'; im.save(z)
    E,N,L,b=stoff('emaille',rau=.20,Coat_Weight=1.,Coat_Roughness=.035); t=N.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(z); L.new(t.outputs['Color'],b.inputs['Base Color']); no=N.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value=7; bu=N.new('ShaderNodeBump'); bu.inputs['Strength'].default_value=.10; bu.inputs['Distance'].default_value=.004; co=N.new('ShaderNodeTexCoord'); L.new(co.outputs['Object'],no.inputs['Vector']); L.new(no.outputs[0],bu.inputs['Height'])
    for s in ('Normal','Coat Normal'): L.new(bu.outputs['Normal'],b.inputs[s])
    PR=[(.0012,-.004),(.0008,.002),(.0030,.0062),(.0080,.0098),(.0150,.0118),(.0240,.0128),(.0275,.0130),(.0290,.0130)]; V=[v for a,z_ in PR for v in reihe(a,z_)]; k=len(PR); FL=[(j*m+i,j*m+(i+1)%m,(j+1)*m+(i+1)%m,(j+1)*m+i) for j in range(k-1) for i in range(m)]+[tuple((k-1)*m+i for i in range(m))]; o=netz('schild',V,FL,E,uv=lambda c:(.5+c.x/B_,.5+c.y/H_)); o.parent=K; o.data.polygons[len(FL)-1].use_smooth=False
    V=[(x+(e+.0050*math.cos(w))*math.cos(a),y+(e+.0050*math.cos(w))*math.sin(a),.0010+.0050*math.sin(w)) for x,y,a in ECK for w in [2*math.pi*j/14 for j in range(14)]]; o=netz('rand',V,[(i*14+j,((i+1)%m)*14+j,((i+1)%m)*14+(j+1)%14,i*14+(j+1)%14) for i in range(m) for j in range(14)],M); o.parent=K
    # Riemen wie an Andreas Schuerze: cognacfarbenes Leder, heller Steppstich, Messingniete
    LE,N,L,b=stoff('leder',(.27,.082,.024),0,.46,Coat_Weight=.12,Coat_Roughness=.35); no=N.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value=190; bu=N.new('ShaderNodeBump'); bu.inputs['Strength'].default_value=.35; bu.inputs['Distance'].default_value=.0009; co=N.new('ShaderNodeTexCoord'); L.new(co.outputs['Object'],no.inputs['Vector']); L.new(no.outputs[0],bu.inputs['Height']); L.new(bu.outputs['Normal'],b.inputs['Normal']); GA,*_=stoff('garn',(.80,.66,.44),0,.7)
    for s in (-1,1):
        x0,w,u0=s*.172,.0138,H_/2-.036; U=[(x0+w,H_/2+.5),(x0-w,H_/2+.5),(x0-w,u0+.006)]+[(x0-w*math.cos(a),u0+.006-.010*math.sin(a)) for a in [math.pi*i/10 for i in range(1,10)]]+[(x0+w,u0+.006)]; o=platte('riemen',U,.0040,LE,.0011); o.location=(0,0,.0136); o.parent=K
        S_=[];F_=[]
        for v in (-1,1):
            for i in range(34):
                y=u0+.012+i*.0074; b0=len(S_); S_+=[(x0+v*.0104+dx*.00062,y+dy*.0021,.0179+dz*.0004) for dz in (0,1) for dy in (-1,1) for dx in (-1,1)]; F_+=[tuple(b0+j for j in f) for f in ((4,5,7,6),(0,4,6,2),(1,3,7,5),(0,1,5,4),(2,6,7,3))]
        o=netz('stich',S_,F_,GA,False); o.parent=K; o=drehteil('niete',[(.0072,0),(.0070,.0016),(.0052,.0034),(.0026,.0042),(0,.0044)],M,40); o.location=(x0,u0+.0100,.0176); o.parent=K
    # Buchstaben: Lack, den eine wandernde Grenze in Gold verwandelt
    sch=bpy.data.fonts.load(TTF)
    def zeichen(z,dicke=0,fase=0):
        cu=bpy.data.curves.new('z','FONT'); cu.font=sch; cu.body=z; cu.size=1; cu.resolution_u=14
        if dicke: cu.extrude=dicke/2; cu.bevel_depth=fase; cu.bevel_resolution=2; cu.offset=-fase
        o=bpy.data.objects.new('z',cu); C.objects.link(o); bpy.context.view_layer.update(); me=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(o); return me
    h0=zeichen('H'); h0=max(v.co.y for v in h0.vertices)-min(v.co.y for v in h0.vertices); ZL=[]
    for i,s in enumerate(satz()):
        k=s['hoch']/h0; di,fa=.075*s['hoch']+.0009,.020*s['hoch']; V=[];F=[]
        for z,x in s['zeichen']:
            me=zeichen(z,di/k,fa/k); b0=len(V); V+=[(x+v.co.x*k,s['y']+v.co.y*k,.0129+di/2+fa+v.co.z*k) for v in me.vertices]; F+=[tuple(b0+j for j in p.vertices) for p in me.polygons]
        mt,N,L,b=stoff(f'lack{i}',(.020,.013,.010),0,.20,Coat_Weight=.7,Coat_Roughness=.05); co=N.new('ShaderNodeTexCoord'); xy=N.new('ShaderNodeSeparateXYZ'); L.new(co.outputs['Object'],xy.inputs[0]); mr=N.new('ShaderNodeMapRange'); mr.interpolation_type='SMOOTHSTEP'; mr.inputs['To Min'].default_value=1; mr.inputs['To Max'].default_value=0; L.new(xy.outputs['X'],mr.inputs['Value'])
        mx=N.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.inputs[6].default_value=(.020,.013,.010,1); gd=(1,1,.94,.88,.80,.72)[i]; mx.inputs[7].default_value=(.88*gd,.47*gd**1.15,.095*gd**1.3,1); ra=N.new('ShaderNodeMapRange'); ra.inputs['To Min'].default_value=.20; ra.inputs['To Max'].default_value=.30; L.new(mr.outputs[0],ra.inputs['Value']); L.new(ra.outputs[0],b.inputs['Roughness']); L.new(mr.outputs[0],mx.inputs[0]); L.new(mx.outputs[2],b.inputs['Base Color']); L.new(mr.outputs[0],b.inputs['Metallic'])
        a_=N.new('ShaderNodeMath'); a_.operation='SUBTRACT'; a_.inputs[0].default_value=1; L.new(mr.outputs[0],a_.inputs[1]); p_=N.new('ShaderNodeMath'); p_.operation='MULTIPLY'; L.new(mr.outputs[0],p_.inputs[0]); L.new(a_.outputs[0],p_.inputs[1]); g_=N.new('ShaderNodeMath'); g_.operation='MULTIPLY'; g_.inputs[1].default_value=AUF.get('glut',5.); L.new(p_.outputs[0],g_.inputs[0]); h_=N.new('ShaderNodeMath'); h_.operation='MULTIPLY_ADD'; h_.inputs[1].default_value=AUF.get('schein',.03); L.new(mr.outputs[0],h_.inputs[0]); L.new(g_.outputs[0],h_.inputs[2]); b.inputs['Emission Color'].default_value=(1,.66,.24,1); L.new(h_.outputs[0],b.inputs['Emission Strength'])      # die Grenze selbst glueht kurz
        o=netz(f'zeile{i}',V,F,mt,False); o.parent=K; ZL.append((s,mr))
    # Zeigestock: dunkles Holz, Messingspitze
    T=leer('stock'); T.rotation_mode='QUATERNION'; HO,N,L,b=stoff('nussholz',(.050,.020,.009),0,.28,Coat_Weight=.7,Coat_Roughness=.08); w_=N.new('ShaderNodeTexNoise'); w_.inputs['Scale'].default_value=60; mp=N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(6,6,.35); co=N.new('ShaderNodeTexCoord'); L.new(co.outputs['Object'],mp.inputs[0]); L.new(mp.outputs[0],w_.inputs['Vector']); mx=N.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.inputs[6].default_value=(.022,.009,.004,1); mx.inputs[7].default_value=(.115,.046,.018,1); L.new(w_.outputs[0],mx.inputs[0]); L.new(mx.outputs[2],b.inputs['Base Color'])
    an(T,drehteil('spitze',[(0,-.0062)]+[(.0062*math.sin(a),-.0062*math.cos(a)) for a in [math.pi*i/12 for i in range(1,10)]]+[(.0040,.0066),(.0042,.010),(.0050,.034),(.0062,.0345),(.0062,.0385),(.0050,.039)],M,40),drehteil('holz',[(.0046,.0385),(.0060,.30),(.0082,.80),(.0112,1.5),(0,1.5)],HO,40))
    def st(b):
        P.location=(b['x'],-b['y']+ARM,b.get('z',.045)); P.rotation_euler=(0,0,R(b.get('roll',0))); K.rotation_euler=(R(b.get('kipp',0)),R(b.get('dreh',0)),0)
        for (s,mr),g in zip(ZL,b.get('g',[0]*6)): w=.16*s['hoch']+.006; x=s['l']-.002+(s['r']-s['l']+w+.004)*g; mr.inputs['From Min'].default_value=x-w; mr.inputs['From Max'].default_value=x
        x,y,z,a,c=b['stock']; T.location=(x,-y,z); a,c=R(a),R(c); q_=Vector((0,0,1)).rotation_difference(Vector((-math.cos(c)*math.cos(a),-math.cos(c)*math.sin(a),math.sin(c)))); T.rotation_quaternion=-q_ if q_.dot(T.rotation_quaternion)<0 else q_
    return st
if __name__=='__main__':
    for s in satz(): print(f"{s['text']:12} hoch {s['hoch']*1000:.0f}  breit {(s['r']-s['l'])*1000:.0f}  Grundlinie {s['y']*1000:+.0f}  Worte",[tuple(round(x,2) for x in w) for w in s['worte']])
    print('unten frei',round((H_/2+satz()[-1]['y'])*1000))
