"""Einzelne Bilder eines Schnitts fertig gerechnet vor dem unscharfen Raum, zur schnellen Kontrolle vor dem vollen Bau.
Aufruf: bildprobe.py reels/<id>.json <quelle> public aus.jpg schnitt:bild,bild schnitt:bild ...   (SKALA=.36, FELD=x0,y0,x1,y1 in Quellpixeln, ROH=1 zeigt das Rohbild daneben)"""
import sys, os, runpy
import cv2, numpy as np
hier = os.path.dirname(os.path.abspath(__file__)); aus, wahl = sys.argv[4], sys.argv[5:]
sys.argv = [hier + '/build.py', *sys.argv[1:4]]; os.environ['NUR_META'] = '1'
b = runpy.run_path(hier + '/build.py', run_name='bau')                  # nur die Funktionen, ohne zu bauen
sk = float(os.environ.get('SKALA', .36)); feld = [int(v) for v in os.environ['FELD'].split(',')] if os.environ.get('FELD') else [0, 0, 576, 1024]; Z = []
for w in wahl:
    id_, fr = w.split(':'); ks = sorted(int(v) for v in fr.split(',')); i, c, start, f0, n = next(j for j in b['jobs'] if j[1]['id'] == id_)
    Q = b['original'](f0 + ks[0], f0 + ks[-1]) if os.environ.get('ROH') and b['ORIGINAL'] else {}      # dieselben Originalbilder, die das Reel zeigt (die Arbeitskopie liegt meist ein, zwei Bilder daneben)
    for k, (O, a, rm) in zip(ks, b['bilder'](c, f0, n, ks)):
        A = b['freistellung'](a, O)[..., None]; t = np.clip(O * A + cv2.resize(rm, (O.shape[1], O.shape[0]), interpolation=cv2.INTER_CUBIC) * (1 - A), 0, 255).astype(np.uint8)
        if os.environ.get('ROH'): r = Q[min(f0 + k, max(Q))] if Q else next(b['clip'](sys.argv[2] + '/base30.mp4', f0 + k, 1)); r = cv2.resize(r, (O.shape[1], O.shape[0]), interpolation=cv2.INTER_CUBIC)
        x0, y0, x1, y1 = (round(v * O.shape[1] / 576) for v in feld); t = cv2.resize(t[y0:y1, x0:x1], None, fx=sk, fy=sk, interpolation=cv2.INTER_AREA); cv2.putText(t, f'{id_} {k} | {start + k}', (8, 26), 0, .7, (0, 0, 255), 2)
        if os.environ.get('ROH'): Z.append(cv2.resize(r[y0:y1, x0:x1], (t.shape[1], t.shape[0]), interpolation=cv2.INTER_AREA))
        Z.append(t)
sp = int(os.environ.get('SPALTEN', 6))
while len(Z) % sp: Z.append(np.full_like(Z[0], 255))
cv2.imwrite(aus, np.vstack([np.hstack(Z[i:i + sp]) for i in range(0, len(Z), sp)]), [1, 90])
