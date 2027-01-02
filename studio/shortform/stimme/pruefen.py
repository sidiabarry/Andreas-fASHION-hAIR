"""pruefen.py <fertig.mp4> [id]: Messungen an der fertigen Datei. Format, Lautheit, stehende Bilder, Ausreisser (ein Bild passt zu keinem Nachbarn), Naht der Schleife. Ersetzt das Ansehen nicht"""
import sys,os,json,subprocess,re,numpy as np
f=os.path.abspath(sys.argv[1]); import ort
i=json.loads(subprocess.run(['ffprobe','-v','error','-show_entries','stream=codec_name,width,height,r_frame_rate,nb_frames,duration','-of','json',f],capture_output=True,text=True).stdout)['streams']; v,a=i[0],i[1]
print('Bild',v['codec_name'],v['width'],'x',v['height'],v['r_frame_rate'],v['nb_frames'],'Bilder',v['duration'],'s | Ton',a['codec_name'],a['duration'],'s |',round(os.path.getsize(f)/1e6,1),'MB')
r=subprocess.run(['ffmpeg','-hide_banner','-nostats','-i',f,'-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr.split('Summary:')[-1]; print('Lautheit',*[re.search(k+r':\s+(-?[\d.]+)',r)[1] for k in('I','Peak')],'(LUFS, dBTP)')
b,h=180,320; X=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-vf',f'scale={b}:{h}:flags=area,format=gray','-f','rawvideo','-'],capture_output=True).stdout,np.uint8).reshape(-1,h,b).astype(np.float32)
S=sorted({round(p[3]*30+.499) for p in json.load(open(f'{ort.PLAN}/{sys.argv[2]}-ton.json'))['teile']}) if len(sys.argv)>2 else []
d=np.abs(np.diff(X,axis=0)).mean((1,2)); nah=lambda n:any(abs(n-s)<=1 for s in S)
print('stehend (fast kein Unterschied zum Bild davor):',' '.join(f'{(n+1)/30:.2f}' for n in np.where(d<.25)[0]) or 'keins')
K=np.abs(np.diff(X.reshape(len(X),h//20,20,b//20,20).mean((2,4)),axis=0)); D2=np.abs(X[2:].reshape(-1,h//20,20,b//20,20).mean((2,4))-X[:-2].reshape(-1,h//20,20,b//20,20).mean((2,4))); o=np.minimum(K[:-1],K[1:])-D2; m=o.max((1,2))      # Kachel springt hin und zurueck = Blitzer
T=sorted(((float(m[n]),n) for n in range(len(m)) if not nah(n+1)),reverse=True)[:6]; print('sechs staerkste Spruenge hin und zurueck (meist schwingendes Haar, trotzdem ansehen):',', '.join(f'{(n+1)/30:.2f} s (Hoehe {np.unravel_index(o[n].argmax(),o[n].shape)[0]*120} von 1920, {w:.0f})' for w,n in T))
R=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-vf',f'scale={b}:{h}:flags=area,format=rgb24','-f','rawvideo','-'],capture_output=True).stdout,np.uint8).reshape(-1,h,b,3).astype(np.int16)
P=np.where(((R[...,0]>R[...,1]+60)&(R[...,2]>R[...,1]+60)).sum((1,2))>12)[0]; print('pink (in Blender fehlte ein Oberflaechenbild):',f'FEHLER, {len(P)} Bilder, {P[0]/30:.2f} bis {P[-1]/30:.2f} s' if len(P) else 'keins')
print('Naht letztes zu erstem Bild %.1f, Schnitte im Reel %s, Bewegung sonst Median %.1f'%(np.abs(X[-1]-X[0]).mean(),[round(float(d[s-1]),1) for s in S if 0<s<len(X)],np.median(d)))
