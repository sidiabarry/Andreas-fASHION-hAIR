"""Erzeugt die 8-Bit-Fassung des zeitlichen Netzes fuer Prozessoren ohne AMX (siehe zeitnetz.py). Einmal je Rechner, etwa 90 Sekunden.
Aufruf: zeitnetz8.py film.mp4:sek,sek,... [film2.mp4:sek,...]   (Stellen aus dem eigenen Material: helle Wand, dunkles Haar, Haut, schnelle Bewegung)

Aus jeder Stelle werden fuenf Ausschnitte gezogen; an ihnen misst NNCF, welchen Wertebereich jede Schicht braucht. Gespeichert werden
nur diese Bereiche und die Gewichte, keine Bilder. Erste und letzte Schichten bleiben in voller Genauigkeit.
Braucht: pip install nncf. NNCF_CI=1 schaltet dessen Nutzungsstatistik ab."""
import os, subprocess, sys
os.environ['NNCF_CI'] = '1'; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, nncf, openvino as ov, zeitnetz
if len(sys.argv) < 2: raise SystemExit(__doc__)
zufall = np.random.default_rng(3); X = []
for a in sys.argv[1:]:
    film, stellen = a.rsplit(':', 1)
    w, h = (int(x) for x in subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', film], capture_output=True, text=True).stdout.strip().split(',')[:2])
    for s in stellen.split(','):
        b = subprocess.run(['ffmpeg', '-v', 'error', '-ss', s, '-i', film, '-an', '-vf', 'spp=4:3', '-frames:v', str(zeitnetz.N), '-fps_mode', 'passthrough', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'], capture_output=True).stdout
        F = np.frombuffer(b, np.uint8).reshape(zeitnetz.N, h, w, 3)
        for _ in range(5): y, x = int(zufall.integers(0, h - 256)), int(zufall.integers(0, w - 256)); X.append(np.ascontiguousarray(F[:, y:y + 256, x:x + 256, ::-1].transpose(0, 3, 1, 2)[None], dtype=np.float32) / 255)
m = ov.Core().read_model(zeitnetz.datei('treu')); m.reshape([1, zeitnetz.N, 3, -1, -1]); K = [o.get_friendly_name() for o in m.get_ordered_ops() if o.get_type_name() == 'Convolution']
q = nncf.quantize(m, nncf.Dataset(X), preset=nncf.QuantizationPreset.MIXED, subset_size=len(X), fast_bias_correction=True, ignored_scope=nncf.IgnoredScope(names=[K[0], K[-2], K[-1]]))
ov.save_model(q, f'{zeitnetz.ORT}/treu-int8.xml'); print('fertig', f'{zeitnetz.ORT}/treu-int8.xml', len(X), 'Ausschnitte')
