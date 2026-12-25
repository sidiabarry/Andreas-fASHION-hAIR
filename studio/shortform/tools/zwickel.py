"""Zimmerreste in Armbeugen: kleine helle Flecken, die weder Haut, Haar noch Kleidung sind.
Kalt (Fell, Sideboard): grau bis blau, faellt am linken und rechten Rand immer weg, dazwischen nur, wenn der Fleck an schon entfernten Raum grenzt (sonst waere es Logo oder Schnalle).
Steht ein kalter Fleck allein im Motiv (grenzt nicht an entfernten Raum), bleibt er stehen, wenn er dunkel ist und direkt an der Haarmaske liegt
(Straehnen vor Aermel oder Montur) oder wenn er roetlich ist (Fingerkuppe, Niete): ein ausgestanzter Aermel faellt mehr auf als ein stehen gebliebener Rest.
Beige (Wand, Tuer): sieht aus wie Haut im Fensterlicht, deshalb nur in den Feldern "zwickel": [[x0,y0,x1,y1], ...] des Schnitts und nur als kleiner Fleck ohne Kontakt zur Haut."""
import cv2, numpy as np
el = lambda k: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (k, k))
glatt = lambda x, a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))

def reste(f, a, haar, zone, felder=()):
    """f Bild, a Deckkraft 0..1, haar Maske 0..255. Gibt die Maske der Reste zurueck (0/1)."""
    g = cv2.GaussianBlur(f.astype(np.float32), (0, 0), 1.6); lum = g @ np.array([.114, .587, .299], np.float32); rot = g[..., 2] - g[..., 1]
    hell = (a > .25) & (lum > 72) & (cv2.dilate(haar, el(9)) < 70); haut = (rot > 24) & (lum > 60); W = a.shape[1]; aus = np.zeros(a.shape, np.uint8)
    farbe = cv2.cvtColor(g / 255, cv2.COLOR_BGR2LAB); fern = cv2.distanceTransform((haar < 128).astype(np.uint8), cv2.DIST_L2, 3)      # Abstand zur Haarmaske
    feld = np.zeros(a.shape, np.uint8)
    for x0, y0, x1, y1 in felder: feld[y0:y1, x0:x1] = 1
    for art, maske in (('kalt', hell & zone & (rot < 9)), ('beige', hell & (feld > 0) & (rot < 38))):
        n, lab, st, mi = cv2.connectedComponentsWithStats(cv2.morphologyEx(maske.astype(np.uint8), cv2.MORPH_OPEN, el(3)), connectivity=8)
        for i in range(1, n):
            x, y, b, h, ar = st[i]
            if ar < 24 or (art == 'beige' and ar > 2600): continue
            y0, y1, x0, x1 = max(0, y - 8), y + b * 0 + h + 8, max(0, x - 8), x + b + 8; q = (lab[y0:y1, x0:x1] == i).astype(np.uint8); ring = (cv2.dilate(q, el(9)) > 0) & (q == 0)
            weg, hr = (a[y0:y1, x0:x1][ring] < .3).mean(), haut[y0:y1, x0:x1][ring].mean()
            if art == 'kalt':
                ok = hr < .35 and (mi[i][0] < 128 or (mi[i][0] > 424 and mi[i][1] > 790) or weg > .2)      # rechts oben haengt der Schuerzentraeger im Licht
                if ok and weg <= .2:                              # der Fleck steht allein im Motiv. Gesichtet an 566 Flecken aus allen Schnitten:
                    drin = q > 0; L, A = (float(np.median(farbe[y0:y1, x0:x1][..., j][drin])) for j in (0, 1))
                    if fern[y0:y1, x0:x1][drin].min() <= 8 and L < 55: ok = False      # dunkel und direkt an der Haarmaske: Straehnen vor Aermel oder Montur, kein Zimmer
                    elif A >= 6: ok = False                                             # roetlich: Fingerkuppe, Niete auf dem Lederriemen
            else: ok = hr < .3
            if ok: aus[y0:y1, x0:x1] |= q
    return aus

def spalt(f, a, haar, raum=None, gueltig=None, breit=16, zu=.75):
    """Schmale Spalten zwischen Haarteil und Hand oder Aermel: Die Haarmaske endet oft ein paar Pixel vor der Hand, die Freistellung haelt den
    Streifen dazwischen fuer Zimmer. Ein Spalt ist, was auf einem hoechstens `breit` Pixel langen Weg zwischen Haar und Koerper liegt. Er geht nur
    als Ganzes zu (keine gesprenkelten Raender), und nur, wenn er weitgehend von Deckendem umschlossen ist (Anteil `zu`: ein Riss, keine Bucht),
    und dem leeren Zimmer (raum, wo gueltig) nicht gleicht. Pixel in den Farben des Zimmers (beige Wand, blaues Fell und Sideboard) gehen nie zu.
    Ob im Spalt Haar oder Hand steht, ist fuer die Deckung gleich. Kleine offene Inseln gleich welcher Farbe, die an eine Fuellung grenzen, gehen
    mit zu: Ein heller Fingernagel gleicht der Wand, liegt aber mitten im Spalt.
    Gibt zwei weiche Masken zurueck (0..1 oder None): die Spalten, die dieses Bild schliesst, und wo dieses Bild ueberhaupt eine Fuellung zulaesst.
    Die zweite braucht ruhig(), das die Entscheidung ueber die Zeit beruhigt. Sie haengt nur an der Lage (nah an Haar und Koerper), nicht an Farbe
    oder Deckung des einzelnen Bildes: Sonst kippt die Fuellung dort, wo die rohe Deckung um die Schwelle schwankt, von Bild zu Bild."""
    voll = (a > .5).astype(np.uint8); hm = (haar > 127).astype(np.uint8); koerper = voll & (cv2.dilate(haar, el(5)) < 90).astype(np.uint8)
    if not hm.any() or not koerper.any(): return None, None
    dh, dk = (cv2.distanceTransform(1 - m, cv2.DIST_L2, 3) for m in (hm, koerper))
    g = cv2.GaussianBlur(f.astype(np.float32), (0, 0), 1.6); lab = cv2.cvtColor(g / 255, cv2.COLOR_BGR2LAB); L, B = lab[..., 0], lab[..., 2]
    zimmer = ((B > 10) & (L > 45)) | (B < -12)                                                  # beige wie die Wand, blau wie Fell und Sideboard
    if raum is not None: zimmer |= gueltig & (np.abs(g - cv2.GaussianBlur(raum, (0, 0), 1.6)).max(2) < 22)
    offen = (a < .5) & ~zimmer; kein = 1 - cv2.GaussianBlur(zimmer.astype(np.float32), (0, 0), .8)
    nahe = (dh <= breit * 1.5) & (dk <= breit * 1.5)
    if not (offen & nahe).any(): return None, None
    darf = glatt(cv2.GaussianBlur(cv2.dilate(nahe.astype(np.uint8), el(3)).astype(np.float32), (0, 0), 1.2), .25, .7)
    kand = ((dh + dk <= breit) & offen).astype(np.uint8)
    if not kand.any(): return None, darf
    n, lb, st, _ = cv2.connectedComponentsWithStats(kand, connectivity=8); fuell = np.zeros(a.shape, np.uint8)
    for i in range(1, n):
        x, y, b, h, ar = st[i]
        if ar < 10: continue
        y0, y1, x0, x1 = max(0, y - 4), y + h + 4, max(0, x - 4), x + b + 4; q = lb[y0:y1, x0:x1] == i; ring = (cv2.dilate(q.astype(np.uint8), el(5)) > 0) & ~q
        if voll[y0:y1, x0:x1][ring].mean() < zu: continue
        if not (float(np.median(B[y0:y1, x0:x1][q])) < 7 or float(np.median(L[y0:y1, x0:x1][q])) < 45): continue
        fuell[y0:y1, x0:x1] |= q.astype(np.uint8)
    if not fuell.any(): return None, darf
    n, lb, st, _ = cv2.connectedComponentsWithStats((offen & (fuell == 0)).astype(np.uint8), connectivity=4); nah = cv2.dilate(fuell, el(5))
    for i in range(1, n):
        x, y, b, h, ar = st[i]
        if ar < 140 and nah[y:y + h, x:x + b][lb[y:y + h, x:x + b] == i].any(): fuell[y:y + h, x:x + b] |= (lb[y:y + h, x:x + b] == i).astype(np.uint8)
    weich = (glatt(cv2.GaussianBlur(cv2.dilate(fuell, el(3)).astype(np.float32), (0, 0), 1.2), .25, .7) * kein).astype(np.float32)
    n, lb, st, _ = cv2.connectedComponentsWithStats((np.maximum(a, weich) < .5).astype(np.uint8), connectivity=4); nah = cv2.dilate((weich > .5).astype(np.uint8), el(5)); insel = np.zeros(a.shape, np.uint8)
    for i in range(1, n):                                                                       # Inseln gleich welcher Farbe: schon hier, damit ruhig() sie mit beruhigt
        x, y, b, h, ar = st[i]
        if ar < 140 and nah[y:y + h, x:x + b][lb[y:y + h, x:x + b] == i].any(): insel[y:y + h, x:x + b] |= (lb[y:y + h, x:x + b] == i).astype(np.uint8)
    if insel.any(): weich = np.maximum(weich, glatt(cv2.GaussianBlur(cv2.dilate(insel, el(3)).astype(np.float32), (0, 0), 1.2), .25, .7)).astype(np.float32)
    return weich, np.maximum(darf, weich)

def _zeitform(Z, r, erst, dann, rand=True):
    """Morphologie entlang der Zeit ueber 2 r + 1 Bilder. rand=True: Vor dem ersten und nach dem letzten Bild gilt der Zustand am Rand weiter
    (der Schnitt zeigt nur einen Ausschnitt der Bewegung). rand=False: Dort ist nichts, eine Fuellung muss ihre Dauer im Schnitt selbst erreichen."""
    n = len(Z); leer = np.zeros((2 * r, *Z.shape[1:]), Z.dtype)
    P = np.concatenate([np.repeat(Z[:1], 2 * r, 0), Z, np.repeat(Z[-1:], 2 * r, 0)] if rand else [leer, Z, leer])
    D = np.stack([erst(P[k:k + 2 * r + 1], axis=0) for k in range(n + 2 * r)])
    return np.stack([dann(D[k:k + 2 * r + 1], axis=0) for k in range(n)])

def ruhig(W, D, A=None, zu=3, auf=3, nah=5, fest=8):
    """Geschlossene Spalten ueber die Zeit beruhigen. W = Fuellung je Bild, D = wo das Bild eine Fuellung zulaesst (beide 0..1 oder None, aus spalt()).
    Je Bild entschieden kippt eine Spalte an der Schwelle: in einem Bild zu, im naechsten offen. Das flimmert staerker, als es die offene Spalte je tat.
    Deshalb erst zeitlich schliessen (Luecken bis 2 * zu Bilder gehen zu), dann oeffnen (Fuellungen, die keine 2 * auf + 1 Bilder halten, fallen weg:
    lieber bleibt ein Riss ein paar Bilder lang offen wie im Rohschnitt, als dass er kurz zu- und wieder aufspringt).
    Die Dauer zaehlt in einem Umkreis von `nah` Pixeln, nicht am einzelnen Pixel: Ein Spalt, der in jedem Bild gefuellt ist, aber ein paar Pixel
    wandert oder zittert, behaelt seine Fuellung in der Form des jeweiligen Bildes (sonst blieben von schmalen Spalten nur Kruemel stehen).
    Am Anfang und Ende des Schnitts zaehlt nur, was der Schnitt selbst zeigt: Eine Fuellung, die dort keine 2 * auf + 1 Bilder haelt, faellt weg,
    statt fuer zwei, drei Bilder aufzublitzen. Gefuellt wird nur, wo das einzelne Bild es zulaesst (nah an Haar und Koerper).
    A = Deckung je Bild vor dem Fuellen. Damit bleibt eine kurze Fuellung stehen, wo sie einen Aussetzer der Freistellung flickt: Die Stelle
    deckt kurz davor und kurz danach samt ihrem Umkreis von `fest` Pixeln (Luecke bis 2 * zu Bilder), nur dazwischen faellt sie aus. Ohne die
    Fuellung blitzt dort das Zimmer auf. Der Umkreis trennt den Aussetzer vom Spalt, der wandert: Liegt davor und danach ein offener Spalt in
    der Naehe, ist es derselbe Spalt ein Stueck weiter, und fuer ihn gilt die Dauer oben."""
    if all(w is None for w in W): return list(W)
    form = next(w for w in W if w is not None).shape
    Z0 = np.stack([np.zeros(form, np.uint8) if w is None else (w * 255 + .5).astype(np.uint8) for w in W])
    Z = _zeitform(Z0, zu, np.max, np.min); k = el(2 * nah + 1)
    Z = np.minimum(Z, _zeitform(np.stack([cv2.dilate(z, k) for z in Z]) if nah else Z, auf, np.min, np.max, rand=False))
    if A is not None: Z = np.maximum(Z, np.minimum(Z0, _zeitform(np.stack([cv2.erode((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8), el(2 * fest + 1)) for a in A]), zu, np.max, np.min)))
    aus = []
    for z, d in zip(Z, D):
        m = None if d is None else np.minimum(z.astype(np.float32) / 255, d)
        aus.append(m if m is not None and m.max() > .02 else None)
    return aus

def schliesse(a, sp):
    """Deckung mit den (beruhigten) Spalten. Gibt Deckung und Fuellung zurueck. Hier wird nichts mehr je Bild entschieden:
    Die Inseln im Spalt (heller Fingernagel) stecken schon in der Fuellung aus spalt() und sind mit ihr ueber die Zeit beruhigt."""
    return np.maximum(a, sp).astype(np.float32), sp

DINGE = ((424, 900, 440, 941),)      # kleine dunkle Gegenstaende, die fest im Raum stehen (Quellpixel): der schwarze Knopf mit Stiel am Sofa
_Y = np.array([.114, .587, .299], np.float32)

def _ding(g, raum, gueltig, x0, y0, x1, y1):
    """Ausschnitt um ein Ding: sein Umriss in der leeren Platte, das Bild dort, und wie frei sein Kopf steht (Anteil des Rings um den Kopf, der hell ist)."""
    ys, xs = slice(max(0, y0 - 10), y1 + 10), slice(max(0, x0 - 10), x1 + 10)
    K = ((raum[ys, xs] @ _Y < 70) & gueltig[ys, xs]).astype(np.uint8); t = g[ys, xs]; lum = t @ _Y
    um = ~(cv2.dilate(K, el(5)) > 0); hell = lum > 75
    kopf = (cv2.dilate(cv2.morphologyEx(K, cv2.MORPH_OPEN, el(9)), el(13)) > 0) & um                # Band um den dicken Teil (Kopf), ohne den duennen Stiel: in der leeren Platte helle Wand
    return ys, xs, K, t, lum, um, hell, float((hell & kopf).sum() / max(1, kopf.sum()))

def ring(f, raum, gueltig):
    """Je Ding: Anteil des Rings um seinen Kopf, der im Bild hell ist. 1 = es steht frei vor der Wand (auch wenn helles Haar darueber weht),
    um 0,4 = die dunkle Schuerze liegt an ihm. Gemessen ueber alle Schnitte: frei 100 %, Schuerze am Knopf 33 bis 50 %."""
    g = cv2.GaussianBlur(f.astype(np.float32), (0, 0), 1.0)
    return [_ding(g, raum, gueltig, *d)[-1] for d in DINGE]

def gewicht(G, frei=(.6, .7), halb=2):
    """Aus den Messungen von ring() ueber einen ganzen Schnitt wird je Bild das Gewicht, mit dem ein Ding zum Raum zaehlt.
    Es zaehlt nur zum Raum, wo es `halb` Bilder davor und danach frei steht (am Schnittrand zaehlt, was der Schnitt zeigt): Schiebt sich die
    Schuerze fuer zwei, drei Bilder davor oder gibt sie den Knopf nur kurz frei, schaltet nichts um. Der Wechsel selbst laeuft ueber zwei Bilder."""
    W = glatt(np.asarray(G, np.float32).reshape(len(G), -1), *frei); n = len(W)
    M = np.stack([W[max(0, i - halb):i + halb + 1].min(0) for i in range(n)]); P = np.pad(M, ((1, 1), (0, 0)), mode='edge')
    return .25 * P[:-2] + .5 * P[1:-1] + .25 * P[2:]

def dinge(f, a, raum, gueltig, w=None, frei=(.6, .7)):
    """Der schwarze Knopf am Sofa steht fest im Raum. Liegt Haar oder Stoff daneben, nimmt die Freistellung ihn mit: Dann steht er scharf im
    Motiv und ein paar Bilder spaeter wieder unscharf im Raum, ein Punkt, der an der Haarkante flackert. Er zaehlt zum Raum, soweit er frei
    steht (ring). Liegt die dunkle Schuerze an ihm, bleibt alles stehen: Dunkel auf Dunkel faellt nicht auf, und so bleibt der Rand der
    Schuerze ueber den ganzen Schnitt ruhig.
    w = Gewicht je Ding fuer dieses Bild aus gewicht() (ueber den Schnitt beruhigt); ohne w entscheidet das Bild allein (einzelne Bilder fuer Proben).
    Weg faellt nur, was warm-schwarz ist wie der Knopf (nicht dunkelblau wie die Schuerze), im Umriss des Knopfs der leeren Platte liegt (plus
    3 Pixel) und helle Wand neben sich hat. Verdeckt Haar den Knopf, ist dort nichts schwarz und nichts faellt weg."""
    g = cv2.GaussianBlur(f.astype(np.float32), (0, 0), 1.0)
    for i, d in enumerate(DINGE):
        ys, xs, K, t, lum, um, hell, anteil = _ding(g, raum, gueltig, *d); nah = cv2.dilate(K, el(7)) > 0
        wi = float(glatt(np.float32(anteil), *frei)) if w is None else float(w[i])
        if wi <= 0: continue
        wand = hell & (cv2.dilate(K, el(13)) > 0) & um                                              # helle Stellen im Band um Kopf und Stiel
        dunkel = lum < (max(62., .6 * float(np.median(lum[wand]))) if wand.any() else 62.)
        rg = t[..., 2] - t[..., 1]; schwarz = dunkel & (rg > -10) & (rg < 24) & (t[..., 0] - t[..., 2] < 9)
        kern = schwarz & nah & (cv2.dilate(wand.astype(np.uint8), el(19)) > 0)
        if not kern.any(): continue
        kern = (cv2.morphologyEx(kern.astype(np.uint8), cv2.MORPH_CLOSE, el(5)) > 0) & dunkel & nah   # Sprenkel im Knopf (bunte Pixel der Kompression) mitnehmen
        a = a.copy(); a[ys, xs] *= 1 - wi * glatt(cv2.GaussianBlur(cv2.dilate(kern.astype(np.uint8), el(5)).astype(np.float32), (0, 0), 1.0), .2, .65)
    return a

def loecher(a, lum, gross=260):
    """Kleine, ganz von dunklem Stoff umschlossene Loecher sind Fehler der Freistellung (Haare vor dem Aermel, Falten): zu."""
    n, lab, st, _ = cv2.connectedComponentsWithStats((a < .5).astype(np.uint8), connectivity=4); z = np.zeros(a.shape, np.uint8)
    for i in range(1, n):
        x, y, b, h, ar = st[i]
        if not 3 < ar < gross: continue
        y0, y1, x0, x1 = max(0, y - 8), y + h + 8, max(0, x - 8), x + b + 8; q = (lab[y0:y1, x0:x1] == i).astype(np.uint8); ring = (cv2.dilate(q, el(13)) > 0) & (cv2.dilate(q, el(5)) == 0)
        if (lum[y0:y1, x0:x1][ring] < 78).mean() > .72 or ar < 60 and lum[y0:y1, x0:x1][q > 0].mean() < 125: z[y0:y1, x0:x1] |= q
    return np.maximum(a, glatt(cv2.GaussianBlur(cv2.dilate(z, el(7)).astype(np.float32), (0, 0), 1.2), .2, .6)).astype(np.float32) if z.any() else a

def weg(f, a, haar, frei, c, k=0):
    """Reste entfernen. Weitere Felder je Schnitt, [x0,y0,x1,y1,von,bis,wert] in Quellpixeln und Bildern des Schnitts (von, bis, wert duerfen fehlen):
    "stoff" = verwischter schwarzer Aermel: Dunkles wird voll deckend, Haut bleibt, alles andere faellt weg. Wert: Luecken bis zu dieser Breite schliessen.
    "hell"  = Luecke zum Zimmer: alles, was heller ist als wert (66 = heller als schwarzer Stoff), faellt weg.   "weg" = faellt ganz weg.   "fest" = immer deckend (Logo auf der Schuerze).
    "schutz" = hier sucht die Automatik keine Reste (einzelne Haare oder Lichtflecken auf dem Aermel)."""
    r = reste(f, a, haar, frei.zone, c.get('zwickel', ())); g = cv2.GaussianBlur(f.astype(np.float32), (0, 0), 1.6); lum = g @ np.array([.114, .587, .299], np.float32)
    felder = lambda name, wert=0: [(slice(y0, y1), slice(x0, x1), z[2] if len(z) > 2 else wert) for x0, y0, x1, y1, *z in c.get(name, ()) if not z or z[0] <= k <= z[1]]
    kein = (cv2.dilate(haar, el(3)) < 90).astype(np.uint8)
    for ys, xs, _ in felder('schutz'): r[ys, xs] = 0
    for ys, xs, w in felder('hell', 66): r[ys, xs] |= (lum[ys, xs] > w).astype(np.uint8) & kein[ys, xs]
    for ys, xs, _ in felder('weg'): r[ys, xs] |= kein[ys, xs]
    if r.any(): a = (a * (1 - glatt(cv2.GaussianBlur(cv2.dilate(r, el(7)).astype(np.float32), (0, 0), 1.3), .2, .7))).astype(np.float32)
    for ys, xs, zu in felder('stoff', 9):
        m = np.zeros(a.shape, np.uint8); m[ys, xs] = 1; w = cv2.GaussianBlur(m.astype(np.float32), (0, 0), 2.5); m = cv2.dilate(m, np.ones((41, 41), np.uint8))      # breiter rechnen, weich einblenden: keine Kante am Feldrand
        haut = glatt(cv2.GaussianBlur(cv2.morphologyEx(((g[..., 2] - g[..., 1] > 19) & (lum > 55)).astype(np.uint8), cv2.MORPH_OPEN, el(5)).astype(np.float32), (0, 0), 1.2), .3, .7)
        z = cv2.morphologyEx(((m > 0) & ((lum < 74) | (haut > .5) & (a > .5))).astype(np.uint8), cv2.MORPH_OPEN, el(7)) | (haar > 90).astype(np.uint8)      # Haar zaehlt mit, sonst bleibt an der Haarkante ein heller Spalt
        z = cv2.morphologyEx(z, cv2.MORPH_CLOSE, el(zu)) & m
        voll = np.maximum(glatt(cv2.GaussianBlur(z.astype(np.float32), (0, 0), 1.5), .25, .75), a * haut)
        a = np.where(haar < 90, a * (1 - w) + voll * w, a).astype(np.float32)
    for ys, xs, _ in felder('fest'):
        m = np.zeros(a.shape, np.float32); m[ys, xs] = 1; a = np.maximum(a, glatt(cv2.GaussianBlur(m, (0, 0), 3), .5, .9)).astype(np.float32)
    return loecher(a, lum)
