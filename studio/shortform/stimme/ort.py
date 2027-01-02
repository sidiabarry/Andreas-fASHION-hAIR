"""Orte fuer alles in diesem Ordner. Hier liegen nur Code und Plaene, alles Schwere liegt ausserhalb des Repos:
ARBEIT  = Ordner mit den Rohfilmen v1.mp4, v2.mp4, v3.mp4 und allem Errechneten (Vorgabe: out/stimme)
MODELLE = Ordner mit rvm.onnx, moss/ (Entrauschen) und sr/ (Hochrechnen); Vorgabe: ARBEIT/modelle
Beim Einbinden wechselt das Programm nach ARBEIT, deshalb duerfen die Skripte kurze Wege schreiben ("loop/...")."""
import os,sys
HIER=os.path.dirname(os.path.abspath(__file__)); PLATZ=os.path.dirname(HIER); PLAN=HIER+'/reels'; B=os.path.abspath(os.environ.get('ARBEIT',PLATZ+'/out/stimme')); M=os.path.abspath(os.environ.get('MODELLE',B+'/modelle')); BL=B+'/loop/bl'
os.environ.update(FILME=B,HOCH=B+'/hoch',SCHNITTPLATZ=PLATZ,RVM=M+'/rvm.onnx'); sys.dont_write_bytecode=True; sys.path.insert(0,PLATZ+'/tools'); sys.path.insert(0,HIER); os.makedirs(BL,exist_ok=True); os.chdir(B)
def rohbild(L,s0,t0,t1,n,tempo=1,takt=30,G={}):
    """Nummer des Rohbilds fuer das Ausgabebild n in einem Teil, der im Film bei s0 beginnt und von t0 bis t1 laeuft. L = Zeitstempel der Rohbilder.
    Die Aufnahmen haben gleichmaessig 30 Bilder je Sekunde, nur die Zeitstempel sind krumm (Film 2: alle 0,6 s eine scheinbare Luecke; gemessen: die Bewegung ist dort genauso gross wie sonst).
    Deshalb laeuft jeder Teil Bild fuer Bild durch, ausgerichtet an seiner Mitte: keins doppelt, keins uebersprungen."""
    import math,numpy as np; k=len(L),L[0],L[-1]
    if k not in G: G[k]=np.polyfit(np.arange(len(L)),L,1)                              # Bildabstand und Beginn, geradegezogen
    st,an=G[k]; m=(math.ceil(t0*takt-1e-6)+math.ceil(t1*takt-1e-6)-1)//2; return int(min(max(round((s0+(m/takt-t0)*tempo-an)/st)+round((n-m)*tempo/(st*takt)),0),len(L)-1))
def schreibe(p,E):
    """Plan als JSON, eine Zeile je Eintrag: bleibt lesbar, und Aenderungen sieht man im Vergleich"""
    import json; j=lambda x:json.dumps(x,ensure_ascii=False); z=lambda a,e,L:a+'\n'+',\n'.join('  '+x for x in L)+'\n'+e; f=lambda k,v:f'{j(k)}: '+(z('[',']',map(j,v)) if isinstance(v,list) else z('{','}',(f'{j(a)}: {j(x)}' for a,x in v.items())) if isinstance(v,dict) else j(v))
    open(p,'w').write('{\n'+',\n'.join(f(k,v) for k,v in E.items())+'\n}\n')
