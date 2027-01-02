"""mischen.py <id>: Andreas Stimme + leise Gegenstandsgeraeusche (selbst erzeugt) -> <id>-mix.wav, -14 LUFS, Spitze -1,5 dB. Keine Musik."""
import sys,json,wave,subprocess,re,numpy as np
import ort
ID=sys.argv[1]; SR=48000; lies=lambda p:np.frombuffer((q:=wave.open(p)).readframes(q.getnframes()),'<i2').astype(float)/32768; rg=np.random.default_rng(3)
def band(x,a,b): F=np.fft.rfft(x,2*len(x)); f=np.fft.rfftfreq(2*len(x),1/SR); return np.fft.irfft(F/np.sqrt(1+(a/np.maximum(f,1))**6)/np.sqrt(1+(f/b)**6))[:len(x)]
def zeit(s): return np.arange(int(s*SR))/SR
def tick(h=1.): t=zeit(.07); return band(rg.normal(size=len(t))*np.exp(-t/.0022),1800*h,7500*h)*1.6+np.sin(2*np.pi*3150*h*t)*np.exp(-t/.006)*.35+np.sin(2*np.pi*980*h*t)*np.exp(-t/.011)*.3
def klack(): t=zeit(.25); x=np.zeros(len(t)); a=tick(.72)*1.3; b=tick(.5); x[:len(a)]+=a; k=int(.028*SR); x[k:k+len(b)]+=b; return x+np.sin(2*np.pi*2380*t)*np.exp(-t/.06)*.08
def wusch(d=.32,a=500,b=3800): t=zeit(d); u=t/d; return band(rg.normal(size=len(t)),a,b)*np.sin(np.pi*u**.7)**2*.5
def karte(): t=zeit(.2); x=band(rg.normal(size=len(t))*np.exp(-t/.007),900,6500)*1.5; y=wusch(.16,700,5000); x[:len(y)]+=y*.4; return x
def siegel(): t=zeit(.6); return np.sin(2*np.pi*(62*t+14*(1-np.exp(-t/.03))*.1))*np.exp(-t/.11)*1.2+band(rg.normal(size=len(t))*np.exp(-t/.016),120,1500)*1.6+(np.sin(2*np.pi*1740*t)+.6*np.sin(2*np.pi*2890*t))*np.exp(-t/.14)*.05
def kette(): 
    x=np.zeros(int(.7*SR))
    for i in range(16): a=rg.uniform(2600,6800); t=zeit(.07); p=int(min(.62,rg.exponential(.16))*SR); x[p:p+len(t)]+=np.sin(2*np.pi*a*t)*np.exp(-t/.012)*rg.uniform(.15,.5)+band(rg.normal(size=len(t))*np.exp(-t/.002),2500,9000)*.35
    return x
def glanz(): t=zeit(.9); return sum(np.sin(2*np.pi*f*t)*np.exp(-t/d)*a for f,d,a in((2093,.28,.3),(3136,.22,.2),(4186,.16,.12)))*np.clip(t/.02,0,1)
ART=dict(tick=tick,klack=klack,wusch=wusch,karte=karte,siegel=siegel,kette=kette,glanz=glanz)
v=lies(f'loop/{ID}-ton.wav'); E=json.load(open(f'{ort.PLAN}/{ID}.json')); g=np.zeros(len(v)); spr=np.sqrt(np.mean(np.sort(v**2)[-len(v)//2:]))
for e in E.get('klang',[]):
    x=ART[e['art']](); x/=np.abs(x).max(); i=(int(e['at']*SR)+np.arange(len(x)))%len(v); np.add.at(g,i,x*spr*4*10**(e.get('db',-12)/20))
r=rg.normal(size=int(.35*SR))*np.exp(-zeit(.35)/.07); r=band(r,300,4500); r/=np.sqrt((r**2).sum()); G=np.fft.irfft(np.fft.rfft(g)*np.fft.rfft(r,len(g)),len(g)); g=g+G*.16                                    # kleiner Raum, laeuft im Kreis: die Schleife hat keine Naht
y=v+g; roh=f'loop/{ID}-mix0.wav'; w=wave.open(roh,'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(y*.7,-1,1)*32767).astype('<i2').tobytes()); w.close()
f='loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json'; m=json.loads(re.search(r'\{[^{}]+\}',subprocess.run(['ffmpeg','-hide_banner','-i',roh,'-af',f,'-f','null','-'],capture_output=True,text=True).stderr)[0]); gain=-14-float(m['input_i'])
subprocess.run(['ffmpeg','-v','error','-y','-i',roh,'-af',f'volume={gain}dB,alimiter=limit=0.82:attack=3:release=60:level=disabled,aformat=channel_layouts=stereo','-ar','48000',f'loop/{ID}-mix.wav'],check=True)
m=json.loads(re.search(r'\{[^{}]+\}',subprocess.run(['ffmpeg','-hide_banner','-i',f'loop/{ID}-mix.wav','-af',f,'-f','null','-'],capture_output=True,text=True).stderr)[0]); print(ID,m['input_i'],'LUFS, Spitze',m['input_tp'],'dB, Verstaerkung',round(gain,1))
