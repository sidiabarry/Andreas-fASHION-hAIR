"""haarmaske.py <film> start <ordner> <name:erstes_rohbild,...>   legt fertige Masken (tools/maske.py, 30 Bilder je Sekunde) unter ihren Rohbildnummern ab: hoch/v<film>/haar/NNNNN.png
haarmaske.py <film> weiter <von> <bis>                        verfolgt das Haar ab der vorhandenen Maske <von> bis <bis> (auch rueckwaerts) mit SAM2.1 tiny, lokal
haarmaske.py <film> luecken                                   fuellt einzelne fehlende Bilder zwischen zwei Masken entlang der gemessenen Bewegung
haarmaske.py <film> straehnen <von> <bis> <x0,y0,x1,y1>       nimmt fliegende Straehnen in die Maske, die SAM verloren hat: im Feld (Rohbildpunkte) alles, was blaugrau ist und weder Haut noch Wand noch Schwarz
Gebraucht fuer Film 4 (Topper): dort wird nur das Haar entfaerbt-blau korrigiert (blond.py), Haut und Wand bleiben"""
import sys,os,json,glob
import numpy as np,cv2
import ort
V=sys.argv[1]; Z=f'hoch/v{V}/haar'; os.makedirs(Z,exist_ok=True); FILM=f'v{V}.mp4'
def rohbilder(a,b):
    """Rohbilder a..b in Reihenfolge der Aufnahme"""
    c=cv2.VideoCapture(FILM); [c.grab() for _ in range(a)]; return [c.read()[1] for _ in range(b-a+1)]
def sichern(n,m): t=f'{Z}/{n:05d}.{os.getpid()}.png'; cv2.imwrite(t,m); os.replace(t,f'{Z}/{n:05d}.png')
if sys.argv[2]=='start':
    o=json.load(open(sys.argv[3]+'/zeit.json'))['o']
    for x in sys.argv[4].split(','):
        k,t0=x.split(':'); c=cv2.VideoCapture(f'{sys.argv[3]}/{k}.mkv'); j=0
        while (f:=c.read()[1]) is not None: sichern(o[round(float(t0)*30)+j],f[...,0]); j+=1
        print(k,j,flush=True)
elif sys.argv[2]=='weiter':
    import torch; from transformers import Sam2VideoModel,Sam2VideoProcessor,Sam2VideoConfig
    a,b=int(sys.argv[3]),int(sys.argv[4]); G=int(os.environ.get('G',640)); q=G//16; torch.set_num_threads(int(os.environ.get('T',2))); nm='facebook/sam2.1-hiera-tiny'; cfg=Sam2VideoConfig.from_pretrained(nm)
    cfg.image_size=G; cfg.vision_config.image_size=G; cfg.prompt_encoder_config.image_size=G; cfg.vision_config.backbone_config.image_size=[G,G]; cfg.vision_config.backbone_feature_sizes=[[4*q,4*q],[2*q,2*q],[q,q]]; cfg.memory_attention_rope_feat_sizes=[q,q]
    m=Sam2VideoModel.from_pretrained(nm,config=cfg).eval(); p=Sam2VideoProcessor.from_pretrained(nm); p.video_processor.size={'height':G,'width':G}; p.target_size=G
    if hasattr(p,'image_processor'): p.image_processor.size={'height':G,'width':G}
    F=[cv2.cvtColor(f,cv2.COLOR_BGR2RGB) for f in rohbilder(min(a,b),max(a,b))]; F=F if b>a else F[::-1]; h,w=F[0].shape[:2]; s=p.init_video_session(video=F,inference_device='cpu',dtype=torch.float32)
    p.add_inputs_to_inference_session(inference_session=s,frame_idx=0,obj_ids=[1],input_masks=[(cv2.imread(f'{Z}/{a:05d}.png',0)>127).astype(np.float32)])
    with torch.inference_mode():
        m(inference_session=s,frame_idx=0)
        for o in m.propagate_in_video_iterator(s):
            i=o.frame_idx; n=a+i*(1 if b>a else -1)
            if n!=a and not os.path.exists(f'{Z}/{n:05d}.png'): sichern(n,(torch.sigmoid(p.post_process_masks([o.pred_masks],original_sizes=[[h,w]],binarize=False)[0][0,0]).numpy()*255).astype(np.uint8))
    print(a,b,len(F),'fertig',flush=True)
elif sys.argv[2]=='straehnen':
    a,b=int(sys.argv[3]),int(sys.argv[4]); x0,y0,x1,y1=map(float,sys.argv[5].split(',')); g=lambda x,u,v:(lambda t:t*t*(3-2*t))(np.clip((x-u)/(v-u),0,1)); y,x=np.mgrid[:1024,:576].astype(np.float32); feld=g(x,x0-5,x0+5)*(1-g(x,x1-5,x1+5))*g(y,y0-11,y0+11)*(1-g(y,y1-8,y1+8))
    for n,f in zip(range(a,b+1),rohbilder(a,b)):
        L,A,B_=cv2.split(cv2.cvtColor(f.astype(np.float32)/255,cv2.COLOR_BGR2LAB)); s=(1-g(cv2.GaussianBlur(B_,(0,0),1.2),3,10))*g(L,24,40)*(1-g(cv2.GaussianBlur(A,(0,0),2),2.5,5))*feld; sichern(n,np.maximum(cv2.imread(f'{Z}/{n:05d}.png',0),s*255).astype(np.uint8))
    print(a,b,'Straehnen ergaenzt')
else:
    H=sorted(int(os.path.basename(f)[:5]) for f in glob.glob(Z+'/?????.png')); L=[(a,b) for a,b in zip(H,H[1:]) if 1<b-a<=3]; n0=0; d=cv2.DISOpticalFlow_create(1); y,x=np.mgrid[:1024,:576].astype(np.float32)
    for a,b in L:
        F=[cv2.cvtColor(f,cv2.COLOR_BGR2GRAY) for f in rohbilder(a,b)]
        for n in range(a+1,b):
            g=0
            for r,ge in ((a,b-n),(b,n-a)): u=d.calc(F[n-a],F[r-a],None); g=g+cv2.remap(cv2.imread(f'{Z}/{r:05d}.png',0).astype(np.float32),x+u[...,0],y+u[...,1],cv2.INTER_LINEAR)*ge/(b-a)
            sichern(n,g.clip(0,255).astype(np.uint8)); n0+=1
    print('Luecken gefuellt',n0)
