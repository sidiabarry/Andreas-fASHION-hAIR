"""entrauschen.py <film>: Ton des Rohfilms -> MossFormer2 (48 kHz, rechnet nur hier) -> loop/s<film>-moss.wav, dazu loop/s<film>-roh.wav.
Modell: huggingface.co/alibabasglab/MossFormer2_SE_48K (last_best_checkpoint.pt) nach MODELLE/moss, Netzcode aus dem Paket clearvoice 0.1.2 nach MODELLE/moss/cv"""
import ort
import sys,subprocess,numpy as np,torch,torchaudio,argparse,wave
sys.path.insert(0,ort.M+'/moss/cv')
import importlib.util,types
pk=types.ModuleType('m2'); pk.__path__=[ort.M+'/moss/cv/clearvoice/models/mossformer2_se']; sys.modules['m2']=pk
import importlib; W=importlib.import_module('m2.mossformer2_se_wrapper')
v=sys.argv[1]; torch.set_num_threads(2); SR=48000
A=argparse.Namespace(sampling_rate=SR,win_type='hamming',win_len=1920,win_inc=384,fft_len=1920,num_mels=60)
m=W.MossFormer2_SE_48K(A); d=torch.load(ort.M+'/moss/last_best_checkpoint.pt',map_location='cpu',weights_only=True); d=d.get('model',d)
own=m.state_dict(); new={k:d.get(k,d.get('module.'+k,d.get(k.replace('model.','',1)))) for k in own}; print('fehlend',sum(x is None for x in new.values()),'von',len(own)); m.load_state_dict(new); m.eval()
x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'v{v}.mp4','-ac','1','-ar','48000','-f','f32le','-'],capture_output=True).stdout,np.float32).copy(); x*=.5/np.abs(x).max()
w=torch.hamming_window(1920,periodic=False); win=SR*8; st=SR*6; g=(win-st)//2; n=len(x); y=np.zeros(n+2*win); pad=np.concatenate([np.zeros(g,np.float32),x,np.zeros(2*win,np.float32)])
with torch.inference_mode():
    for i in range(0,n+g,st):
        a=torch.from_numpy(pad[i:i+win]*32768.).float(); 
        if len(a)<win: break
        f=torchaudio.compliance.kaldi.fbank(a[None],dither=1.,frame_length=40.,frame_shift=8.,num_mel_bins=60,sample_frequency=SR,window_type='hamming'); t=f.T; d1=torchaudio.functional.compute_deltas(t); d2=torchaudio.functional.compute_deltas(d1)
        M=m.model(torch.cat([f,d1.T,d2.T],1)[None])[-1].permute(2,1,0); S=torch.stft(a[None],1920,384,1920,w,center=False,return_complex=True)[0]; k=min(S.shape[1],M.shape[1])
        Y=S[:,:k]*M[:,:k,0]; fr=torch.fft.irfft(Y.T,1920)*w; o=torch.zeros(win); nz=torch.zeros(win)
        for j in range(k): o[j*384:j*384+1920]+=fr[j]; nz[j*384:j*384+1920]+=w*w
        o=(o/nz.clamp(min=.1)).numpy()/32768; y[i:i+st]=o[g:g+st]
y=y[:n]
for name,z in (('moss',y),('roh',x)):
    q=wave.open(f'loop/s{v}-{name}.wav','wb'); q.setnchannels(1); q.setsampwidth(2); q.setframerate(SR); q.writeframes((np.clip(z,-1,1)*32767).astype('<i2').tobytes()); q.close()
print(v,'ok',n/SR, 'Korrelation', np.corrcoef(x[:n],y)[0,1])
