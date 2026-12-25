"""Prueft den Ton der fertigen Datei: sitzt die Stimme bildgenau, und versteht man jedes Wort trotz Musik?
Aufruf: tonpruefung.py fertig.mp4 reels/<id>.json src/data/<id>.json stimme48.wav
Versatz je Schnitt aus der Kreuzkorrelation mit der Originalstimme (ein Bild = 33 ms). Verstaendlichkeit: Spracherkennung hoert die fertige Mischung ab."""
import sys, json, re, subprocess, wave, difflib, os
import numpy as np
mp4, spec, meta, stimme = sys.argv[1], json.load(open(sys.argv[2])), json.load(open(sys.argv[3])), sys.argv[4]; SR, FPS = 16000, 30
def lies(p): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 's16le', '-'], capture_output=True, check=True).stdout, np.int16).astype(np.float32) / 32768
if mp4.endswith('.mp4'):      # laeuft der Ton lueckenlos? In einer einfach dekodierten Datei sieht man eine Luecke nicht, nur an den Zeitstempeln
    z = [float(p['pts_time']) for p in json.loads(subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'a:0', '-show_entries', 'packet=pts_time', '-of', 'json', mp4], capture_output=True, text=True, check=True).stdout)['packets']]
    print('Luecken im Ton:', ', '.join(f'{u:.2f} s ({(v - u) * 1000 - 21.3:.0f} ms)' for u, v in zip(z, z[1:]) if abs(v - u - 1024 / 48000) > .002) or 'keine', '| Laenge', round(z[-1] + 1024 / 48000, 2), 's')
x, q = lies(mp4), lies(stimme); V = []
for c, m in zip(spec['cuts'], meta['cuts']):
    if c.get('stumm'): continue
    a, n, s = (round(m[k] / FPS * SR) for k in ('src', 'frames', 'start')); y = q[a:a + n] - q[a:a + n].mean(); w = int(.25 * SR)
    z = np.pad(x, (w, w + n))[s:s + n + 2 * w]; N = 1 << int(np.ceil(np.log2(len(z) + n))); k = np.fft.irfft(np.fft.rfft(z, N) * np.conj(np.fft.rfft(y, N)), N)[:2 * w + 1]
    e = np.sqrt(np.convolve(z ** 2, np.ones(n), 'valid')[:len(k)] * (y ** 2).sum()) + 1e-9; k = k[:len(e)] / e; i = int(k.argmax()); V.append((c['id'], round((i - w) / SR * 1000, 1), round(float(k[i]), 2)))
if V: print('Versatz ms (Aehnlichkeit):', ', '.join(f'{i} {v:+.1f} ({r})' for i, v, r in V), '| groesster', max(abs(v) for _, v, _ in V), 'ms')
soll = [w['w'] for w in meta.get('words', [])]
if soll:
    from faster_whisper import WhisperModel
    t = ' '.join(s.text.strip() for s in WhisperModel('mobiuslabsgmbh/faster-whisper-large-v3-turbo', device='cpu', compute_type='int8', cpu_threads=int(os.environ.get('T', 2)), local_files_only=True).transcribe(x, language='de', beam_size=1, condition_on_previous_text=False)[0])
    r = lambda ws: [re.sub(r'[^a-zäöüß]', '', w.lower()) for w in ws]; a, b = r(soll), [w for w in r(t.split()) if w]; M = difflib.SequenceMatcher(None, a, b, autojunk=False)
    treffer = sum(k.size for k in M.get_matching_blocks()); print(f'Verstanden: {treffer} von {len(a)} Woertern ({100 * treffer / len(a):.0f} %)'); print('Gehoert:', t)
    print('Abweichungen:', '; '.join(f"soll „{' '.join(soll[i1:i2])}“ gehoert „{' '.join(b[j1:j2])}“" for o, i1, i2, j1, j2 in M.get_opcodes() if o != 'equal') or 'keine')
else: print('Reel ohne Sprache: nichts zu verstehen.')
