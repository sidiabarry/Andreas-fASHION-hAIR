"""klangbild.py <film>: loop/s<film>-moss.wav -> loop/s<film>-voll.wav. Klang wie eine nah aufgenommene Stimme (gemessener Abgleich gegen Zielwerte je Terz), ruhige Lautstaerke"""
import ort
import sys,wave,numpy as np
from scipy.signal import firwin2,fftconvolve,butter,sosfiltfilt
from scipy.ndimage import gaussian_filter1d as g1
def gf(a,s):
    if s<30: return g1(a,s)
    D=max(1,int(s/12)); m=len(a)//D*D; b=g1(np.append(a[:m].reshape(-1,D).mean(1),a[-1]),s/D); return np.interp(np.arange(len(a)),np.arange(len(b))*D+D/2,b)
v=sys.argv[1]; SR=48000; q=wave.open(f'loop/s{v}-moss.wav'); x=np.frombuffer(q.readframes(q.getnframes()),'<i2').astype(float)/32768
x=sosfiltfilt(butter(4,75,'high',fs=SR,output='sos'),x)
n=4096; F=np.fft.rfftfreq(n,1/SR); seg=lambda y:np.abs(np.fft.rfft(np.lib.stride_tricks.sliding_window_view(y,n)[::n//2]*np.hanning(n)))**2
X=seg(x); e=X.sum(1); P=X[e>np.percentile(e,70)].mean(0)
C=np.array([100,125,160,200,250,315,400,500,630,800,1000,1250,1600,2000,2500,3150,4000,5000,6300,8000,10000,12500,16000.])
T=np.array([50,57.7,56.8,60.2,60.3,59,62.1,62.1,60.5,56.8,53.7,53,52,49.7,50.1,49.3,48.1,46.5,44.8,43.2,42,39.5,36.5])
band=lambda P:np.array([10*np.log10(P[(F>=c/2**(1/6))&(F<c*2**(1/6))].sum()+1e-12) for c in C])
M=band(P); d=(T-T[4:14].mean())-(M-M[4:14].mean()); d=np.clip(gf(d,1.),-9,11); d[:3]=np.minimum(d[:3],5); d[3:5]-=2; print(v,'Abgleich',dict(zip(C.astype(int).tolist(),d.round(1).tolist())))
h=firwin2(4097,[0,60,*C,20000,24000],10**(np.array([-30,-12,*d,d[-1]-6,-40])/20),fs=SR); x=fftconvolve(x,h,'same')
# Lautstaerke: langsam mitziehen (Woerter gleich laut), dann sanft verdichten; in Pausen nicht hochziehen
r=np.sqrt(gf(x*x,SR*.16)); ref=np.percentile(r,80); gate=np.clip((20*np.log10(r/ref+1e-6)+30)/10,0,1); g=np.clip(-.65*20*np.log10(r/ref+1e-6),-6,10)*gate; x*=10**(gf(g,SR*.05)/20)
k=np.sqrt(gf(x*x,SR*.006)); th=np.percentile(k,75); c=np.minimum(0,-(1-1/2.5)*20*np.log10(k/th+1e-9)); x*=10**(gf(c,SR*.004)/20)
# Zischlaute baendigen
s=sosfiltfilt(butter(4,[5500,10500],'band',fs=SR,output='sos'),x); es=np.sqrt(gf(s*s,SR*.004)); ts=np.percentile(np.sqrt(gf(x*x,SR*.02)),88)*.75; x-=s*(1-np.minimum(1,ts/(es+1e-9))**.5)
X=seg(x); e=X.sum(1); M=band(X[e>np.percentile(e,70)].mean(0)); d=.7*((T-T[4:14].mean())-(M-M[4:14].mean())); d[:4]=np.minimum(d[:4],0); d=np.clip(g1(d,.8),-6,6); d[-2:]=np.clip(d[-2:],0,4)
x=fftconvolve(x,firwin2(4097,[0,60,*C,20000,24000],10**(np.array([-20,-8,*d,d[-1]-6,-40])/20),fs=SR),'same')
pk=np.percentile(np.abs(x),99.95); x=np.tanh(x/pk*.8)*.8
q=wave.open(f'loop/s{v}-voll.wav','wb'); q.setnchannels(1); q.setsampwidth(2); q.setframerate(SR); q.writeframes((np.clip(x,-1,1)*32767).astype('<i2').tobytes()); q.close()
X=seg(x); e=X.sum(1); P=X[e>np.percentile(e,70)].mean(0); M=band(P); print(v,'Rest',(T-T[4:14].mean()-(M-M[4:14].mean())).round(1).tolist())
