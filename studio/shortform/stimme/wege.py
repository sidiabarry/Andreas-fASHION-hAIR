"""wege.py <id> <ding>: findet Spruenge in einer Bewegung, bevor lange gerechnet wird.
Misst fuer jedes Teil, wie weit seine Huelle von Bild zu Bild wandert (Rohbildpunkte), und meldet Bilder, in denen ein Teil ploetzlich viel weiter springt als davor und danach. Dreht es sich nur ruckartig um sich selbst, zaehlt das getrennt (bei runden Teilen sieht man es nicht).
Schnitte zaehlen nicht (dort springt ohnehin das Bild); die Naht der Schleife wird eigens genannt."""
import sys,json
import ort
E,DING=sys.argv[1:3]; sys.argv=['requisit.py',DING,f'{ort.BL}/{E}-{DING}.json',f'{ort.BL}/z-{E}-{DING}']
src=open(ort.PLATZ+'/stimme/requisit.py').read(); i=src.index('\nstelle=dict('); G={'__name__':'wege'}; exec(compile(src[:src.index('\n',i+1)],'requisit.py','exec'),G)
bpy,Vector,stelle,B=G['bpy'],G['Vector'],G['stelle'],G['AUF']['bilder']; T=json.load(open(f'{ort.PLAN}/{E}-ton.json')); CUT={next(n for n in range(9999) if n/30>=x[3]-1e-6) for x in T['teile'][1:]}; P=[]
for b in B:
    stelle(b); bpy.context.view_layer.update(); Q={}
    for o in G['C'].objects:
        if o.type not in('MESH','CURVE') or o.hide_render: continue
        q=[]
        for c in o.bound_box: p=o.matrix_world@Vector(c); k=6/max(.2,6-p.z); q.append(((.576+(p.x-.576)*k)*1000,(1.024+(-p.y-1.024)*k)*1000))
        if any(-20<u<1172 and -20<v<2068 for u,v in q): Q[o.name]=q                 # was ausserhalb des Bildes fliegt, sieht niemand
    P.append((b['n'],Q))
def weg(a,b): return {k:max(((u[0]-v[0])**2+(u[1]-v[1])**2)**.5 for u,v in zip(a[k],b[k])) for k in a if k in b}
DREH=0
W=[weg(P[j][1],P[j+1][1]) for j in range(len(P)-1)]; F=[]
for j,w in enumerate(W):
    if P[j+1][0] in CUT or P[j+1][0]-P[j][0]>1: continue
    r=lambda k:max([6]+[W[x].get(k,0) for x in (j-1,j+1) if 0<=x<len(W) and P[x+1][0] not in CUT and P[x+1][0]-P[x][0]==1]); s={k:v for k,v in w.items() if v>30 and v>2.5*r(k)}
    mi=lambda q:(sum(x for x,_ in q)/8,sum(y for _,y in q)/8); ort_=lambda x,k:0 if not(0<=x<len(W)) or k not in P[x][1] or k not in P[x+1][1] else sum((u-v)**2 for u,v in zip(mi(P[x][1][k]),mi(P[x+1][1][k])))**.5
    echt={k:ort_(j,k) for k in s if ort_(j,k)>12 and ort_(j,k)>2.5*max(4,ort_(j-1,k),ort_(j+1,k))}; DREH+=len(s)-len(echt); s=echt
    if s: k=max(s,key=s.get); F.append(f"Bild {P[j][0]}-{P[j+1][0]} ({P[j+1][0]/30:.2f} s): {len(s)} Teile, am weitesten {k} {s[k]:.0f} px (Nachbarbilder {max(ort_(j-1,k),ort_(j+1,k)):.0f})")
n=weg(P[-1][1],P[0][1]) if P[0][0]==0 and P[-1][0]==round(T['dauer']*30)-1 else {}
print(E,DING,len(P),'Lagen,',len(P[0][1]),'Teile | schnellster Schritt',round(max([0]+[max([0]+list(w.values())) for j,w in enumerate(W) if P[j+1][0] not in CUT])),'px | Naht der Schleife',f'{max(n.values()):.0f} px' if n else '-','| SPRUENGE:',len(F) or 'keine',f'(dazu {DREH}x ploetzliche Drehung auf der Stelle)' if DREH else ''); print('\n'.join('   '+f for f in F[:12]))
