"""wortlaut.py <film> <quelle.wav> <modell> <kerne> <kuerzel>: was sagt sie wann? Faster-Whisper mit Wortzeiten -> loop/w<film>-<kuerzel>.json. Immer zwei Modelle gegeneinander lesen, Fragezeichen = unsicher"""
import ort
import sys,json,numpy as np,subprocess
from faster_whisper import WhisperModel
v,q,name,th=sys.argv[1],sys.argv[2],sys.argv[3],int(sys.argv[4])
x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',q,'-ac','1','-ar','16000','-f','f32le','-'],capture_output=True,check=True).stdout,np.float32)
x=x/np.abs(x).max()*.8
m=WhisperModel(name,device='cpu',compute_type='int8',cpu_threads=th,local_files_only=True)
P="Andrea zeigt Extensions aus Echthaar: Butterfly Weft, Genius Weft, Clip-ins, Tresse, Topper, Perücken, Toupets, Zweithaar."
s,_=m.transcribe(x,language='de',beam_size=5,initial_prompt=P,condition_on_previous_text=False,word_timestamps=True,vad_filter=False,temperature=0)
W=[[round(k.start,2),round(k.end,2),k.word.strip(),round(k.probability,2)] for a in s for k in a.words]
json.dump(W,open(f'loop/w{v}-{sys.argv[5]}.json','w'),ensure_ascii=False)
l=[];
for a in W:
    if l and (a[0]-l[-1][1]>.45 or len(l)>16): print(f"{l[0][0]:6.2f}-{l[-1][1]:6.2f} "+' '.join(k[2]+('' if k[3]>.5 else '?') for k in l)); l=[]
    l.append(a)
print(f"{l[0][0]:6.2f}-{l[-1][1]:6.2f} "+' '.join(k[2]+('' if k[3]>.5 else '?') for k in l))
