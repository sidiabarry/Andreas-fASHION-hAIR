"""Zeitliches Netz zum Hochrechnen: liest 13 aufeinanderfolgende Bilder und gibt das mittlere in doppelter Groesse zurueck.

Was die Kompression in einem Bild zerstoert hat, steht oft noch im Bild davor oder danach. Das Netz traegt diese echten
Bildinhalte zusammen, statt sie aus einem einzelnen Bild zu erraten. Deshalb bleibt die Zeichnung von Bild zu Bild ruhig.

Modell: T-NERVE 2x von Phips (https://huggingface.co/Phips/T-NERVE), Apache-2.0. Der Satz 'treu' ist allein auf
Pixelabstand zum echten Bild trainiert (kein GAN, kein Wahrnehmungs-Verlust): er zeichnet nichts, was die Bilder nicht
hergeben. Der Satz 'biss' ist derselbe Aufbau mit Wahrnehmungs-Verlust nachtrainiert: schaerfer, aber er zieht auf glatten
Flaechen feine Linien, die es nicht gibt. Vorgabe ist deshalb 'treu'.

Die Gewichte (je 7 MB) liegen nicht im Repo. Sie werden beim ersten Lauf geholt, gegen ihre Pruefsumme geprueft und im
Ordner NETZE abgelegt (Vorgabe ~/.cache/shortform-netze). Gerechnet wird mit OpenVINO auf dem Prozessor (pip install openvino);
auf Prozessoren mit AMX in halber Genauigkeit (bfloat16), das ist fuenfmal schneller und aendert das Bild im Mittel um 0,3 von 255.
Ohne AMX nimmt es die 8-Bit-Fassung, wenn sie im Ordner NETZE liegt (einmal mit tools/zeitnetz8.py erzeugen, 90 Sekunden): gemessen
1,6 statt 13 Sekunden je Bild auf vier Kernen, Abweichung im Mittel 0,7 von 255 als feines Rauschen. GENAU=1 erzwingt volle Genauigkeit."""
import os, hashlib, urllib.request
import numpy as np

ORT = os.environ.get('NETZE', os.path.expanduser('~/.cache/shortform-netze'))
HER = 'https://huggingface.co/Phips/T-NERVE/resolve/main/onnx/'
SAETZE = {'treu': ('2x_TNERVE_dynamic_op20.onnx', 'c6515e4a825f22aeb2ef27011866e1afd9cc3a03759f2ae408cd0babfce43583'),
          'biss': ('2x_TNERVE_perceptual_OTF_dynamic_op20.onnx', '9603f6a29c6e2625acb4e28ba6075ecd28836493a33e2d111b7d27c1ca7dddd4')}
N = 13                                                                 # Bilder je Fenster: das mittlere und je sechs davor und danach

def datei(satz):
    name, summe = SAETZE[satz]; p = f'{ORT}/{name}'
    if not os.path.exists(p):
        os.makedirs(ORT, exist_ok=True); urllib.request.urlretrieve(HER + name, p + '.teil'); os.replace(p + '.teil', p)
    if hashlib.sha256(open(p, 'rb').read()).hexdigest() != summe: raise SystemExit(f'{p}: Pruefsumme stimmt nicht. Datei loeschen und neu holen lassen.')
    return p

class Zeitnetz:
    def __init__(self, satz='treu', h=1024, w=576):
        import openvino as ov
        kern = ov.Core(); acht = f'{ORT}/{satz}-int8.xml'; amx = 'BF16' in kern.get_property('CPU', 'OPTIMIZATION_CAPABILITIES')
        m = kern.read_model(acht if os.path.exists(acht) and not amx and not os.environ.get('GENAU') else datei(satz)); m.reshape([1, N, 3, h, w])
        e = {'INFERENCE_NUM_THREADS': int(os.environ.get('OMP_NUM_THREADS', '1')), 'NUM_STREAMS': 1, 'PERFORMANCE_HINT': 'LATENCY',
             'ENABLE_CPU_PINNING': False}                                 # sonst setzt OpenVINO jeden Prozess auf denselben Kern
        try: c = kern.compile_model(m, 'CPU', {**e, 'INFERENCE_PRECISION_HINT': 'f32' if os.environ.get('GENAU') else 'bf16'})
        except Exception: c = kern.compile_model(m, 'CPU', e)             # Prozessor ohne bfloat16: volle Genauigkeit
        self.r = c.create_infer_request()

    def __call__(self, fenster):
        """13 Bilder uint8 HxWx3 (BGR) -> float32 2H x 2W x 3 (BGR, 0..255): das mittlere Bild in doppelter Groesse."""
        assert len(fenster) == N
        x = np.ascontiguousarray(np.stack([f[:, :, ::-1].transpose(2, 0, 1) for f in fenster])[None], dtype=np.float32) / 255
        self.r.infer({0: x}); y = np.clip(self.r.get_output_tensor(0).data[0], 0, 1).transpose(1, 2, 0)
        return np.ascontiguousarray(y[:, :, ::-1]) * 255
