"""hoch.py <id>: rechnet nur die Rohbilder hoch, die das Reel benutzt und die noch fehlen (nach hoch/v<film>/hoch). Zweiter Aufruf = nichts zu tun"""
import sys,json,os,glob,subprocess
import ort
def fehlt(e):
    """{Film: [(erstes, letztes), ...]} der fehlenden Rohbilder"""
    D=json.load(open(f'{ort.PLAN}/{e}-ton.json')); S={}; O={}; T={v:sorted(json.load(open(f'v{v}.mp4.pts.json'))) for v in {p[0] for p in D['teile']}}; E=[p[3] for p in D['teile'][1:]]+[D['dauer']]
    for k in range(round(D['dauer']*30)): j=[x for x,p in enumerate(D['teile']) if p[3]<=k/30+1e-6][-1]; p=D['teile'][j]; S.setdefault(p[0],set()).add(ort.rohbild(T[p[0]],p[1],p[3],E[j],k))
    for v,N in S.items():
        for x in sorted(N-{int(os.path.basename(f)[1:6]) for f in glob.glob(f'hoch/v{v}/hoch/o*')}):
            r=O.setdefault(v,[])
            if r and x-r[-1][1]<=3: r[-1][1]=x
            else: r.append([x,x])
    return O
if __name__=='__main__':
    import koenig                                                                     # legt v<film>.mp4.pts.json an, falls es fehlt
    for v in (1,2,3,4): os.path.exists(f'v{v}.mp4') and koenig.zeiten(f'{ort.B}/v{v}.mp4')
    for v,R in fehlt(sys.argv[1]).items():
        for a,b in R: subprocess.run([sys.executable,ort.PLATZ+'/tools/hochrechnen.py',f'{ort.B}/v{v}.mp4',f'{ort.B}/hoch/v{v}'],env={**os.environ,'NETZE':ort.M+'/sr','BISS':'0','BILDER':f'{a}-{b}'},check=True); print('Film',v,'Bilder',a,b,flush=True)
    print(sys.argv[1],'fehlen noch',sum(b-a+1 for R in fehlt(sys.argv[1]).values() for a,b in R))
