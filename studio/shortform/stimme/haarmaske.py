"""haarmaske.py <film> start <ordner> <name:erstes_rohbild,...>   legt fertige Masken (tools/maske.py, 30 Bilder je Sekunde) unter ihren Rohbildnummern ab: hoch/v<film>/haar/NNNNN.png
haarmaske.py <film> weiter <von> <bis>                        verfolgt das Haar ab der vorhandenen Maske <von> bis <bis> (auch rueckwaerts) mit SAM2.1 tiny, lokal
haarmaske.py <film> teil                                      verfolgt Teile, die SAM fuer etwas anderes hielt (Innenseite des Toppers), ab den Klicks aus reels/haar-film-<film>.txt; liegt danach in haar/teil, 'straehnen' nimmt es mit auf
haarmaske.py <film> luecken                                   fuellt einzelne fehlende Bilder zwischen zwei Masken entlang der gemessenen Bewegung
haarmaske.py <film> straehnen                                 nimmt Straehnen in die Maske, die SAM verloren hat: Stellen und Regeln in reels/haar-film-<film>.txt; beliebig oft wiederholbar, der alte Stand liegt in haar/vor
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
elif sys.argv[2] in ('weiter','teil'):
    import torch; from transformers import Sam2VideoModel,Sam2VideoProcessor,Sam2VideoConfig
    TEIL=sys.argv[2]=='teil'; LAUF=[z.split()[1:] for z in open(f'{ort.PLAN}/haar-film-{V}.txt') if z.startswith('teil ')] if TEIL else [sys.argv[3:5]]
    G=int(os.environ.get('G',640)); q=G//16; torch.set_num_threads(int(os.environ.get('T',2))); nm='facebook/sam2.1-hiera-tiny'; cfg=Sam2VideoConfig.from_pretrained(nm)
    cfg.image_size=G; cfg.vision_config.image_size=G; cfg.prompt_encoder_config.image_size=G; cfg.vision_config.backbone_config.image_size=[G,G]; cfg.vision_config.backbone_feature_sizes=[[4*q,4*q],[2*q,2*q],[q,q]]; cfg.memory_attention_rope_feat_sizes=[q,q]
    m=Sam2VideoModel.from_pretrained(nm,config=cfg).eval(); p=Sam2VideoProcessor.from_pretrained(nm); p.video_processor.size={'height':G,'width':G}; p.target_size=G
    if hasattr(p,'image_processor'): p.image_processor.size={'height':G,'width':G}
    for a,b,*KLICKS in LAUF:
        a,b=int(a),int(b); r=1 if b>a else -1; F=[cv2.cvtColor(f,cv2.COLOR_BGR2RGB) for f in rohbilder(min(a,b),max(a,b))][::r]; h,w=F[0].shape[:2]; s=p.init_video_session(video=F,inference_device='cpu',dtype=torch.float32)
        if TEIL:
            os.makedirs(Z+'/teil',exist_ok=True); K={(int(n)-a)*r:[list(map(int,x.split(','))) for x in X.split(';')] for n,X in (k.split(':') for k in KLICKS)}
            for k,X in K.items(): p.add_inputs_to_inference_session(inference_session=s,frame_idx=k,obj_ids=[1],input_points=[[[x[:2] for x in X]]],input_labels=[[[x[2] for x in X]]])
        else: K=[0]; p.add_inputs_to_inference_session(inference_session=s,frame_idx=0,obj_ids=[1],input_masks=[(cv2.imread(f'{Z}/{a:05d}.png',0)>127).astype(np.float32)])
        with torch.inference_mode():
            for k in K: m(inference_session=s,frame_idx=k)
            for o in m.propagate_in_video_iterator(s,start_frame_idx=0):
                n=a+o.frame_idx*r; M=(torch.sigmoid(p.post_process_masks([o.pred_masks],original_sizes=[[h,w]],binarize=False)[0][0,0]).numpy()*255).astype(np.uint8)
                if TEIL: cv2.imwrite(f'{Z}/teil/{n:05d}.png',M)
                elif n!=a and not os.path.exists(f'{Z}/{n:05d}.png'): sichern(n,M)
        print(a,b,len(F),'fertig',flush=True)
elif sys.argv[2]=='straehnen':
    J=[(int(z[0]),int(z[1]),*map(float,z[2].split(',')),float(z[3]) if len(z)>3 else 0) for z in (z.split() for z in open(f'{ort.PLAN}/haar-film-{V}.txt') if z[0].isdigit())]; os.makedirs(Z+'/vor',exist_ok=True); g=lambda x,u,v:(lambda t:t*t*(3-2*t))(np.clip((x-u)/(v-u),0,1)); w=lambda x,s:cv2.GaussianBlur(x,(0,0),s); y,x=np.mgrid[:1024,:576].astype(np.float32); c=cv2.VideoCapture(FILM); k=np.ones((1,15),np.uint8); z=0
    TEIL={int(os.path.basename(f)[:5]):f for f in glob.glob(Z+'/teil/?????.png')}
    for n in range(max([j[1] for j in J]+list(TEIL))+1):
        Jn=[j for j in J if j[0]<=n<=j[1]]
        if not (Jn or n in TEIL) or not os.path.exists(f'{Z}/{n:05d}.png'): c.grab(); continue
        if not os.path.exists(f'{Z}/vor/{n:05d}.png'): cv2.imwrite(f'{Z}/vor/{n:05d}.png',cv2.imread(f'{Z}/{n:05d}.png',0))      # Zustand vorher bleibt liegen: jeder neue Lauf faengt dort an
        m=cv2.imread(f'{Z}/vor/{n:05d}.png',0); L,A,B_=cv2.split(cv2.cvtColor(c.read()[1].astype(np.float32)/255,cv2.COLOR_BGR2LAB)); o=np.maximum(m,cv2.imread(TEIL[n],0) if n in TEIL else 0).astype(np.float32); d=cv2.distanceTransform((m<=128).astype(np.uint8),cv2.DIST_L2,5); l=w(L,.8); tief=cv2.erode(l,k); hoch=l-cv2.dilate(tief,k)
        for _,_,x0,y0,x1,y1,D in Jn:
            feld=g(x,x0-5,x0+5)*(1-g(x,x1-5,x1+5))*g(y,y0-11,y0+11)*(1-g(y,y1-8,y1+8)); s=(1-g(w(B_,1.2),*((3,10) if D else (6,15))))*(1-g(w(A,2),*((2.5,5) if D else (4,7))))*feld*(g(hoch,3,8)*(1-g(tief,26,36))*(1-g(L,66,78))*(1-g(d,D,D+5)) if D else g(L,24,40)); o=np.maximum(o,s*255)
        sichern(n,o.astype(np.uint8)); z+=1
    print(z,'Bilder ergaenzt')
else:
    H=sorted(int(os.path.basename(f)[:5]) for f in glob.glob(Z+'/?????.png')); L=[(a,b) for a,b in zip(H,H[1:]) if 1<b-a<=3]; n0=0; d=cv2.DISOpticalFlow_create(1); y,x=np.mgrid[:1024,:576].astype(np.float32)
    for a,b in L:
        F=[cv2.cvtColor(f,cv2.COLOR_BGR2GRAY) for f in rohbilder(a,b)]
        for n in range(a+1,b):
            g=0
            for r,ge in ((a,b-n),(b,n-a)): u=d.calc(F[n-a],F[r-a],None); g=g+cv2.remap(cv2.imread(f'{Z}/{r:05d}.png',0).astype(np.float32),x+u[...,0],y+u[...,1],cv2.INTER_LINEAR)*ge/(b-a)
            sichern(n,g.clip(0,255).astype(np.uint8)); n0+=1
    print('Luecken gefuellt',n0)
