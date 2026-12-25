"""Zimmerreste in Armbeugen: kleine helle Flecken, die weder Haut, Haar noch Kleidung sind.
Kalt (Fell, Sideboard): grau bis blau, faellt am linken und rechten Rand immer weg, dazwischen nur, wenn der Fleck an schon entfernten Raum grenzt (sonst waere es Logo oder Schnalle).
Steht ein kalter Fleck allein im Motiv (grenzt nicht an entfernten Raum), bleibt er stehen, wenn er dunkel ist und direkt an der Haarmaske liegt
(Straehnen vor Aermel oder Montur), wenn er roetlich ist (Fingerkuppe, Niete), wenn Haut neben ihm liegt (Fingernagel, Glanz auf dem Ring) oder
wenn er winzig ist (Fussel auf dem Stoff): ein Loch im Motiv faellt mehr auf als ein stehen gebliebener Rest.
Beige (Wand, Tuer): sieht aus wie Haut im Fensterlicht, deshalb nur in den Feldern "zwickel": [[x0,y0,x1,y1], ...] des Schnitts und nur als kleiner Fleck ohne Kontakt zur Haut.
Sichere Haut (Frei.eigen) bleibt in beiden Faellen stehen, samt drei Pixeln Rand: Der Uebergang von Haut zu schwarzem Aermel ist dort grau und saehe
sonst aus wie ein Zimmerrest, ein heller Halbmond am Ellbogen. Sicheres Haar bleibt vor kalten Flecken stehen. In den Feldern fuer Beige gilt eine
Ausnahme: "Haut", die ganz in einem Rest liegt, ist die Wand im Widerschein des Arms und geht mit."""
import cv2, numpy as np
el = lambda k: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (k, k))
glatt = lambda x, a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
_T = np.linspace(0, 1, 1025).astype(np.float32); _VOR = lambda y: np.interp(y, glatt(glatt(_T, .07, .93), .12, .88), _T)      # Deckung so vorgeben, dass nach build.freistellung (schaerft Kanten zweimal) genau y herauskommt

def reste(f, a, haar, zone, felder=(), haut=None, blau=None):
    """f Bild, a Deckkraft 0..1, haar Maske 0..255, haut und blau = wo sicher Haut oder Haar steht (Frei.eigen). Gibt die Maske der Reste zurueck (0/1)."""
    g = cv2.GaussianBlur(f.astype(np.float32), (0, 0), 1.6); lum = g @ np.array([.114, .587, .299], np.float32); rot = g[..., 2] - g[..., 1]
    hell = (a > .25) & (lum > 72) & (cv2.dilate(haar, el(9)) < 70); warm = (rot > 24) & (lum > 60); leer = np.zeros(a.shape, bool); haut, blau = (leer if x is None else x for x in (haut, blau))
    magenta = np.log((g[..., 2] + 2) * (g[..., 0] + 2) / (g[..., 1] + 2) ** 2)                      # Haut liegt hier um +0,14, die beige Tuer um -0,11
    arm = cv2.morphologyEx(((magenta > .04) & (rot > 16) & (lum > 45)).astype(np.uint8), cv2.MORPH_OPEN, el(5)); motiv = (cv2.dilate(arm, el(7)) > 0) | haut      # Haut samt ihrem weichen Rand
    farbe = cv2.cvtColor(g / 255, cv2.COLOR_BGR2LAB); fern = cv2.distanceTransform((haar < 128).astype(np.uint8), cv2.DIST_L2, 3)      # Abstand zur Haarmaske
    feld = np.zeros(a.shape, np.uint8)
    for x0, y0, x1, y1 in felder: feld[y0:y1, x0:x1] = 1
    def suche(art, maske):
        aus = np.zeros(a.shape, np.uint8); n, lab, st, mi = cv2.connectedComponentsWithStats(cv2.morphologyEx(maske.astype(np.uint8), cv2.MORPH_OPEN, el(3)), connectivity=8)
        for i in range(1, n):
            x, y, b, h, ar = st[i]
            if ar < 24 or (art == 'beige' and ar > 2600): continue
            z = (slice(max(0, y - 8), y + h + 8), slice(max(0, x - 8), x + b + 8)); q = (lab[z] == i).astype(np.uint8); ring = (cv2.dilate(q, el(9)) > 0) & (q == 0); drin = q > 0
            weg, hr = (a[z][ring] < .3).mean(), warm[z][ring].mean(); L, A = (float(np.median(farbe[z][..., j][drin])) for j in (0, 1))
            if art == 'kalt':
                ok = hr < .35 and (mi[i][0] < 128 or (mi[i][0] > 424 and mi[i][1] > 790) or weg > .2)      # rechts oben haengt der Schuerzentraeger im Licht
                if ok and weg <= .2:                              # der Fleck steht allein im Motiv. Gesichtet an 566 Flecken aus allen Schnitten:
                    if fern[z][drin].min() <= 8 and L < 55: ok = False                  # dunkel und direkt an der Haarmaske: Straehnen vor Aermel oder Montur, kein Zimmer
                    elif A >= 6: ok = False                                             # roetlich: Fingerkuppe, Niete auf dem Lederriemen
                    elif ar < 90 or arm[z][(cv2.dilate(q, el(17)) > 0) & (q == 0)].mean() > .12: ok = False      # Fussel auf dem Stoff; Fingernagel, Glanz auf dem Ring
            else: ok = hr < .3 and not (A > 8.3 and hr > .15 and np.median(magenta[z][drin]) > .17)          # Ellenbogen und Lederriemen ragen in die Felder: selbst hautfarben und an Haut
            if ok: aus[z] |= q
        return aus
    kalt = hell & zone & (rot < 9) & ~motiv; k = suche('kalt', kalt)
    if (k & blau).any(): k &= suche('kalt', kalt & ~blau)                                           # sicheres Haar bleibt. Weg faellt der Rest des Flecks nur, wenn er mit und ohne dieses Haar nach Zimmer aussieht
    r = suche('beige', hell & (feld > 0) & (rot < 38)); n, lab, st, _ = cv2.connectedComponentsWithStats(haut.astype(np.uint8), connectivity=8); drin = np.bincount(lab[r > 0], minlength=n)
    arme = np.array([i > 0 and drin[i] < .5 * st[i, 4] for i in range(n)])[lab]                      # "Haut", die ganz in einem beigen Rest liegt, ist Raum im Widerschein des Arms
    nah = lambda x: (cv2.dilate(x.astype(np.uint8), el(7)) == 0).astype(np.uint8)                   # weg() nimmt noch 3 Pixel Rand dazu: genau bis an den Arm
    aus = k & nah(haut) | r & nah(arme)
    return aus

def spalt(f, a, haar, raum=None, gueltig=None, breit=16, zu=.75):
    """Schmale Spalten zwischen Haarteil und Hand oder Aermel: Die Haarmaske endet oft ein paar Pixel vor der Hand, die Freistellung haelt den
    Streifen dazwischen fuer Zimmer. Ein Spalt ist, was auf einem hoechstens `breit` Pixel langen Weg zwischen Haar und Koerper liegt. Er geht nur
    als Ganzes zu (keine gesprenkelten Raender), und nur, wenn er weitgehend von Deckendem umschlossen ist (Anteil `zu`: ein Riss, keine Bucht),
    und dem leeren Zimmer (raum, wo gueltig) nicht gleicht. Pixel in den Farben des Zimmers (beige Wand, blaues Fell und Sideboard) zaehlen nicht
    zum Spalt. Zu gehen sie nur als kleine Insel darin (naechster Satz) oder als ein, zwei Pixel weicher Rand der Fuellung.
    Ob im Spalt Haar oder Hand steht, ist fuer die Deckung gleich. Kleine offene Inseln gleich welcher Farbe, die an eine Fuellung grenzen, gehen
    mit zu: Ein heller Fingernagel gleicht der Wand, liegt aber mitten im Spalt.
    Gibt zwei weiche Masken zurueck (0..1 oder None): die Spalten, die dieses Bild schliesst, und wo dieses Bild ueberhaupt eine Fuellung zulaesst.
    Die zweite braucht ruhig(), das die Entscheidung ueber die Zeit beruhigt. Sie haengt an der Lage (nah an Haar und Koerper), nicht an der Farbe
    im einzelnen Bild: Sonst kippt die Fuellung dort, wo die rohe Deckung um die Schwelle schwankt, von Bild zu Bild. Wo das Bild selbst eine
    Fuellung hat, laesst sie sie immer zu."""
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
    Fuellung blitzt dort das Zimmer auf. Der Umkreis trennt den Aussetzer vom Spalt, der langsam wandert: Liegt davor und danach ein offener
    Spalt in der Naehe, ist es derselbe Spalt ein Stueck weiter, und fuer ihn gilt die Dauer oben. Grenzen: Springt ein Spalt mehr als vier, fuenf
    Pixel je Bild weiter, sieht er aus wie ein Aussetzer und wird je Bild entschieden. Und in den ersten und letzten 2 * zu Bildern eines Schnitts
    fehlt das Davor oder Danach, dort bleibt ein Aussetzer offen."""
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
    Die Inseln im Spalt (heller Fingernagel) stecken schon in der Fuellung aus spalt() und sind mit ihr ueber die Zeit beruhigt. Nimmt ruhig() am
    Rand einer Insel etwas weg, bleibt dort fuer ein, zwei Bilder eine schmale Sichel offen."""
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

def haerchen(f, a, frei, ohren=(), feld=None, oben=45, tief=120, weit=30):
    """Andreas eigene feine Haare, die ueber dem Scheitel abstehen. Die Freistellung (RobustVideoMatting) kennt sie nicht: Uebrig blieben lose Striche, die ueber dem Kopf
    schweben. Die Kamera steht still und der leere Raum ist bekannt, also laesst sich je Bildpunkt messen, wie viel vom Licht der Wand ein dunkles Haar davor wegnimmt.
    Genau das ist seine Deckung. Gerechnet wird nur ueber und neben dem Scheitel (oben = so weit darueber, tief = so weit darunter, weit = Abstand zum festen Haar, alles Quellpixel) und
    nur, wo Wand und schwarzes Haar zusammen das Bild erklaeren: Haarteil, Hand und Haut haben eine andere Farbe und bleiben, wie sie sind. Ohrringe sind ausgespart.
    feld = "haerchen" des Schnitts: ein von Hand gezeigtes Haar, das auch zaehlt, wo es in der Unschaerfe den Halt am Kopf verliert.
    Gibt (Deckung, Aufschlag aufs Bild) zurueck: Unter der Deckung steht dort die Haarfarbe ohne das Beige der Wand. Es kommt nichts dazu, was nicht gefilmt ist."""
    F = f.astype(np.float32); lum = F @ _Y; dunkel = ((a > .5) & (lum < 62) & (F.max(2) - F.min(2) < 34)).astype(np.uint8); dunkel[600:] = 0      # darunter liegt schwarze Kleidung
    n, l, st, _ = cv2.connectedComponentsWithStats(cv2.morphologyEx(dunkel, cv2.MORPH_OPEN, el(9))); gut = [k for k in range(1, n) if st[k, 4] > 1200 and st[k, 1] < 470 and st[k, 0] + st[k, 2] < f.shape[1] - 3]      # ein Aermel kommt vom Bildrand, der Kopf nie: Rechts zaehlt so ein Fleck gar nicht, links nur, wenn es keinen anderen gibt
    if not gut: return a, None
    k = max(gut, key=lambda k: (st[k, 0] > 3, st[k, 4])); kopf = (l == k); y0 = int(st[k, 1]); zone = cv2.dilate(kopf.astype(np.uint8), el(2 * weit + 1)).astype(np.float32); zone[:max(y0 - oben, 0)] = 0; zone[y0 + tief:] = 0
    for x, y, *_ in ohren: cv2.circle(zone, (round(x), round(y)), 16, 0, -1)
    zone = cv2.GaussianBlur(zone, (0, 0), 4); zone = (zone if feld is None else np.maximum(zone, feld)) * cv2.erode(frei.v.astype(np.uint8), el(3)); G = frei.p * frei.abgleich(F, (a * 255).astype(np.uint8)); hell = G @ _Y; schwarz = float(np.percentile(lum[kopf], 20))
    d = np.clip((hell - lum) / np.maximum(hell - schwarz, 30), 0, 1); rest = np.abs(F - G - d[..., None] * (schwarz - G)).max(2); echt = zone * (1 - glatt(cv2.GaussianBlur(rest, (0, 0), .7), 14, 26)) * glatt(hell, 60, 90)
    h = glatt(d, .16, .72) * echt; fest = cv2.dilate(cv2.morphologyEx((a > .5).astype(np.uint8), cv2.MORPH_OPEN, el(9)), el(5)).astype(np.float32)      # unter .16 liegt nur der Schleier, den der Handyfilm um dunkle Kanten legt
    _, l = cv2.connectedComponents((np.maximum(a, h) > .12).astype(np.uint8)); an = np.isin(l, np.unique(l[kopf])); h = h * (an if feld is None else np.maximum(an, feld))      # nur was am Kopf haengt, keine Kruemel daneben
    lose = echt * (1 - cv2.GaussianBlur(fest, (0, 0), 1)); s = lose * glatt(h, .02, .2) * (1 - glatt(cv2.GaussianBlur(a, (0, 0), .8), .15, .6))      # Was die Freistellung schon kannte, behaelt seine Farbe
    ziel = F * np.minimum(70 / np.maximum(lum, 1), 1)[..., None]                                           # warmer Eigenton der Straehne, nur dunkler: Der Bildpunkt mischt Haar und Wand
    return np.maximum(a, h).astype(np.float32), ((ziel - F) * s[..., None]).astype(np.float32)


def zimmer(F, H, P, M, felder=(), weit=40, eng=8, lose=10):
    """Haarmaske ohne stehendes Zimmer. In schneller Bewegung nimmt die Verfolgung des Haarteils fuer einzelne Bilder Wand, Fell oder Schrank neben
    dem Haar mit. Dort gilt dann der Weissabgleich des Haars: Das weisse Fell wird fuer ein paar Bilder goldbraun und springt danach zurueck.
    Die Kamera steht. Zeigt eine Stelle unter der Haarmaske dasselbe wie im naechsten Bild (hoechstens `weit` Bilder davor oder danach), in dem dort
    weder Haar noch Person liegt, ist es das Zimmer und faellt aus der Haarmaske. Ob es dann im Motiv stehen bleibt, entscheidet die Freistellung.
    F Bilder, H und P Haar- und Personenmaske, M rohe Freistellung (ohne Personenmaske zaehlt sie als Person). Kern: Abstand unter `eng`, von dort
    waechst das Gebiet bis `lose`. Ein Loch im Haar faellt mehr auf als ein Stueck goldene Wand, deshalb zaehlt es nur, wenn es eindeutig ist: Im
    Mittel hoechstens 5 Stufen Abstand und mindestens 1800 Pixel gross oder hoechstens 3 Stufen und mindestens 800 Pixel, immer ohne eigene Zeichnung.
    Graue, verwischte Straehnen vor grauer Wand kommen sonst mit (gesichtet an 780 Gebieten aus allen Schnitten).
    felder = "zimmer" des Schnitts, [x0,y0,x1,y1,von,bis,lose]: gepruefte Stellen. Dort zaehlt jedes Gebiet ab 800 Pixeln, und es waechst bis `lose` des
    Feldes (sonst 12)."""
    n = len(F); form = H[0].shape; B = np.stack([cv2.GaussianBlur(f, (0, 0), 1.6) for f in F]); L = [f.astype(np.float32) @ _Y for f in F]
    K = np.stack([np.clip(l - cv2.GaussianBlur(l, (0, 0), 2.5), -60, 60).astype(np.int8) for l in L]); del L                       # Zeichnung: nur die feinen Unterschiede
    offen = np.stack([(cv2.dilate(h, el(13)) < 60) & (cv2.dilate(m if p is None else p, el(5)) < 90) for h, p, m in zip(H, P, M)])
    D = np.full((n, *form), 255, np.uint8); T = np.full((n, *form), 255, np.uint8)
    for lauf in (range(n), range(n - 1, -1, -1)):                                                   # naechstes frueheres und naechstes spaeteres freies Bild
        rb = np.zeros((*form, 3), np.uint8); rk = np.zeros(form, np.int8); alt = np.full(form, 999, np.int16)
        for k in lauf:
            alt += 1; o = offen[k]; w = (H[k] > 60) & (alt <= weit)
            if w.any():
                d = cv2.absdiff(B[k], rb).max(-1); t = cv2.blur(np.abs(K[k].astype(np.float32) - rk), (9, 9)); besser = w & (d < D[k])
                D[k][besser] = d[besser]; T[k][besser] = np.minimum(t[besser] * 10, 255).astype(np.uint8)
            rb[o] = B[k][o]; rk[o] = K[k][o]; alt[o] = 0
    glatter = lambda x, w: (cv2.GaussianBlur(x.astype(np.float32), (0, 0), w) > .5).astype(np.uint8); Q = []; frei = np.zeros((n, *form), bool)
    for k in range(n):
        for x0, y0, x1, y1, *z in felder:
            if not z or z[0] <= k <= z[1]: frei[k, y0:y1, x0:x1] = True
        h = H[k]; da = (h > 10).astype(np.uint8); q = np.zeros(form, np.uint8); Q.append(q); kern = cv2.morphologyEx(((D[k] < eng) & (T[k] < 30) & (h > 60)).astype(np.uint8), cv2.MORPH_OPEN, el(9))
        if not kern.any(): continue
        def wachse(bis):
            rand = ((D[k] < bis) & (T[k] < 45)).astype(np.uint8) & da; g = kern.copy()
            for _ in range(10): g = cv2.dilate(g, el(5)) & (rand | kern)
            return cv2.morphologyEx(cv2.morphologyEx(g, cv2.MORPH_CLOSE, el(9)) & da, cv2.MORPH_OPEN, el(7))
        g = wachse(lose); teile = [(g, False)]
        for x0, y0, x1, y1, *z in felder:
            if z and not z[0] <= k <= z[1]: continue
            feld = np.zeros(form, np.uint8); feld[y0:y1, x0:x1] = 1; g2 = wachse(z[2] if len(z) > 2 else 12); g = g | g2 & feld; teile.append((g2 & feld, True))
        for teil, geprueft in teile:
            m, lab, st, _ = cv2.connectedComponentsWithStats(teil, connectivity=8)
            for i in range(1, m):
                x, y, b, hh, ar = st[i]
                if ar < (800 if geprueft else 500): continue
                z = (slice(max(0, y - 9), y + hh + 9), slice(max(0, x - 9), x + b + 9)); t = (lab[z] == i).astype(np.uint8); ring = (cv2.dilate(t, el(13)) > 0) & (cv2.dilate(t, el(3)) == 0); drin = t > 0
                if ar < 6000 and (((h[z] > 128) & (g[z] == 0))[ring].mean() if ring.any() else 1.) > .85: continue      # ganz im Haar: Blick zwischen zwei Straehnen, bleibt
                if not geprueft:
                    ab = float(np.median(D[k][z][drin]))
                    if np.percentile(T[k][z][drin], 80) > 14 or not (ab <= 5 and ar >= 1800 or ab <= 3 and ar >= 800): continue
                q[z] |= t
        if not q.any(): continue
        q[:] = glatter(q, 5)      # die Grenze folgt sonst dem Rauschen und wird klumpig
        m, lab, st, _ = cv2.connectedComponentsWithStats(1 - q, connectivity=4); q |= np.isin(lab, [i for i in range(1, m) if st[i, 4] < 400]).astype(np.uint8)      # Tupfen darin
        rest = ((h > 60) & (q == 0)).astype(np.uint8); m, lab, st, _ = cv2.connectedComponentsWithStats(rest, connectivity=8); insel = np.isin(lab, [i for i in range(1, m) if st[i, 4] < 700]).astype(np.uint8)      # abgetrennte Fetzen der Haarmaske
        schmal = lambda w: rest & (cv2.dilate(cv2.morphologyEx(rest, cv2.MORPH_OPEN, el(w)), el(5)) == 0).astype(np.uint8)
        q0 = q.copy(); q |= (schmal(11) | insel) & cv2.dilate(q0, el(15))      # duenner Saum zwischen Zimmer und Schuerze
        m, lab, st, _ = cv2.connectedComponentsWithStats(schmal(25) & cv2.dilate(q0, el(37)) & (q == 0).astype(np.uint8), connectivity=8)      # breiterer Saum: dort lag das Zimmer nie frei. Nur, wenn er aussieht wie das Zimmer daneben
        for i in range(1, m):
            x, y, b, hh, ar = st[i]
            if ar < 40: continue
            z = (slice(max(0, y - 14), y + hh + 14), slice(max(0, x - 14), x + b + 14)); t = lab[z] == i; an = (cv2.dilate(t.astype(np.uint8), el(27)) > 0) & (q0[z] > 0)
            if an.sum() < 60: continue
            u = B[k][z].astype(np.float32); f1, f2 = np.median(u[t], 0), np.median(u[an], 0)
            if np.abs(f1 - f2).max() <= 9 and abs((f1[0] - f1[2]) - (f2[0] - f2[2])) <= 5 and np.percentile(np.abs(K[k][z][t]), 80) <= 5: q[z] |= t.astype(np.uint8)
    W = [q.copy() for q in Q]                        # Was einmal als Zimmer erkannt ist, bleibt es, solange die Stelle dasselbe zeigt. Sonst springt die Farbe von Bild zu Bild
    for lauf in (range(n), range(n - 1, -1, -1)):
        da = np.zeros(form, bool); rb = np.zeros((*form, 3), np.uint8); rk = np.zeros(form, np.int8)
        for k in lauf:
            neu = Q[k] > 0
            if da.any():
                da &= (cv2.absdiff(B[k], rb).max(-1) < eng) & (cv2.blur(np.abs(K[k].astype(np.float32) - rk), (9, 9)) < 3) & (H[k] > 60)
                da = cv2.morphologyEx(da.astype(np.uint8), cv2.MORPH_OPEN, el(9)) > 0; W[k] |= da.astype(np.uint8)
            rb[neu] = B[k][neu]; rk[neu] = K[k][neu]; da |= neu
    aus = []
    for k in range(n):
        h, q, sicher = H[k], W[k], Q[k]
        m, lab, st, _ = cv2.connectedComponentsWithStats(q, connectivity=8)
        for i in range(1, m):                        # Mitgenommenes zaehlt nur als groessere Flaeche am Rand, nicht als Tupfen im Haar
            t = lab == i
            if (sicher[t] > 0).mean() > .5 or frei[k][t].mean() > .5: continue
            u = np.pad(t.astype(np.uint8), 8); ring = (cv2.dilate(u, el(13)) > 0) & (cv2.dilate(u, el(3)) == 0)      # der Bildrand gilt als offen
            if st[i, 4] < 800 or np.pad((h > 128) & (q == 0), 8)[ring].mean() > .85: q[t] = sicher[t]
        if not q.any(): aus.append(h); continue
        q = glatter(q, 2) | cv2.erode(q, el(3))
        aus.append((h * (1 - np.clip(cv2.GaussianBlur(cv2.dilate(q, el(3)).astype(np.float32), (0, 0), 2) * 1.4 - .2, 0, 1))).astype(np.uint8))
    return aus

def loecher(a, lum, gross=260):
    """Kleine, ganz von dunklem Stoff umschlossene Loecher sind Fehler der Freistellung (Haare vor dem Aermel, Falten): zu."""
    n, lab, st, _ = cv2.connectedComponentsWithStats((a < .5).astype(np.uint8), connectivity=4); z = np.zeros(a.shape, np.uint8)
    for i in range(1, n):
        x, y, b, h, ar = st[i]
        if not 3 < ar < gross: continue
        y0, y1, x0, x1 = max(0, y - 8), y + h + 8, max(0, x - 8), x + b + 8; q = (lab[y0:y1, x0:x1] == i).astype(np.uint8); ring = (cv2.dilate(q, el(13)) > 0) & (cv2.dilate(q, el(5)) == 0)
        if (lum[y0:y1, x0:x1][ring] < 78).mean() > .72 or ar < 60 and lum[y0:y1, x0:x1][q > 0].mean() < 125: z[y0:y1, x0:x1] |= q
    return np.maximum(a, glatt(cv2.GaussianBlur(cv2.dilate(z, el(7)).astype(np.float32), (0, 0), 1.2), .2, .6)).astype(np.float32) if z.any() else a

def schwarzer_stoff(F, G, frei, roh):
    """Wo Aermel und Schuerze sicher stehen, mindestens so deckend wie die rohe Freistellung (roh). Die Regeln nehmen um jeden Zimmerrest einen Rand mit.
    Neben einer hellen Luecke zwischen Arm und Koerper waren das vier bis acht Pixel Stoff: Die Luecke bekam eine wellige Kante und eine runde Spitze.
    Schwarz vor hellem Raum ist eindeutig (Frei.schwarz), und die Kante selbst trifft die rohe Freistellung. Einzelne dunkle Tupfen zaehlen nicht."""
    n, lab, st, _ = cv2.connectedComponentsWithStats((frei.schwarz(F, G) & (roh > .5)).astype(np.uint8), connectivity=8); gross = st[:, 4] > 200; gross[0] = False
    return np.minimum(roh, glatt(cv2.GaussianBlur(cv2.dilate(gross[lab].astype(np.uint8), el(7)).astype(np.float32), (0, 0), 1.0), .3, .7)).astype(np.float32)

def _weiter(frei, weit=45):
    """Der leere Raum, ein Stueck ueber den je gesehenen Rand hinaus fortgesetzt, Farbe aus der Umgebung: Zwischen zwei bekannten Stuecken Wand klemmt sonst eine
    schmale Tasche, in der die Mischung nicht aufzuloesen ist, und genau dort bleibt eine harte Zacke im weichen Haar stehen. Gibt (wo, Farbe) zurueck."""
    if not hasattr(frei, 'w'):
        w = frei.v.astype(np.float32); p = frei.p * w[..., None]
        for s in (4, 12, 36):
            nb, nw = cv2.GaussianBlur(p, (0, 0), s), cv2.GaussianBlur(w, (0, 0), s); neu = (w < .5) & (nw > .04); p[neu] = nb[neu] / nw[neu][:, None]; w[neu] = 1
        frei.w = (w > .5) & (cv2.distanceTransform((~frei.v).astype(np.uint8), cv2.DIST_L2, 5) <= weit), p
    return frei.w

def schwung(f, a, haar, frei, v, felder=(), k=0):
    """Schwingendes Haar verwischt im Film: An den Spitzen und zwischen den aeusseren Straehnen sieht man Haar und Wand zugleich. Eine Maske kennt dort nur
    Haar oder nicht Haar und schneidet eine braune Schaufel aus. Weil die Kamera steht, ist der leere Raum dahinter bekannt, und die Mischung laesst sich
    aufloesen: Bild = Anteil * Haar + (1 - Anteil) * Raum. Der Anteil wird zur Deckung, der Raum wird aus der Farbe herausgerechnet. Haar ist die Haarfarbe
    aus dem Inneren daneben, es kommt nichts dazu, was nicht gefilmt ist. v = Tempo je Stelle (Umzug.tempo, halbe Groesse): Gerechnet wird nur, wo das Haar
    schnell ist, und nur so tief ins Haar hinein, wie es sich bewegt. Ruhiges Haar behaelt seine Kante. Sehen Haar und Raum gleich aus, sagt die Mischung
    nichts: Dort laeuft nur der Umriss aus. Ein Feld "auslauf" (letzte Zahl = Breite in Quellpixeln) sagt von Hand, wie weit, wo der Fluss das Tempo nicht findet.
    Breite 0 schaltet die Regel dort ab: eine schnelle Hand unter der Haarmaske, deren Hautton dem braunen Blatt dahinter gleicht. Eine negative Breite schaltet
    nur das Entmischen ab, der Umriss laeuft weiter aus: Haar im Schatten vor gleich heller Wand saehe sonst wie Glas aus. War der Raum hinter dem
    Haar nie zu sehen, laesst er sich nicht herausrechnen, dann laeuft im Feld nur der Umriss aus.
    Gibt (Deckung, Zuschlag auf das Bild) zurueck; Zuschlag None = nichts zu tun."""
    z = [q for q in felder if q[4] <= k <= q[5]]
    if haar is None or (v is None and not z): return a, None
    raum, leer = _weiter(frei); H, W = a.shape; h = (haar > 127).astype(np.uint8); V = np.zeros(a.shape, np.float32)
    if z and not raum.all():                                                                                          # im Feld, aber hinter dem Haar ist der leere Raum nie zu sehen gewesen: Herausrechnen geht nicht, der Umriss laeuft trotzdem aus
        B = np.zeros(a.shape, np.float32)
        for x0, y0, x1, y1, _, _, b in z: B[y0:y1, x0:x1] = np.maximum(B[y0:y1, x0:x1], b)
        u = cv2.GaussianBlur(((B > 0) & ~raum & (cv2.dilate(haar, el(5)) > 90)).astype(np.float32), (0, 0), 2)
        a = (a * _VOR(1 - u * (1 - np.clip(cv2.distanceTransform((a > .5).astype(np.uint8), cv2.DIST_L2, 5) / np.maximum(B, 1), 0, 1)))).astype(np.float32)
    if v is not None:
        hs = cv2.erode(cv2.resize(h, (v.shape[1], v.shape[0]), interpolation=cv2.INTER_NEAREST), el(5)).astype(np.float32); n = cv2.GaussianBlur(hs, (0, 0), 6)
        V = cv2.resize(np.where(n > .02, cv2.GaussianBlur(v * hs, (0, 0), 6) / np.maximum(n, .02), 0), (W, H), interpolation=cv2.INTER_LINEAR)
    if z:
        B = np.zeros(a.shape, np.float32)
        for x0, y0, x1, y1, _, _, b in z: B[y0:y1, x0:x1] = np.maximum(B[y0:y1, x0:x1], 2 * b)
        V = np.maximum(V, cv2.GaussianBlur(B, (0, 0), 12))
    schnell = glatt(V, 5, 15)
    if schnell.max() < .05: return a, None
    F = f.astype(np.float32); G = frei.abgleich(F, (a * 255).astype(np.uint8)); P = leer * G; haut = np.where(frei.v, frei.eigen(F, frei.verhaeltnis(F, G))[0], frei.haut(F, .15, 20))
    _, lab, st, _ = cv2.connectedComponentsWithStats((frei.schwarz(F, G) | haut).astype(np.uint8), connectivity=8); gross = st[:, 4] > 150; gross[0] = False
    nah = (cv2.dilate(haar, el(25)) > 90) & (cv2.dilate(gross[lab].astype(np.uint8), el(5)) == 0)                       # Kleidung und Haut behalten ihre Kante
    d = cv2.distanceTransform(1 - ((a < .5) & raum).astype(np.uint8), cv2.DIST_L2, 5); weit = np.clip(1.8 * V, 12, 64)
    w = schnell * (1 - glatt(d, .6 * weit, weit)) * cv2.GaussianBlur((nah & raum).astype(np.float32), (0, 0), 1.2)
    for x0, y0, x1, y1, _, _, b in z:                                                                                   # Breite 0: hier laeuft nichts aus
        if b == 0: aus = np.zeros(a.shape, np.float32); aus[y0:y1, x0:x1] = 1; w = w * (1 - cv2.GaussianBlur(aus, (0, 0), 3))
    if w.max() < .05: return a, None
    kern = (cv2.erode(h, el(29)) * (d > np.minimum(.8 * V, 40)) * nah).astype(np.float32); mittel = lambda s: (cv2.GaussianBlur(F * kern[..., None], (0, 0), s), cv2.GaussianBlur(kern, (0, 0), s)[..., None])
    (n1, g1), (n2, g2) = mittel(14), mittel(45); t = glatt(g1, .02, .15); P = cv2.GaussianBlur(P, (0, 0), 2.5)          # weich: feine Linien der Fussleiste ueberleben hinter dem Haar die Kompression nicht
    D = t * n1 / np.maximum(g1, 1e-3) + (1 - t) * n2 / np.maximum(g2, 1e-3) - P; C = (D * D).sum(-1); roh = ((cv2.GaussianBlur(F, (0, 0), 2) - P) * D).sum(-1) / np.maximum(C, 1)
    Dc = D - D.mean(-1, keepdims=True); Cc = (Dc * Dc).sum(-1); Fc = cv2.GaussianBlur(F, (0, 0), 2) - P; gc = glatt(np.sqrt(Cc), 15, 30)
    roh = np.maximum(roh, gc * (Fc * Dc).sum(-1) / np.maximum(Cc, 1) + (1 - gc) * roh)                                  # Schatten im Haar ist dunkler, aber haarfarben: Wo Haar und Raum verschieden bunt sind, zaehlt auch die Farbrichtung allein
    fremd = cv2.morphologyEx(((roh * np.sqrt(C) < -14) & (F @ _Y < 85) & (a > .5)).astype(np.uint8), cv2.MORPH_OPEN, el(3)); w = w * (1 - cv2.GaussianBlur(cv2.dilate(fremd, el(13)).astype(np.float32), (0, 0), 1.5))     # dunkler als Raum und Haar: keine Mischung aus beiden, sondern Kleidung
    gut = cv2.GaussianBlur((glatt(np.sqrt(C), 45, 85) * (g2[..., 0] > 1e-3)).astype(np.float32), (0, 0), 3); anteil = np.clip(roh / .94 - .04, 0, 1)
    for x0, y0, x1, y1, _, _, b in z:                                                                                   # negative Breite: hier wird nichts entmischt, nur der Umriss laeuft aus
        if b < 0: zu = np.zeros(a.shape, np.float32); zu[y0:y1, x0:x1] = 1; gut = gut * (1 - cv2.GaussianBlur(zu, (0, 0), 3))
    anteil = 1 - gut * (1 - cv2.morphologyEx(anteil.astype(np.float32), cv2.MORPH_CLOSE, el(5)))                       # einzelne Punkte sind Rauschen, keine Luecken
    rand = np.clip(d / (gut * np.clip(.5 * V, 1, 5) + (1 - gut) * np.clip(.5 * V, 1, 28)), 0, 1)                        # der Umriss selbst: gemessen genuegen wenige Pixel, sonst laeuft er ueber die halbe Bewegung aus
    drin = glatt(cv2.GaussianBlur(haar.astype(np.float32) / 255, (0, 0), 1.2), .5, .95)                                 # nur was danach auch Haarfarbe bekommt, wird vom Raum befreit
    o = w * (1 - anteil); zu = drin * o * anteil / np.maximum(1 - o, .03)                                               # gezeigte Farbe = (Bild - o * Raum) / (1 - o); wo nur Raum ist, bleibt er Raum
    return (a * _VOR(1 - w * (1 - anteil * rand))).astype(np.float32), cv2.GaussianBlur(np.clip(zu, 0, 1)[..., None] * D, (0, 0), .8).astype(np.float32)

def faser(f, a, w, feld, lang, quer=3, haut=0, stark=1., schmal=17):
    """Verwischte Haarspitzen vor einer Wandluecke. Die Regeln davor finden, wo Haar aufhoert und Wand anfaengt, und ziehen dort eine Kante: Die Luecke sieht aus wie ausgestanzt.
    Gefilmt laeuft das Haar im Schwung lang aus, Straehne fuer Straehne. Im Feld ("faser", siebte Zahl = Laenge in Quellpixeln, achte = Weichheit quer dazu) wird die Deckung deshalb laengs der Straehnen gemittelt
    (Richtung aus dem Rohbild, Strukturtensor im Haar ueber der Kante), und wo dort eine helle Straehne steht, reicht sie tiefer. Gemittelt wird nur zwischen Haar und Wand: Schwarzer Stoff,
    kraeftige Hautfarbe und Stecker behalten ihre Kante. Blasse Haut im Fensterlicht ist aber so hell und grau wie die Wand. Liegt eine Hand im Feld, nimmt haut = 1 (neunte Zahl) alles aus, was voll deckt, kein Haar ist und einen Hauch Rot hat. Das Haargewicht w laeuft mit, damit die duennen Spitzen haarfarben bleiben. Ein schmaler Streifen "Haar" zwischen Luecke und Schuerze oder Hand ist
    keine Straehne, sondern verfaerbte Wand an der Stoffkante: Er faellt vorher weg. Gibt (Deckung, Haargewicht)."""
    g = cv2.GaussianBlur(f.astype(np.float32), (0, 0), 1.6); hell = g @ np.array([.114, .587, .299], np.float32); ok = (glatt(hell, 70, 110) * (1 - glatt(g[..., 2] - g[..., 1], 16, 28))).astype(np.float32)
    ys, xs = np.nonzero(feld > .5)
    if not len(ys): return a, w
    if haut: lab = cv2.cvtColor(cv2.GaussianBlur(f.astype(np.float32), (0, 0), 1.2) / 255, cv2.COLOR_BGR2LAB); ok *= 1 - cv2.GaussianBlur((glatt(lab[..., 1], 3.5, 5.5) * glatt(lab[..., 0], 50, 60) * (1 - glatt(w, .15, .5)) * glatt(a, .8, .95)).astype(np.float32), (0, 0), .8)
    haar = ((a > .5) & (w > .5)).astype(np.uint8); duenn = (haar > 0) & (cv2.morphologyEx(haar, cv2.MORPH_OPEN, el(schmal)) == 0) & (feld > .3)
    neben = lambda x: cv2.dilate(x.astype(np.uint8), el(7)) > 0; _, l, st, _ = cv2.connectedComponentsWithStats(duenn.astype(np.uint8), connectivity=8); luecke, stoff = neben((a < .4) & (ok > .5)), neben(ok < .3)
    rest = np.isin(l, [i for i in np.setdiff1d(np.unique(l[duenn & luecke]), [0]) if st[i, 4] > 25 and (stoff & (l == i)).sum() > .3 * st[i, 4]])
    if rest.any(): a = (a * (1 - cv2.GaussianBlur(cv2.dilate(rest.astype(np.uint8), el(3)).astype(np.float32), (0, 0), 1.2) * glatt(hell, 60, 90))).astype(np.float32)
    nah = cv2.dilate((feld > .5).astype(np.uint8), np.ones((121, 61), np.uint8)) * a * w; dx, dy = (cv2.Sobel(hell, cv2.CV_32F, *o, ksize=3) for o in ((1, 0), (0, 1))); xx, yy, xy = ((nah * q).sum() for q in (dx * dx, dy * dy, dx * dy))
    grad = .5 * np.degrees(np.arctan2(2 * xy, xx - yy)); grad = float(np.clip(grad, -35, 35) * (1 - glatt(abs(grad), 45, 75)) * glatt(np.hypot(xx - yy, 2 * xy) / max(xx + yy, 1e-3), .1, .3))      # Neigung der Straehnen gegen die Senkrechte. Fast waagerechte zaehlen als senkrecht, sonst kippt die Richtung von Bild zu Bild zwischen -35 und 35
    mx, my = float(xs.mean()), float(ys.mean()); r = int(np.hypot(np.ptp(xs) / 2, np.ptp(ys) / 2) + 4 * lang) + 8; M = cv2.getRotationMatrix2D((mx, my), grad, 1); M[:, 2] += r - mx, r - my; gr = a.shape[::-1]      # gedreht wird auf einer Flaeche, auf die das ganze Feld passt. Am Bildrand fielen sonst Ecken heraus
    def lauf(x, q, l): return cv2.warpAffine(cv2.GaussianBlur(cv2.warpAffine(x.astype(np.float32), M, (2 * r, 2 * r), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE), (0, 0), q, sigmaY=l), M, gr, flags=cv2.INTER_LINEAR | cv2.WARP_INVERSE_MAP, borderMode=cv2.BORDER_REPLICATE)
    A = a * ok; n = lauf(A, quer, lang); b = n / np.maximum(lauf(ok, quer, lang), 1e-3); w2 = np.where(n > 1e-3, lauf(w * A, quer, lang) / np.maximum(n, 1e-3), w)
    s = lauf(hell, 1.2, 14) - lauf(hell, 7, 14); b = np.clip(b + stark * b * (1 - b) * np.clip(s / 5, -1, 1), 0, 1); m = feld * ok
    return (a + m * (b - a)).astype(np.float32), (w + m * (w2 - w)).astype(np.float32)


def stein(f, a, d):
    """Was im Kreis um einen Ohrring nicht Wand ist (0..1). d = Abstand zu seiner Mitte. Verglichen wird mit der Farbe der Wand direkt daneben; losgeloeste Striche (Tuerkante) zaehlen zur Wand."""
    um = (d > 7) & (d < 15) & (a < .3)
    if um.sum() < 25: return np.ones(a.shape, np.float32)
    lab = cv2.cvtColor(cv2.GaussianBlur(f, (0, 0), .7).astype(np.float32) / 255, cv2.COLOR_BGR2LAB); v = np.abs(lab - np.median(lab[um], 0)) * np.float32([1, .6, .6]); s = glatt(np.sqrt((v ** 2).sum(-1)), 7, 13)
    n, l = cv2.connectedComponents((((s > .5) & (d < 8)) | (a > .5)).astype(np.uint8), connectivity=4); gut = np.setdiff1d(np.unique(l[((a > .5) & (d < 12)) | ((d < 2) & (s > .5))]), [0])
    return s * cv2.GaussianBlur(np.isin(l, gut).astype(np.float32), (0, 0), .7).clip(0, 1)


def weg(f, a, haar, frei, c, k=0, m=None):
    """Reste entfernen. Weitere Felder je Schnitt, [x0,y0,x1,y1,von,bis,wert] in Quellpixeln und Bildern des Schnitts (von, bis, wert duerfen fehlen):
    "stoff" = verwischter schwarzer Aermel: Dunkles wird voll deckend, Haut bleibt, alles andere faellt weg. Wert: Luecken bis zu dieser Breite schliessen.
    "hell"  = Luecke zum Zimmer: alles, was heller ist als wert (66 = heller als schwarzer Stoff), faellt weg.   "weg" = faellt ganz weg.   "fest" = immer deckend (Logo auf der Schuerze).
    "schutz" = hier nimmt keine Regel etwas weg, was die rohe Freistellung (m) zum Motiv zaehlt: einzelne Haare und Lichtflecken auf dem Aermel, stehende Luecken
              zwischen Arm und Koerper, die sonst von Bild zu Bild zwischen Originalbild und unscharfem Raum kippen.
    "roh"   = hier gilt die rohe Freistellung allein (samt Haarmaske), in beide Richtungen: wo sie sauber ist und nur die Regeln flackern.
    "durchblick" = hier sieht man zwischen Haarteil und Unterarm auf das Wandbild: Was gelb bis braun ist und nicht zur Haut hin ins Magenta geht, faellt weg,
              auch wo die Haarmaske den Keil mitnimmt. Das rohe Haar ist blaeulich, der Aermel schwarz, die Haut rosa: Verwechseln laesst sich hier nichts.
    "hand"  = hier verliert schon die rohe Freistellung eine schnell bewegte, verwischte Hand: Was hautfarben ist und nicht der leere Raum sein kann
              (Frei.eigen) und am Motiv haengt, kommt dazu. Es kommen nur echte Bildpunkte dazu, nichts wird erfunden."""
    a = np.array(a, np.float32); roh = None if m is None else np.maximum(m.astype(np.float32) / 255, glatt(haar.astype(np.float32) / 255, .35, .75)).astype(np.float32)
    F = f.astype(np.float32); G = frei.abgleich(F, (a * 255).astype(np.uint8)); Q = frei.verhaeltnis(F, G); haut_, blau = frei.eigen(F, Q); blau = blau | frei.anders(Q, frei.abstand(F, G)); sicher = np.where(frei.v, haut_, frei.haut(F, .15, 20))      # wo der leere Raum nie zu sehen war, zaehlt die Hautfarbe allein
    r = reste(f, a, haar, frei.zone, c.get('zwickel', ()), sicher, blau); g = cv2.GaussianBlur(f.astype(np.float32), (0, 0), 1.6); lum = g @ np.array([.114, .587, .299], np.float32)
    felder = lambda name, wert=0: [(slice(y0, y1), slice(x0, x1), z[2] if len(z) > 2 else wert) for x0, y0, x1, y1, *z in c.get(name, ()) if not z or z[0] <= k <= z[1]]
    kein = (cv2.dilate(haar, el(3)) < 90).astype(np.uint8); stoff = None if roh is None else schwarzer_stoff(F, G, frei, roh)
    for ys, xs, _ in felder('schutz'): r[ys, xs] = 0
    for ys, xs, w in felder('hell', 66): r[ys, xs] |= (lum[ys, xs] > w).astype(np.uint8) & kein[ys, xs]
    for ys, xs, _ in felder('weg'): r[ys, xs] |= kein[ys, xs]
    if r.any(): a = (a * (1 - glatt(cv2.GaussianBlur(cv2.dilate(r, el(7)).astype(np.float32), (0, 0), 1.3), .2, .7))).astype(np.float32)
    for ys, xs, _ in felder('durchblick'):
        G = cv2.GaussianBlur(F, (0, 0), 1.2) + 2; bunt = np.log(G[..., 0] / G[..., 2]); magenta = np.log(G[..., 2] * G[..., 0] / G[..., 1] ** 2); z = np.zeros(a.shape, np.uint8)
        z[ys, xs] = ((bunt < -.22) & (magenta < .02) & (G @ np.array([.114, .587, .299], np.float32) > 34))[ys, xs]; z = cv2.morphologyEx(z, cv2.MORPH_CLOSE, el(7)) & (magenta < .05).astype(np.uint8)
        n, lab, st, _ = cv2.connectedComponentsWithStats(cv2.morphologyEx(z, cv2.MORPH_OPEN, el(3)), connectivity=8); z = np.array([i > 0 and st[i, 4] > 150 for i in range(n)])[lab]
        a = (a * (1 - glatt(cv2.GaussianBlur(z.astype(np.float32), (0, 0), 1.0), .3, .7))).astype(np.float32)
    for ys, xs, zu in felder('stoff', 9):
        m = np.zeros(a.shape, np.uint8); m[ys, xs] = 1; w = cv2.GaussianBlur(m.astype(np.float32), (0, 0), 2.5); m = cv2.dilate(m, np.ones((41, 41), np.uint8))      # breiter rechnen, weich einblenden: keine Kante am Feldrand
        haut = glatt(cv2.GaussianBlur(cv2.morphologyEx(((g[..., 2] - g[..., 1] > 19) & (lum > 55)).astype(np.uint8), cv2.MORPH_OPEN, el(5)).astype(np.float32), (0, 0), 1.2), .3, .7)
        z = cv2.morphologyEx(((m > 0) & ((lum < 74) | (haut > .5) & (a > .5))).astype(np.uint8), cv2.MORPH_OPEN, el(7)) | (haar > 90).astype(np.uint8)      # Haar zaehlt mit, sonst bleibt an der Haarkante ein heller Spalt
        z = cv2.morphologyEx(z, cv2.MORPH_CLOSE, el(zu)) & m
        voll = np.maximum(glatt(cv2.GaussianBlur(z.astype(np.float32), (0, 0), 1.5), .25, .75), a * haut)
        a = np.where(haar < 90, a * (1 - w) + voll * w, a).astype(np.float32)
    for ys, xs, _ in felder('hand'):
        gleich = frei.gleich(*frei.hell(F, frei.abgleich(F, (a * 255).astype(np.uint8))))
        haut = cv2.morphologyEx(np.where(frei.v, (haut_ | blau) & ~gleich, frei.haut(F)).astype(np.uint8), cv2.MORPH_OPEN, el(7))
        z = np.zeros(a.shape, np.uint8); z[ys, xs] = haut[ys, xs]; voll = (a > .5).astype(np.uint8); n, lab, st, _ = cv2.connectedComponentsWithStats(z, connectivity=8); an = cv2.dilate(voll, el(5)) > 0
        z = np.isin(lab, [i for i in range(1, n) if st[i, 4] > 150 and an[lab == i].any()]).astype(np.uint8)
        if not z.any(): continue
        z = cv2.morphologyEx(z | voll, cv2.MORPH_CLOSE, el(15)) & cv2.dilate(z, el(15)) & (z | ~gleich); n, lab, st, _ = cv2.connectedComponentsWithStats(1 - (z | voll), connectivity=4)      # Naegel, Schatten zwischen den Fingern
        z |= np.isin(lab, [i for i in range(1, n) if st[i, 4] < 260]).astype(np.uint8) & cv2.dilate(z, el(9))
        a = np.maximum(a, glatt(cv2.GaussianBlur(z.astype(np.float32), (0, 0), 2.2), .3, .75)).astype(np.float32)
    if stoff is not None: a = np.maximum(a, stoff)
    if roh is not None:
        for name in ('schutz', 'roh'):
            for ys, xs, _ in felder(name):
                w = np.zeros(a.shape, np.float32); w[ys, xs] = 1; ganz = tuple(slice(max(0, q.start - 12) if q.start else 0, q.stop + 12) for q in (ys, xs))
                w = cv2.copyMakeBorder(w, 12, 12, 12, 12, cv2.BORDER_REPLICATE); w = cv2.GaussianBlur(w, (0, 0), 3)[12:-12, 12:-12]      # weicher Feldrand, am Bildrand voll
                a[ganz] = ((np.maximum(a, roh) if name == 'schutz' else roh) * w + a * (1 - w))[ganz]
    for ys, xs, _ in felder('fest'):
        z = np.zeros(a.shape, np.float32); z[ys, xs] = 1; a = np.maximum(a, glatt(cv2.GaussianBlur(z, (0, 0), 3), .5, .9)).astype(np.float32)
    for x, y, *eng in c.get('ohren', {}).get(k, ()):                                  # der verfolgte Ohrring (tools/ohrring.py): klein, glaenzend, genau an der Kante. Jede Regel oben haelt ihn halb fuer Wand
        yy, xx = np.ogrid[:a.shape[0], :a.shape[1]]; d = np.hypot(xx - x, yy - y); kreis = np.clip(7 - d, 0, 1)
        if eng: kreis = kreis * stein(f, a, d)                                        # nur ein schmaler Rest des Rings ist zu sehen: Die Wand im Kreis faellt weg
        a = np.maximum(a, kreis).astype(np.float32)
        if roh is not None and not eng: a = np.maximum(a, glatt(roh, .4, .75) * np.clip((15 - d) / 3, 0, 1)).astype(np.float32)      # sein Stecker darueber: so, wie ihn die rohe Freistellung sieht
    # Haut im Motiv ist nie durchsichtig: Vor braunem Korb und Holz ist sich schon die rohe Freistellung bei Fingern und Armen unsicher (0.5 bis 0.9), dann scheint der Raum
    # hindurch. Was mehr als ein paar Bildpunkte innerhalb der Kante liegt und Haut ist, deckt voll. Es kommt keine Flaeche dazu, und die weiche Kante bleibt weich
    fleisch = cv2.GaussianBlur(cv2.morphologyEx(sicher.astype(np.uint8), cv2.MORPH_CLOSE, el(5)).astype(np.float32), (0, 0), 1.5)
    a = np.maximum(a, glatt(cv2.distanceTransform((a > .5).astype(np.uint8), cv2.DIST_L2, 5), 2, 5) * glatt(fleisch, .4, .8)).astype(np.float32)
    return loecher(a, lum)
