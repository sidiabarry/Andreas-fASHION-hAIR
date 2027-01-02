"""hoch.py <id>: rechnet nur die Rohbilder hoch, die das Reel benutzt und die noch fehlen (nach hoch/v<film>/hoch). Zweiter Aufruf = nichts zu tun"""
import sys,json,bisect,os,glob,subprocess
import ort
def fehlt(e):
    """{Film: [(erstes, letztes), ...]} der fehlenden Rohbilder"""
    D=json.load(open(f'{ort.PLAN}/{e}-ton.json')); S={}; O={}
    for k in range(round(D['dauer']*30)):
        t=k/30; p=[x for x in D['teile'] if x[3]<=t+1e-6][-1]; v=p[0]; T=sorted(json.load(open(f'v{v}.mp4.pts.json'))); s=p[1]+t-p[3]; i=bisect.bisect_left(T,s); S.setdefault(v,set()).add(min((j for j in(i-1,i) if 0<=j<len(T)),key=lambda j:abs(T[j]-s)))
    for v,N in S.items():
        for x in sorted(N-{int(os.path.basename(f)[1:6]) for f in glob.glob(f'hoch/v{v}/hoch/o*')}):
            r=O.setdefault(v,[])
            if r and x-r[-1][1]<=3: r[-1][1]=x
            else: r.append([x,x])
    return O
if __name__=='__main__':
    import koenig                                                                     # legt v<film>.mp4.pts.json an, falls es fehlt
    for v in (1,2,3): os.path.exists(f'v{v}.mp4') and koenig.zeiten(f'{ort.B}/v{v}.mp4')
    for v,R in fehlt(sys.argv[1]).items():
        for a,b in R: subprocess.run([sys.executable,ort.PLATZ+'/tools/hochrechnen.py',f'{ort.B}/v{v}.mp4',f'{ort.B}/hoch/v{v}'],env={**os.environ,'NETZE':ort.M+'/sr','BISS':'0','BILDER':f'{a}-{b}'},check=True); print('Film',v,'Bilder',a,b,flush=True)
    print(sys.argv[1],'fehlen noch',sum(b-a+1 for R in fehlt(sys.argv[1]).values() for a,b in R))
