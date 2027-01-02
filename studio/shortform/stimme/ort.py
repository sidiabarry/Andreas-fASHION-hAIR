"""Orte fuer alles in diesem Ordner. Hier liegen nur Code und Plaene, alles Schwere liegt ausserhalb des Repos:
ARBEIT  = Ordner mit den Rohfilmen v1.mp4, v2.mp4, v3.mp4 und allem Errechneten (Vorgabe: out/stimme)
MODELLE = Ordner mit rvm.onnx, moss/ (Entrauschen) und sr/ (Hochrechnen); Vorgabe: ARBEIT/modelle
Beim Einbinden wechselt das Programm nach ARBEIT, deshalb duerfen die Skripte kurze Wege schreiben ("loop/...")."""
import os,sys
HIER=os.path.dirname(os.path.abspath(__file__)); PLATZ=os.path.dirname(HIER); PLAN=HIER+'/reels'; B=os.path.abspath(os.environ.get('ARBEIT',PLATZ+'/out/stimme')); M=os.path.abspath(os.environ.get('MODELLE',B+'/modelle')); BL=B+'/loop/bl'
os.environ.update(FILME=B,HOCH=B+'/hoch',SCHNITTPLATZ=PLATZ,RVM=M+'/rvm.onnx'); sys.dont_write_bytecode=True; sys.path.insert(0,PLATZ+'/tools'); sys.path.insert(0,HIER); os.makedirs(BL,exist_ok=True); os.chdir(B)
