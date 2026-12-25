"""Rechnet die Bilder, die die Reels brauchen, auf doppelte Groesse hoch (576x1024 -> 1152x2048). build.py nimmt sie von selbst.
Aufruf: hochrechnen.py original.mp4 ordner_quelle reels/<id>.json [reels/<id>.json ...]
        BILDER=von-bis hochrechnen.py film.mp4 ordner_aus          (ein Stueck eines anderen Films, Bildnummern der Datei)

Die Bilder kommen aus der Originaldatei, nicht aus der Arbeitskopie: zwei Kompressionsstufen weniger. Welches Originalbild
die Arbeitskopie an einer Stelle zeigt, steht in <ordner_quelle>/zeit.json (tools/zuordnung.py).
Ergebnis: <ordner_quelle>/hoch/oNNNNN.png (Nummer des Originalbilds). Ein abgebrochener Lauf macht dort weiter, wo er war.

VERFAHREN=zeit (Vorgabe): das zeitliche Netz (tools/zeitnetz.py) liest zu jedem Bild die sechs Bilder davor und danach.
  Was die Kompression in einem Bild zerstoert hat, steht oft noch im Nachbarbild. Das Netz traegt echte Bildinhalte zusammen
  und erraet nichts aus einem Einzelbild; die Zeichnung bleibt von Bild zu Bild ruhig. Die Fenster reichen nie ueber einen
  harten Schnitt der Quelle (dort wird das letzte Bild der Einstellung wiederholt). Bei sehr schneller Bewegung, ab einem
  mittleren Helligkeitssprung von 10 % zwischen zwei Bildern, geht das Ergebnis gleitend auf die Einzelbild-Rechnung desselben
  Netzes ueber, sonst gaebe es Doppelkonturen. BISS=0..1 mischt den schaerferen Gewichtssatz dazu (Vorgabe 0, kostet doppelte Zeit).
  Vor dem Netz werden die Bilder leicht entblockt (ENTBLOCKEN=4:3). Ohne das laesst das Netz auf glatten Flaechen wie Haut das
  Raster der 4x4-Bloecke der Kompression als feines Mosaik stehen; Haar, Augen und Clips verlieren dabei 1 bis 3 % Feinzeichnung.
VERFAHREN=einzel: jedes Bild fuer sich. Staerker entblocken (5:5), dann zieht ein Einzelbild-Netz (tools/netze.py) die Kanten nach,
  vierfach gerechnet und auf zweifach gemittelt. RUHE=0.5 ist dessen Entrauschstaerke.
TREUE=s bindet danach Farbe und Helligkeit an die Quelle: alles Groebere als s Bildpunkte bleibt das der Quelle, nur das
  Feinere kommt aus dem Netz. Vorgabe 0 bei zeit (das Netz ist auf Treue trainiert) und 5 bei einzel.

KERNE=4 Prozesse (je ein Rechenfaden). Eine Minute Film braucht auf vier Kernen etwa 40 Minuten (gemessen: 1377 Bilder in 31,7 Minuten)."""
import sys, os, json, subprocess, time
import numpy as np, cv2
FPS = 30; KERNE = int(os.environ.get('KERNE', 4)); VERFAHREN = os.environ.get('VERFAHREN', 'zeit'); ZEITLICH = VERFAHREN == 'zeit'
RUHE = float(os.environ.get('RUHE', .5)); BISS = float(os.environ.get('BISS', 0)); TREUE = float(os.environ.get('TREUE', 0 if ZEITLICH else 5))
ENTBLOCKEN = os.environ.get('ENTBLOCKEN', '4:3' if ZEITLICH else '5:5')      # Staerke des Entblockens vor dem Netz (ffmpeg spp, Guete:Quantisierer), 0 = aus
R = 6 if ZEITLICH else 0                                                # Nachbarbilder je Seite
SCHNITT = .35; RAMPE = (.10, .30)                                        # harter Schnitt ab diesem mittleren Bildunterschied; Uebergang zur Einzelbild-Rechnung
os.environ.setdefault('OMP_NUM_THREADS', '1'); cv2.setNumThreads(1)
if VERFAHREN not in ('zeit', 'einzel'): sys.exit('VERFAHREN ist zeit oder einzel')

def bedarf(src, reels):
    """Nummern der Originalbilder, die die Reels zeigen (samt Nachlauf unter der Blende). build.py zeigt je Schnitt die Originalbilder
    mit den Nummern der Arbeitsbilder, der Reihe nach. Dazu kommt die Strecke, die die Arbeitskopie an der Stelle zeigt (ein, zwei Bilder mehr)."""
    o = json.load(open(src + '/zeit.json'))['o']; B = set()
    for r in reels:
        J = json.load(open(r)); C = J['cuts']
        for i, c in enumerate(C):
            a, b = round(c['in'] * FPS), round(c['out'] * FPS) + (J.get('nachlauf', 0) if i == len(C) - 1 else 0)
            k = [o[min(k, len(o) - 1)] for k in range(a, b)]
            B |= set(range(min(k), max(k) + 1)) | set(range(a, min(b, max(o) + 1)))
    return B

def strecken(N):
    N = sorted(N); a = b = N[0]
    for n in N[1:]:
        if n != b + 1: yield a, b; a = n
        b = n
    yield a, b

def masse(film):
    w, h, n = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-count_packets', '-show_entries', 'stream=width,height,nb_read_packets', '-of', 'csv=p=0', film], capture_output=True, text=True).stdout.strip().split(',')[:3]
    return int(w), int(h), int(n)

def lies(film, N, w, h):
    """Die Bilder N der Datei in ihrer Reihenfolge. Die Zeitstempel bleiben unberuehrt: jedes Bild der Datei zaehlt einmal."""
    wahl = '+'.join(f'between(n\\,{a}\\,{b})' for a, b in strecken(N))
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', film, '-an', '-vf', f"select='{wahl}'" + ('' if ENTBLOCKEN == '0' else ',spp=' + ENTBLOCKEN), '-fps_mode', 'passthrough', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'], stdout=subprocess.PIPE)
    for n in sorted(N):
        b = p.stdout.read(w * h * 3)
        if len(b) < w * h * 3: raise SystemExit(f'{film}: Bild {n} fehlt')
        yield n, np.frombuffer(b, np.uint8).reshape(h, w, 3)
    p.stdout.close(); p.wait()

hell = lambda f: f.astype(np.float32) @ np.float32([.114, .587, .299]) / 255
klein = lambda f: cv2.resize(f, (0, 0), fx=.25, fy=.25, interpolation=cv2.INTER_AREA).astype(np.float32)

def fenster(c, B, gesamt):
    """Die Bilder c-6..c+6. Ueber einen harten Schnitt oder das Dateiende hinaus wird das letzte Bild der Einstellung wiederholt."""
    F = [B[c][0]]
    for richtung in (-1, 1):
        j = c; reihe = []
        for _ in range(R):
            k = j + richtung
            if 0 <= k < gesamt and np.abs(B[k][1] - B[j][1]).mean() / 255 < SCHNITT: j = k
            reihe.append(B[j][0])
        F = reihe[::-1] + F if richtung < 0 else F + reihe
    return F

def zeitlich(c, B, gesamt):
    F = fenster(c, B, gesamt); mix = lambda F: NETZ(F) if not BISS else (1 - BISS) * NETZ(F) + BISS * NETZ2(F) if BISS < 1 else NETZ2(F)
    g = mix(F)
    if c > 0:                                                           # schnelle Bewegung: gleitend zur Einzelbild-Rechnung (13-mal dasselbe Bild)
        w = float(np.clip((np.abs(hell(B[c][0]) - hell(B[c - 1][0])).mean() - RAMPE[0]) / (RAMPE[1] - RAMPE[0]), 0, 1))
        if w > 0: g = (1 - w) * g + w * mix([B[c][0]] * len(F))
    return g

def einzeln(f):
    h, w = f.shape[:2]
    return cv2.resize(netze.rechne(NETZ, f, genau=bool(os.environ.get('GENAU'))), (2 * w, 2 * h), interpolation=cv2.INTER_AREA)

def arbeite(job):
    """Ein Prozess rechnet eine zusammenhaengende Portion: liest seine Bilder samt Nachbarn der Reihe nach und haelt nie mehr als ein Fenster im Speicher."""
    global NETZ, NETZ2, netze
    film, mitten, (w, h, gesamt), aus = job; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    if ZEITLICH:
        import zeitnetz
        NETZ = zeitnetz.Zeitnetz('treu', h, w) if BISS < 1 else None; NETZ2 = zeitnetz.Zeitnetz('biss', h, w) if BISS else None
    else:
        import netze; NETZ = netze.lade(RUHE)
    brauch = {j for c in mitten for j in range(max(0, c - R), min(gesamt - 1, c + R) + 1)}; B = {}; warte = sorted(mitten)
    for n, f in lies(film, brauch, w, h):
        B[n] = (f, klein(f) if R else None)
        while warte and n >= min(warte[0] + R, gesamt - 1):
            c = warte.pop(0); f = B[c][0]; g = zeitlich(c, B, gesamt) if ZEITLICH else einzeln(f)
            if TREUE: g += cv2.GaussianBlur(cv2.resize(f.astype(np.float32), (2 * w, 2 * h), interpolation=cv2.INTER_CUBIC) - g, (0, 0), TREUE)
            ziel = f'{aus}/o{c:05d}.png'; cv2.imwrite(ziel + '.teil.png', np.clip(g + .5, 0, 255).astype(np.uint8)); os.replace(ziel + '.teil.png', ziel)
            for k in [k for k in B if k < (warte[0] if warte else c + 1) - R]: del B[k]
    return len(mitten)

if __name__ == '__main__':
    from multiprocessing import Pool
    film, src, reels = sys.argv[1], sys.argv[2], sys.argv[3:]; aus = src + '/hoch'; os.makedirs(aus, exist_ok=True); M = masse(film)
    if reels: N = bedarf(src, reels)
    else: a, b = (int(x) for x in os.environ['BILDER'].split('-')); N = set(range(a, b + 1))
    N = {n for n in N if n < M[2]}; ziel = lambda n: f'{aus}/o{n:05d}.png'; offen = sorted(n for n in N if not os.path.exists(ziel(n)))
    print(f'{len(N)} Bilder ({VERFAHREN}), {len(N) - len(offen)} liegen schon da, {len(offen)} zu rechnen', flush=True)
    if offen:
        t0 = time.time(); k = min(KERNE, len(offen)); teile = [offen[i * len(offen) // k:(i + 1) * len(offen) // k] for i in range(k)]
        with Pool(k) as pool:
            lauf = pool.map_async(arbeite, [(film, t, M, aus) for t in teile]); zuletzt = 0
            while not lauf.ready():
                lauf.wait(20); da = sum(os.path.exists(ziel(n)) for n in offen)
                if da - zuletzt >= 40 and da < len(offen): zuletzt = da; print(f'{da}/{len(offen)}  {(time.time() - t0) / da:.2f} s je Bild, noch etwa {(len(offen) - da) * (time.time() - t0) / da / 60:.0f} min', flush=True)
            lauf.get()
        print(f'{len(offen)} Bilder in {(time.time() - t0) / 60:.1f} min', flush=True)
    print('fertig', len(N), 'Bilder in', aus)
