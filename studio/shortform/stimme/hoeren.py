"""hoeren.py t|g <datei ...>: Gegenhoeren per Spracherkennung (t = turbo, g = gross), ? = unsicheres Wort. Ersetzt kein Ohr"""
import sys,subprocess,numpy as np
from faster_whisper import WhisperModel
g=sys.argv[1]; m=WhisperModel({'t':'mobiuslabsgmbh/faster-whisper-large-v3-turbo','g':'Systran/faster-whisper-large-v3'}[g],device='cpu',compute_type='int8',cpu_threads=4,local_files_only=True)
for f in sys.argv[2:]:
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout,np.float32)
    s,_=m.transcribe(x,language='de',beam_size=5,condition_on_previous_text=False,word_timestamps=True,temperature=[0,.2,.4,.6]); W=[w for a in s for w in a.words]
    print(g,f.split('/')[-1],'%.2f'%np.mean([w.probability for w in W]),'|',' '.join(w.word.strip()+('' if w.probability>.45 else '?') for w in W),flush=True)
