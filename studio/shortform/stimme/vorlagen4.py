# Oberflaechen der Topper-Serie (Edits 10 bis 13): Seiten des Wendeschilds. Alles selbst gezeichnet; Phoenix = Logo des Shops
import sys,numpy as np,cv2
from PIL import Image,ImageDraw
from vorlagen import G,K,phx,text,misch,SCHW,ELF,GO
import ort,os; os.chdir(ort.BL)
def rahmen(f,ab,rad,w):
    H,W=f; im=Image.new('L',(W,H),0); ImageDraw.Draw(im).rounded_rectangle([ab,ab,W-ab,H-ab],rad,outline=255,width=w); return np.asarray(im,np.float32)/255
def speicher(n,b,go=None):
    cv2.imwrite(f'{n}.png',b[...,::-1].clip(0,255).astype(np.uint8)); cv2.imwrite(f'{n}-gold.png',((np.zeros(b.shape[:2]) if go is None else go)*255).astype(np.uint8))
def wendeschild():
    """fuenf Seiten, 2000 x 1200: Tschuess!, Hallo!, Neu!, Zifferblatt, Phoenix"""
    H,W=1200,2000; f=(H,W); rg=np.random.default_rng(7); grund=np.ones((H,W,3),np.float32)*(248,241,226)+cv2.GaussianBlur(rg.normal(0,1,(H,W)).astype(np.float32),(0,0),60)[...,None]*60
    li=np.maximum(rahmen(f,62,92,15),rahmen(f,92,70,4))
    for n,s,g in (('tschuess','Tschüss!',548),('hallo','Hallo!',700),('neu','Neu!',830)):
        b=misch(grund,li,SCHW); F=K(g); l,o,r,u=F.getbbox(s,anchor='ls'); b=misch(b,text(f,s,F,W/2-(l+r)/2,H/2-(o+u)/2,'ls'),SCHW); speicher('wende-'+n,b)
    # Zifferblatt im Querformat: Minutenschiene und roemische Zahlen laufen am Rahmen entlang
    im=Image.new('L',(W,H),0); d=ImageDraw.Draw(im); hw,hh=W/2-100,H/2-100
    def rand(a,ein):
        x,y=np.sin(a),-np.cos(a); k=min((hw-ein)/max(abs(x),1e-6),(hh-ein)/max(abs(y),1e-6)); return W/2+k*x,H/2+k*y
    for i in range(60): a=np.radians(i*6); d.line([rand(a,0),rand(a,62 if i%5==0 else 40)],255,20 if i%5==0 else 7)
    d.rounded_rectangle([100,100,W-100,H-100],40,outline=255,width=7); d.rounded_rectangle([140,140,W-140,H-140],26,outline=255,width=5); m=np.asarray(im,np.float32)/255
    for s,x,y in (('X',-610,-1),('XI',-246,-1),('XII',0,-1),('I',222,-1),('II',610,-1),('III',722,0),('IIII',618,1),('V',232,1),('VI',0,1),('VII',-252,1),('VIII',-632,1),('IX',-722,0)): m=np.maximum(m,text(f,s,G(164),W/2+x,H/2+y*340))
    b=misch(grund,np.maximum(m,rahmen(f,62,92,8)),SCHW); ph=phx(f,W/2,H/2+158,160); b=misch(b,ph,GO); speicher('wende-uhr',b,ph)
    # Phoenix wie auf ihrer Schuerze: Gold auf Schwarz
    b=np.ones((H,W,3),np.float32)*(20,18,17); go=np.maximum(np.maximum(rahmen(f,62,92,12),rahmen(f,92,70,4)),phx(f,W/2,H/2,760)); speicher('wende-phoenix',misch(b,go,(214,160,72)),go)
def kalender():
    """Friseurkalender: Tafel aus schwarzem Email, sieben Tage mit Stempel, Heute ohne und mit goldenem Haken"""
    H,W=2000,1620; f=(H,W); b=np.ones((H,W,3),np.float32)*(20,18,17); F=K(290); l,o,r,u=F.getbbox('Friseur',anchor='ls'); go=np.maximum(np.maximum(rahmen(f,40,62,8),rahmen(f,58,48,3)),text(f,'Friseur',F,W/2-(l+r)/2,304,'ls')); speicher('kal-tafel',misch(b,go,(214,160,72)),go)
    H,W=1050,1000; f=(H,W); rg=np.random.default_rng(5); weich=lambda s:cv2.GaussianBlur(rg.normal(0,1,f).astype(np.float32),(0,0),s)
    def blatt(): return np.ones((H,W,3),np.float32)*(246,239,224)+weich(50)[...,None]*50+weich(1.2)[...,None]*4
    def stempel(s,wi,gr,cx,cy,hb,hh):
        m=Image.new('L',(W,H),0); d=ImageDraw.Draw(m); F=G(gr); l,o,r,u=F.getbbox(s,anchor='ls'); d.text((cx-(l+r)/2,cy-(o+u)/2),s,255,F,anchor='ls',stroke_width=8,stroke_fill=255); d.rounded_rectangle([cx-hb,cy-hh,cx+hb,cy+hh],42,outline=255,width=20)
        m=np.asarray(m.rotate(wi,Image.BICUBIC,center=(cx,cy)),np.float32)/255; n=weich(2.2)*8+weich(22)*26; return m*np.clip(.90-.16*n,.35,.97)
    for s,n,k,hb in (('Mo','mo','voll',300),('Di','di','voll',300),('Mi','mi','voll',300),('Do','do','voll',300),('Fr','fr','voll',300),('Sa','sa','voll',300),('So','so','zu',214)):
        b=blatt(); F=G(640); l,o,r,u=F.getbbox(s,anchor='ls'); b=misch(b,text(f,s,F,W/2-(l+r)/2,560,'ls'),SCHW); b=misch(b,stempel(k,13 if n in('mo','mi','fr','so') else 9,332,545,775,hb,176),(146,24,32)); speicher('kal-'+n,b)
    b=blatt(); F=K(415); l,o,r,u=F.getbbox('Heute',anchor='ls'); b=misch(b,text(f,'Heute',F,W/2-(l+r)/2,470,'ls'),SCHW); speicher('kal-heute',b)
    Q=np.array([(250,735),(300,742),(362,800),(418,892),(452,850),(530,735),(640,625),(770,560)],float); from scipy.interpolate import CubicSpline
    l=np.r_[0,np.cumsum(np.hypot(*np.diff(Q,axis=0).T))]; S_=CubicSpline(l,Q); im=Image.new('L',(W*2,H*2),0); d=ImageDraw.Draw(im)
    for s in np.linspace(0,l[-1],900): x,y=S_(s)*2; u=s/l[-1]; w=2*(15+15*np.sin(np.pi*min(1,u*1.02))**.8*(1 if u<.30 else 1.15-.75*(u-.3))); d.ellipse([x-w,y-w,x+w,y+w],fill=255)
    m=np.asarray(im.resize((W,H),Image.LANCZOS),np.float32)/255; speicher('kal-heute-ok',misch(b,m,(222,166,70)),m)
def faecher():
    """Farbkarten 720 x 1266: Farbfeld oben, Elfenbeinfeld mit Wort unten; Wortkarten, Massband"""
    H,W=1266,720; f=(H,W); rg=np.random.default_rng(11); weich=lambda s,g=f:cv2.GaussianBlur(rg.normal(0,1,g).astype(np.float32),(0,0),s)
    FA=dict(silber=(180,179,176),platin=(233,220,192),blond=(205,165,104),karamell=(171,113,58),kupfer=(184,86,38),burgund=(122,24,36),beere=(146,40,98),violett=(88,55,138),blau=(26,64,152),petrol=(12,102,114),kastanie=(84,48,31),schwarz=(24,21,20))
    feld=Image.new('L',(W,H),0); ImageDraw.Draw(feld).rounded_rectangle([32,32,W-32,541],34,outline=None,fill=255); feld=np.asarray(feld,np.float32)/255; voll=np.zeros(f,np.float32); voll[:566]=1; strich=np.zeros(f,np.float32); strich[562:567,32:W-32]=1
    def strahn(c,m=feld):                                                                 # Lack mit feinem Laengsstrich, oben dunkler wie ein Ansatz
        s=cv2.resize(cv2.GaussianBlur(rg.normal(0,1,(9,W)).astype(np.float32),(0,0),sigmaX=1.6,sigmaY=.8),(W,H),interpolation=cv2.INTER_CUBIC)*.16+cv2.resize(cv2.GaussianBlur(rg.normal(0,1,(5,W)).astype(np.float32),(0,0),sigmaX=9,sigmaY=.8),(W,H),interpolation=cv2.INTER_CUBIC)*.55
        y=np.linspace(0,1,H)[:,None]/.43; return misch(grund(),m,np.array(c,np.float32)*(1+s*.30-.20*np.clip(1-y*1.3,0,1)+.06)[...,None])
    def grund(): return np.ones((H,W,3),np.float32)*(247,240,225)+weich(40)[...,None]*40
    def wort(b,s,gr=None,y=800,breit=560,go=None):
        gr=gr or 330
        while K(gr).getlength(s)>breit: gr-=4
        F=K(gr); l,o,r,u=F.getbbox(s,anchor='ls'); xo=F.getbbox('x',anchor='ls')[1]; return misch(b,text(f,s,F,W/2-(l+r)/2,y-xo/2,'ls'),SCHW)
    for n,c_ in FA.items(): speicher('fa-'+n,misch(strahn(c_),strich,GO),strich)
    for n,s,c_ in (('schwarz','Schwarz',FA['schwarz']),('laenger','Länger',FA['kastanie']),('kuerzer','Kürzer',FA['burgund'])): speicher('fa-w-'+n,misch(wort(strahn(c_),s),strich,GO),strich)
    speicher('fa-w-lockig',wort(strahn(FA['kupfer'],voll),'Lockig'))
    ph=phx(f,W/2,286,400); go=np.maximum(feld*(1-ph),strich); b=misch(wort(grund(),'Egal.',400),go,(244,196,112)); speicher('fa-w-egal',misch(b,ph,SCHW),go*.72)
    go=np.maximum(np.maximum(ph,strich),0); b=misch(misch(grund(),feld,(20,18,17)),go,(222,168,78)); speicher('fa-w-phoenix',wort(wort(b,"Andrea's",150,735),'Fashion Hair',150,880),go)
    speicher('fa-w-mass',wort(wort(misch(misch(grund(),feld,(236,196,104)),strich,GO),'Maß-',220,712),'gefertigt',220,890,600),strich)
    h=2048; im=Image.new('L',(W,h),0); d=ImageDraw.Draw(im); z=np.ones((h,W,3),np.float32)*(238,198,106)+cv2.GaussianBlur(rg.normal(0,1,(h,W)).astype(np.float32),(0,0),1.5)[...,None]*5
    for i in range(64):
        y=i*32; l=150 if i%4==0 else 92 if i%2==0 else 52
        for x in (0,W-l): d.rectangle([x,y-3,x+l,y+3],fill=255)
        if i%4==0: d.text((W/2,y),str(16-i//4),255,G(118),anchor='mm')
        if i==0: d.rectangle([0,h-3,150,h],fill=255); d.rectangle([W-150,h-3,W,h],fill=255); d.text((W/2,h),str(16),255,G(118),anchor='mm')
    speicher('fa-band',misch(z,np.asarray(im,np.float32)/255,SCHW))
if __name__=='__main__':
    for n in sys.argv[1:] or ['wendeschild','kalender','faecher']: globals()[n]()
