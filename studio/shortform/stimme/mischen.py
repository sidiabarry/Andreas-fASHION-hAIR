"""mischen.py <id>: Andreas Stimme + leise Gegenstandsgeraeusche (selbst erzeugt) -> <id>-mix.wav, -14 LUFS, Spitze -1,5 dB. Keine Musik."""
import sys,json,math,wave,subprocess,re,numpy as np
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
def boe(d=1.5,auf=.22,a=220,b=1900):
    """Windstoss: Rauschen, dessen Hoehen mit der Staerke auf- und zugehen"""
    t=zeit(d); u=t/d; h=np.where(u<auf,np.sin(np.pi/2*u/auf)**2,np.cos(np.pi/2*(u-auf)/(1-auf))**2); n=rg.normal(size=len(t)); w=1+.25*np.sin(2*np.pi*2.3*t+1)+.15*np.sin(2*np.pi*5.1*t); return (band(n,a,b*.45)*h*.8+band(n,a*2,b)*h**2*.6+band(n,5200,10500)*h**2*.8)*w
def flatter(d=.8):
    """duennes Papier im Wind: kurze weiche Schlaege, die schneller und leiser werden"""
    x=np.zeros(int(d*SR)); p=0.
    while p<d-.06: t=zeit(.045); i=int(p*SR); x[i:i+len(t)]+=band(rg.normal(size=len(t))*np.sin(np.pi*t/.045)**2*np.exp(-t/.014),900,6500)*(1-p/d)**1.3*rg.uniform(.5,1); p+=.055+.03*rg.random()
    return x
def band_(d=.55):
    """Massband zieht durch: leises Schnurren der Striche, darunter ein Wischen"""
    x=np.zeros(int((d+.08)*SR)); p=0.
    while p<d: t=zeit(.02); i=int(p*SR); x[i:i+len(t)]+=band(rg.normal(size=len(t))*np.exp(-t/.0016),2200,8000)*(.35+.65*math.sin(math.pi*p/d)); p+=.011+.02*(p/d)**2
    y=wusch(d,500,4200); x[:len(y)]+=y*.9; return x
def tupf(): t=zeit(.28); return np.sin(2*np.pi*(392*t))*np.exp(-t/.05)*.6+np.sin(2*np.pi*784*t)*np.exp(-t/.035)*.25+band(rg.normal(size=len(t))*np.exp(-t/.006),600,3500)*.5
def tipp():
    """Zeigestock auf Emaille: kurzes hohles Holz, das duenne Blech dahinter antwortet"""
    t=zeit(.22); return np.sin(2*np.pi*720*t)*np.exp(-t/.011)*.9+np.sin(2*np.pi*1580*t)*np.exp(-t/.007)*.5+band(rg.normal(size=len(t))*np.exp(-t/.0018),900,6500)*1.3+(np.sin(2*np.pi*2210*t)+.7*np.sin(2*np.pi*3480*t))*np.exp(-t/.045)*.07
def blueht(d=.62):
    """Blueten gehen auf: viele winzige, weiche Papierlaute, die dichter werden und verebben, darunter ein warmes Anschwellen"""
    x=np.zeros(int((d+.06)*SR)); p=0.
    while p<d:
        u=p/d; t=zeit(.010+.016*rg.random()); i=int(p*SR); h=math.sin(math.pi*u**.75)**1.4; x[i:i+len(t)]+=band(rg.normal(size=len(t))*np.sin(np.pi*t/t[-1])**2,1500+1800*u,5200+4200*u)*h*rg.uniform(.25,1); p+=.004+.010*rg.random()
    t=zeit(d); u=t/d; x[:len(t)]+=np.sin(2*np.pi*(150*t+55*t*t/d))*np.sin(np.pi*u**.8)**2*.30+band(rg.normal(size=len(t)),350,1500)*np.sin(np.pi*u**.8)**2*.16; return x
def holz(d=.55):
    """der Zweig waechst: feines Knistern im Holz, sehr trocken"""
    x=np.zeros(int((d+.06)*SR)); p=.02
    while p<d: t=zeit(.030); i=int(p*SR); f=rg.uniform(520,1250); x[i:i+len(t)]+=(np.sin(2*np.pi*f*t)*np.exp(-t/.004)+band(rg.normal(size=len(t))*np.exp(-t/.0014),900,5200)*.9)*rg.uniform(.2,1)*math.sin(math.pi*p/d)**.8; p+=.018+.05*rg.random()
    return x
def einzug(d=.66):
    """die Zeit laeuft zurueck: das Aufbluehen rueckwaerts und schneller, mit einem Sog, der abreisst"""
    a=blueht(d)[::-1]; t=zeit(d); u=t/d; a[:len(t)]+=band(rg.normal(size=len(t)),420,2600)*u**2.2*np.clip((1-u)/.10,0,1)*.55; return a
def rassel(d=.36,dichte=1.,auf=False):
    """Kette laeuft ueber eine Messingstange: Glied fuer Glied ein kurzer heller Klick, immer schneller (auf: rueckwaerts, sie wird eingeholt)"""
    x=np.zeros(int((d+.09)*SR)); p=0.
    while p<d: u=p/d; t=zeit(.07); i=int(p*SR); f=rg.uniform(3100,5600); x[i:i+len(t)]+=(np.sin(2*np.pi*f*t)*np.exp(-t/.011)*.5+np.sin(2*np.pi*f*1.52*t)*np.exp(-t/.006)*.3+band(rg.normal(size=len(t))*np.exp(-t/.0016),1800,9000)*.8)*rg.uniform(.45,1)*(.45+.55*u); p+=(.052-.032*u)/dichte*rg.uniform(.85,1.15)
    return x[::-1] if auf else x
def riesel(d):
    """Sand rieselt durch den Hals einer Sanduhr: feines, koerniges Rauschen, oben und unten weich"""
    t=zeit(d); x=band(rg.normal(size=len(t)),2600,8200)*.35; k=np.zeros(len(t)); i=rg.integers(0,len(t)-60,int(900*d)); k[i]=rg.uniform(.2,1,len(i))*rg.choice([-1,1],len(i)); x=x+band(np.convolve(k,np.exp(-np.arange(60)/9.),'same'),2200,9000)*1.6; return x*np.minimum(1,t/.12)*np.minimum(1,(d-t)/.18)
def riss(d=.15):
    """Kalenderblatt reisst ab: koerniges Reissen, das heller wird, danach flattert es kurz weg"""
    n=zeit(d); u=n/d; k=np.repeat(rg.uniform(.15,1,int(d*SR/70)+2),70)[:len(n)]; a=band(rg.normal(size=len(n))*k*np.sin(np.pi*u**.55)**1.2,1100,7800)*1.5; b=flatter(.42); x=np.zeros(int((d+.42)*SR)); x[:len(a)]+=a; i=int(d*.75*SR); m=min(len(b),len(x)-i); x[i:i+m]+=b[:m]*.5; return x
def riffel(d=.24,zu=False):
    """Karten laufen auseinander oder zusammen: zwoelf kleine Kartenschnalzer, erst dicht, dann weiter"""
    x=np.zeros(int((d+.1)*SR))
    for i in range(12): u=i/11; t=zeit(.03); j=int((u**1.35)*d*SR); x[j:j+len(t)]+=band(rg.normal(size=len(t))*np.exp(-t/.0035),1300,7000)*(.55+.45*(1-u))*rg.uniform(.75,1)
    y=wusch(d+.06,600,4200); x[:len(y)]+=y*.35; return x[::-1] if zu else x
ART=dict(riss=riss,riffel=riffel,riffelzu=lambda:riffel(.22,True),rieselA=lambda:riesel(2.25),rieselB=lambda:riesel(1.38),rassel=rassel,perlen=lambda:rassel(.55,.75),aufroll=lambda:rassel(.44,1.1,True),blueht=blueht,holz=holz,einzug=einzug,bluehtkurz=lambda:blueht(.34),boe=boe,zurueck=lambda:boe(1.9,.80,260,2300),flatter=flatter,band=band_,tupf=tupf,tipp=tipp,tick=tick,klack=klack,wusch=wusch,karte=karte,siegel=siegel,kette=kette,glanz=glanz)
v=lies(f'loop/{ID}-ton.wav'); E=json.load(open(f'{ort.PLAN}/{ID}.json')); g=np.zeros(len(v)); weich=np.zeros(len(v)); spr=np.sqrt(np.mean(np.sort(v**2)[-len(v)//2:]))
for e in E.get('klang',[]):
    x=ART[e['art']](); x/=np.abs(x).max(); i=(int(e['at']*SR)+np.arange(len(x)))%len(v); np.add.at(weich if e.get('weich') or e['art'] in ('boe','zurueck','flatter','band','rassel','perlen','aufroll','riss','riffel','riffelzu','rieselA','rieselB','blueht','bluehtkurz','holz','einzug') else g,i,x*spr*4*10**(e.get('db',-12)/20))
h=np.sqrt(np.convolve(v**2,np.ones(1920)/1920,'same')); h=np.clip(h/spr/.5,0,1); k=int(.06*SR); h=np.convolve(np.pad(h,k,'wrap'),np.hanning(2*k+1)/np.hanning(2*k+1).sum(),'same')[k:-k]; g+=weich*10**(-13*h/20)   # Wind und Flattern weichen aus, sobald Andrea spricht (bis 13 dB)
r=rg.normal(size=int(.35*SR))*np.exp(-zeit(.35)/.07); r=band(r,300,4500); r/=np.sqrt((r**2).sum()); G=np.fft.irfft(np.fft.rfft(g)*np.fft.rfft(r,len(g)),len(g)); g=g+G*.16                                    # kleiner Raum, laeuft im Kreis: die Schleife hat keine Naht
y=v+g; roh=f'loop/{ID}-mix0.wav'; w=wave.open(roh,'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(y*.7,-1,1)*32767).astype('<i2').tobytes()); w.close()
f='loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json'; m=json.loads(re.search(r'\{[^{}]+\}',subprocess.run(['ffmpeg','-hide_banner','-i',roh,'-af',f,'-f','null','-'],capture_output=True,text=True).stderr)[0]); gain=-14-float(m['input_i'])
subprocess.run(['ffmpeg','-v','error','-y','-i',roh,'-af',f'volume={gain}dB,alimiter=limit=0.82:attack=3:release=60:level=disabled,aformat=channel_layouts=stereo','-ar','48000',f'loop/{ID}-mix.wav'],check=True)
m=json.loads(re.search(r'\{[^{}]+\}',subprocess.run(['ffmpeg','-hide_banner','-i',f'loop/{ID}-mix.wav','-af',f,'-f','null','-'],capture_output=True,text=True).stderr)[0]); print(ID,m['input_i'],'LUFS, Spitze',m['input_tp'],'dB, Verstaerkung',round(gain,1))
