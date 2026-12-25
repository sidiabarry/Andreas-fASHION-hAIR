"""Bessert die Freistellung mit dem leeren Hintergrundbild nach.
Weg: Reste der Zimmertuer (warm, hell, zusammenhaengend, gleich dem leeren Hintergrund). Im Zweifel bleibt das Pixel stehen, damit nie ein Loch ins Haar kommt.
Moebel: weisses Fell links unten und Sideboard rechts unten. Dort faellt alles Helle ausserhalb der Haarmaske weg (nur mit Haarmaske).
Dazu: Haar, das die Freistellung uebersehen hat (kuehl und hell, anders als der leere Hintergrund, mit der Person verbunden). Nur auf Wunsch (mehr=True), weil die Raender hart sind."""
import cv2, numpy as np
from look import smooth
Y = np.array([.114, .587, .299], np.float32)      # Helligkeit aus BGR
mittel = lambda q: (q[..., 0] + q[..., 1] + q[..., 2]) / 3
spanne = lambda q: cv2.max(cv2.max(q[..., 0], q[..., 1]), q[..., 2]) - cv2.min(cv2.min(q[..., 0], q[..., 1]), q[..., 2])

class Frei:
    def __init__(self, platte, gross=23, fein=13, mehr=False):
        self.mehr = mehr
        P = cv2.imread(platte, -1).astype(np.float32); self.v = P[..., 3] > 0; self.p = P[..., :3]; self.k, self.kf = (cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (g, g)) for g in (gross, fein))
        H, W = self.v.shape; self.zone = np.zeros((H, W), np.uint8)
        cv2.fillPoly(self.zone, [np.array([[0, 735], [150, 735], [215, 800], [215, H], [0, H]]), np.array([[372, 800], [430, 640], [W, 640], [W, H], [372, H]])], 1); self.zone = self.zone > 0
        # Tuer hinter dem Kopf war nie frei zu sehen: senkrechte Leisten nach unten fortsetzen, Lichtabfall aus der Nachbarspalte
        y0, y1, x0, x1 = 376, 592, 208, 314; oben = self.p[y0 - 8:y0, x0:x1].mean(0); nb = self.p[y0:y1, x0 - 14:x0 - 2].mean(1) / (self.p[y0 - 8:y0, x0 - 14:x0 - 2].mean((0, 1)) + 1)
        f_ = oben[None] * nb[:, None]; u = ~self.v[y0:y1, x0:x1]; self.p[y0:y1, x0:x1][u] = f_[u]; self.v[y0:y1, x0:x1] |= u
        self.dunkel = (self.p.max(-1) < 70) & self.v
        self.warm = (self.p[..., 2] - self.p[..., 0] > 30) & (self.p.max(-1) > 130) & self.v
        P = cv2.GaussianBlur(self.p, (0, 0), 1.6); self.farbig = self.v & (P @ Y > 50); self.beige = self.farbig & (P[..., 2] - P[..., 0] > 18)

    def abgleich(self, f, m):
        """Wie hell die Kamera den leeren Raum in diesem Bild zeigt, je Kanal, gemessen am freien Hintergrund."""
        bg = self.v & (cv2.dilate(m, np.ones((9, 9), np.uint8)) < 8)
        return np.array([np.median(f[..., k][bg] / (self.p[..., k][bg] + 1)) for k in range(3)], np.float32) if bg.sum() > 3000 else np.ones(3, np.float32)

    def verhaeltnis(self, f, g):
        """Bild durch leeren Raum, je Kanal: 1 = der Raum selbst, gleichmaessig unter 1 = der Raum im Schatten."""
        return cv2.GaussianBlur(f, (0, 0), 1.6) / (cv2.GaussianBlur(self.p * g, (0, 0), 1.6) + 1)

    def haut(self, f, magenta=.04, rot=16, hell=45):
        """Hautfarben fuer sich genommen, ohne Vergleich mit dem Raum."""
        g = cv2.GaussianBlur(f, (0, 0), 1.6) + 2
        return (np.log(g[..., 2] * g[..., 0] / g[..., 1] ** 2) > magenta) & (g[..., 2] - g[..., 1] > rot) & (g @ Y > hell)

    def eigen(self, f, q):
        """Wo das Bild eine Farbe zeigt, die der leere Raum an dieser Stelle in keinem Licht hat: dort steht sicher das Motiv. Gibt (Haut, Haar) zurueck.
        Haut vor der beigen Tuer sieht nach Helligkeit und Buntheit aus wie die Tuer im Schatten oder im Lampenlicht. Licht und Schatten verschieben
        die Farbe des Raums aber nur zwischen Gelb und Blau, Haut weicht zwischen Gruen und Magenta ab. Haut ist deshalb, was magentafarbener ist als
        der leere Raum (q) und auch fuer sich genommen hautfarben (Fell, Sideboard und Wandbild sind es nicht). Gemessen an 0,6 Mio. Raum- und
        0,55 Mio. Hautpixeln aus allen Schnitten: erkannt werden rund 95 % der Haut vor der Tuer (vor dem Wandbild, dem Fell, dem Sideboard um 80 %),
        verwechselt 0,02 % der Tuer, 0,2 % des Fells und je rund 1 % von Wandbild und Sideboard. Die Verwechslungen liegen knapp ueber der Grenze, Haut weit
        darueber (0,12 bis 0,2): deshalb muss ein Fleck im Mittel ueber 0,085 liegen.
        Das rohe Haar ist blaeulicher, als die beige Wand je wird (ueber 0,12: Tuer 0,03 %, Wandbild 0,35 %)."""
        L = np.log(np.clip(q, .02, 50)); w = lambda x: cv2.GaussianBlur(x, (0, 0), 1.5); el = lambda k: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (k, k))
        glatt = lambda x: cv2.morphologyEx(cv2.morphologyEx(x.astype(np.uint8), cv2.MORPH_OPEN, el(5)), cv2.MORPH_CLOSE, el(7)); magenta = w(L[..., 2] + L[..., 0] - 2 * L[..., 1])
        haut = glatt(self.farbig & (magenta > .06) & self.haut(f, .03, 14, 0)); n, lab, st, _ = cv2.connectedComponentsWithStats(haut, connectivity=8)
        for i in range(1, n):
            x, y, b, h, _ = st[i]; z = (slice(y, y + h), slice(x, x + b)); Q = lab[z] == i
            if np.median(magenta[z][Q]) < .085: haut[z][Q] = 0
        return haut > 0, glatt(self.beige & (w(L[..., 0] - L[..., 2]) > .12)) > 0

    def anders(self, q, d):
        """Heller oder bunter, als Licht den leeren Raum an dieser Stelle machen kann (d = Abstand zum leeren Raum): auch dort steht sicher das Motiv, etwa helle
        Straehnen vor dem Aermel oder dem dunklen Schrank, Finger vor dem Knopf. An 15 Mio. Raumpixeln im Umkreis von 40 Pixeln um das Motiv: 0,06 % verwechselt."""
        return cv2.morphologyEx((self.v & (d > 28) & ((mittel(q) > 1.35) | (spanne(q) > .4))).astype(np.uint8), cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))) > 0

    def schwarz(self, f, g):
        """Schwarze Kleidung: hoechstens 60 % (im Fensterlicht 50 %) so hell wie der leere Raum, oder dunkel, wo er nie frei zu sehen war. Die Kamera steht, und
        kein Schatten macht die Wand so dunkel: An denselben 15 Mio. Raumpixeln sind 0,01 % verwechselt, vom dunklen Motiv werden 95 bis 98 % erkannt."""
        l, h = (cv2.GaussianBlur(x, (0, 0), 1.2) @ Y for x in (f, self.p * g)); h = np.where(self.v, h, 200); return (l < 60) & (l < .6 * h) & (h > 72) | (l < 70) & (l < .5 * h) & (h > 96)

    def motiv(self, f, m):
        """Alles zusammen: wo sicher nicht der leere Raum steht."""
        f = f.astype(np.float32); g = self.abgleich(f, m); q = self.verhaeltnis(f, g); haut, blau = self.eigen(f, q); d = self.abstand(f, g)
        return (haut | blau) & ~self.gleich(*self.hell(f, g)) | self.anders(q, d) | self.schwarz(f, g)

    def abstand(self, f, g):
        return np.abs(cv2.GaussianBlur(f, (0, 0), 1.6) - cv2.GaussianBlur(self.p * g, (0, 0), 1.6)).max(-1)

    def hell(self, f, g):
        """Helligkeit von Bild und leerem Raum (auf das Bild abgeglichen), logarithmisch: Licht und Schatten sind dann nur ein Versatz"""
        return tuple(np.log(cv2.GaussianBlur(x, (0, 0), 1.6) @ Y + 8) for x in (f, self.p * g))

    def zeichnung(self, a, b, r=4):
        """Wie sehr das Bild (a) dem leeren Raum (b, beides aus hell) in der Zeichnung gleicht: Korrelation im Umkreis von r Pixeln (1 = dieselben Kanten an
        derselben Stelle, Kamera und Raum stehen ja still), dazu der Kontrast, den der leere Raum dort hat. Gemessen an je 0,29 Mio. Haut- und Raumpixeln:
        Ueber 0,8 liegen ab Kontrast 0,03 mindestens 93 % des Raums und hoechstens 1,7 % der Haut, ueber 0,9 schon ab 0,02 noch 86 % gegen 1,1 %. Darunter
        ist der Raum zu glatt, die Korrelation sagt nichts."""
        w = lambda x: cv2.GaussianBlur(x, (0, 0), r); ma, mb = w(a), w(b); va, vb = np.maximum(w(a * a) - ma * ma, 0), np.maximum(w(b * b) - mb * mb, 0)
        return (w(a * b) - ma * mb) / np.sqrt(np.maximum(va * vb, 1e-7)), np.sqrt(vb)

    def gleich(self, a, b):
        """Hier steht sicher der leere Raum: dieselbe Zeichnung."""
        k, kontrast = self.zeichnung(a, b); return self.v & ((k > .8) & (kontrast > .03) | (k > .9) & (kontrast > .02))

    def innen(self, a, b, Q, z):
        """Dieselbe Korrelation nur innerhalb eines Flecks Q im Ausschnitt z: greift auch in schmalen Luecken, wo zeichnung ueber den Rand schaut."""
        Q = Q & self.v[z]
        if Q.sum() < 30: return 0., 0.
        a, b = a[z][Q], b[z][Q]; a, b = a - a.mean(), b - b.mean(); return float((a * b).mean() / np.sqrt((a * a).mean() * (b * b).mean() + 1e-9)), float(b.std())

    def nur_raum(self, rest, m, da, q, eigen, a, b):
        """rest = Flecken, die nach Farbe und Helligkeit Zimmer im Schatten sein koennten. Gibt nur die zurueck, die es sind.
        Was am freien Raum haengt oder wo schon die rohe Freistellung zweifelt, bleibt Zimmer. Bei einem Fleck mitten im sicheren Motiv entscheidet, wo der
        leere Raum gezeichnet ist (Wandbild, Sideboard, Fell), seine eigene Zeichnung: Raum zwischen Haar und Arm kommt auf 0,27 und mehr, Haar, Haut und
        das Logo der Schuerze auf hoechstens 0,24 (und haben die Regeln davor, da, ringsum schon Raum entfernt, gehoert er dazu: Schrank neben dem Haar).
        Vor der glatten Tuer muss er genau deren Farbe und Helligkeit haben (Luecke zwischen Fingern).
        Sonst ist es Haut, goldenes Haar oder der Ring im Lampenlicht und bleibt stehen. Gesichtet an 163 Flecken aus allen Schnitten."""
        el = lambda k: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (k, k)); n, lab, st, _ = cv2.connectedComponentsWithStats(rest, connectivity=8); aus = rest.copy(); qm = mittel(q)
        for i in range(1, n):
            x, y, w, h, ar = st[i]; z = (slice(max(0, y - 6), y + h + 6), slice(max(0, x - 6), x + w + 6)); Q = lab[z] == i; ring = (cv2.dilate(Q.astype(np.uint8), el(9)) > 0) & ~Q
            if np.median(m[z][Q]) <= 200 or (m[z][ring] < 110).mean() > .02: continue
            anders = eigen[z][ring].mean(); k, kontrast = self.innen(a, b, Q, z)              # anders = wie viel ringsum sicher Motiv ist
            if kontrast > .04: motiv = k < .27 and (da[z][ring] < 110).mean() < .4
            elif self.zone[z][Q].mean() > .5: motiv = anders > .5
            else: motiv = not .88 < float(np.median(qm[z][Q])) < 1.05 or ar > 400 and anders > .4
            if motiv: aus[z][Q] = 0
        return aus

    def festhalten(self, m, q, haut, haar, anders, gleich, a, b):
        """Was keine der Regeln wegnehmen darf. Hell beleuchtete Haut gleicht der Tuer (tuer), und beide Masken kennen die Hand oft nicht.
        sicher = wo die rohe Freistellung sicher ist und das Bild eine eigene Farbe hat (eigen), oder wo es heller oder bunter ist, als der Raum sein kann (anders),
        und die rohe Freistellung wenigstens zur Haelfte deckt. ganz = dazu, was zwischen Haut und Haut liegt: Goldring,
        Fingernagel, Schatten in der Handflaeche. Was aussieht wie der leere Raum, bleibt offen: Das ist der Durchblick zwischen zwei Fingern.
        Zwischen Haut und Haar wird nichts geschlossen, dort liegt fast immer der Raum (Haar und Arm, Haar und Gesicht). Gesichtet an 286 Flecken."""
        el = lambda k: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (k, k)); zu = lambda x, k: cv2.morphologyEx(x, cv2.MORPH_CLOSE, el(k)); qm = mittel(q)
        fest = m > 200; hand = (fest & haut).astype(np.uint8); sicher = hand | (fest & haar | (m > 128) & anders).astype(np.uint8); raum = gleich | (spanne(q) < .16) & (qm > .85) & (qm < 1.1)
        gelb = cv2.GaussianBlur(np.log(np.clip(q[..., 0], .02, 50) / np.clip(q[..., 2], .02, 50)), (0, 0), 1.5) < -.25                     # Gold: gelber, als Licht die Wand macht (Tuer 0,4 %)
        gold = (gelb & ~gleich & (m > 128) & (zu(hand, 31) > 0) & (hand == 0)).astype(np.uint8); n, lab, st, _ = cv2.connectedComponentsWithStats(gold, connectivity=8)
        for i in range(1, n):                                                               # ein Ring steckt zwischen Haut und Haut, das orange Laub im Wandbild hat nur auf einer Seite den Arm
            x, y, w, h, ar = st[i]; z = (slice(max(0, y - 6), y + h + 6), slice(max(0, x - 6), x + w + 6)); Q = lab[z] == i; ring = (cv2.dilate(Q.astype(np.uint8), el(9)) > 0) & ~Q
            if ar > 700 or hand[z][ring].mean() < .4: gold[z][Q] = 0
        hand |= gold; dazu = zu(hand, 25) & ((m > 128) & ~raum).astype(np.uint8) & (1 - hand)
        n, lab, st, _ = cv2.connectedComponentsWithStats(dazu, connectivity=8)
        for i in range(1, n):
            x, y, w, h, ar = st[i]; z = (slice(y, y + h), slice(x, x + w)); Q = lab[z] == i
            if ar >= 60:
                k, kontrast = self.innen(a, b, Q, z)
                if k > .5 and kontrast > .04: dazu[z][Q] = 0                               # das Wandbild zwischen Arm und Hand
        ganz = zu(sicher | hand | dazu, 7); n, lab, st, _ = cv2.connectedComponentsWithStats(1 - ganz, connectivity=4)
        for i in range(1, n):
            x, y, w, h, ar = st[i]
            if ar < 150:
                z = (slice(y, y + h), slice(x, x + w)); Q = lab[z] == i
                if raum[z][Q].mean() < .5: ganz[z][Q] = 1                                   # Glanzlicht im Ring, Nagel
        return sicher, ganz

    def __call__(self, f, m, haar=None, person=None):
        f = f.astype(np.float32); g = self.abgleich(f, m)
        d = self.abstand(f, g)
        weg = ((cv2.GaussianBlur(d, (0, 0), 2.5) < 11) & self.warm & (f[..., 2] - f[..., 0] > 22)).astype(np.uint8)
        if haar is None: weg = cv2.morphologyEx(weg, cv2.MORPH_OPEN, self.k)
        else:                                             # Haarmaske bekannt: feiner arbeiten, Haar ist geschuetzt
            weg = cv2.morphologyEx(weg * (cv2.dilate(haar, np.ones((7, 7), np.uint8)) < 90).astype(np.uint8), cv2.MORPH_OPEN, self.kf)
        weg = cv2.GaussianBlur(cv2.dilate(weg, np.ones((5, 5), np.uint8)).astype(np.float32), (0, 0), 2)
        out = m.astype(np.float32) * (1 - smooth(weg, .25, .75))
        if person is not None:                             # Person und Haarteil sind beide verfolgt: Zimmerreste weg, Loecher in Kleidung und Haut zu
            el = lambda g: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (g, g)); weich = lambda q, s: cv2.GaussianBlur(q.astype(np.float32), (0, 0), s)
            c = cv2.GaussianBlur(f, (0, 0), 2.2); lum = c @ Y; red = c[..., 2] - c[..., 1]
            beide = np.maximum(haar, person); dunkel = (person > 128) & (lum < 52); ys = np.where(dunkel.sum(1) > 10)[0]
            kopf = dunkel.copy(); kopf[(ys[0] if len(ys) else 0) + 170:] = False; kopf = cv2.dilate(kopf.astype(np.uint8), el(61)) > 0        # Andreas feine Haarspitzen bleiben
            fern = np.maximum(cv2.dilate(haar, el(15)), cv2.dilate(person, el(23))) < 80
            dd = cv2.GaussianBlur(d, (0, 0), 2.5)                         # Abstand zum leeren Zimmer
            fremd = cv2.morphologyEx((fern & (red < 19) & (((lum > 44) & (m < 225)) | ((lum > 88) & self.zone & self.v & (dd < 32)))).astype(np.uint8), cv2.MORPH_OPEN, el(5))      # weder schwarze Kleidung noch Haut; Aermel im Fensterlicht sind grau, aber sicher erkannt
            q = self.verhaeltnis(f, g); qm = mittel(q); streuung = spanne(q)                                   # Fell und Sideboard im Schatten: dunkler, aber gleicher Farbton
            schatten = cv2.morphologyEx((fern & self.zone & self.v & (streuung < .14) & (qm > .5) & (qm < 1.15) & (lum > 66)).astype(np.uint8), cv2.MORPH_OPEN, el(9))
            schatten = cv2.morphologyEx(schatten, cv2.MORPH_CLOSE, el(17)) * (fern & (lum > 66) & (red < 19)).astype(np.uint8)
            fremd = np.maximum(fremd, schatten)
            tuer = cv2.morphologyEx((fern & self.v & (((dd < 34) & (lum > 95)) | ((dd < 17) & (lum > 46)))).astype(np.uint8), cv2.MORPH_OPEN, el(5))      # wie das leere Zimmer: helle Tuer grosszuegig, dunkles Laub streng
            wand = (np.maximum(cv2.dilate(haar, el(9)), cv2.dilate(person, el(9))) < 80) & self.v & (dd < 24) & (lum > 95) & (red < 24)            # Tuer in der Armbeuge: heller Keil neben dem Aermel
            tuer = np.maximum(tuer, cv2.morphologyEx(wand.astype(np.uint8), cv2.MORPH_OPEN, el(5)))
            steck = cv2.dilate(cv2.morphologyEx((fern & self.v & self.zone & self.dunkel & (dd < 20)).astype(np.uint8), cv2.MORPH_OPEN, el(3)), el(9)) * (beide < 90)      # Steckdose und Kabel am Sideboard
            lose = (cv2.dilate(beide, el(9)) < 100) & (m < 215) & ~kopf & (lum > 38)                               # halbdurchsichtige Schlieren neben Haenden und Aermeln
            out *= 1 - np.maximum(np.maximum(smooth(weich(np.maximum(fremd, steck), 1.6), .2, .7), smooth(weich(tuer, 1.6), .2, .7)), smooth(weich(lose, 2.0), .3, .8))
            # Zimmer im Schatten der Person, dicht an der Kontur: gleicher Farbton wie der leere Raum, nur dunkler, und in keiner der beiden Masken.
            # Eine Hand vor der Tuer sieht genauso aus (und beide Masken verlieren sie in schneller Bewegung). Deshalb: Was eine eigene Farbe hat und nicht
            # die Zeichnung des Raums, faellt nie weg (eigen, zeichnung), und ein Fleck mitten im Motiv nur, wenn er beweisbar Raum ist (nur_raum)
            a, b = self.hell(f, g); gleich = self.gleich(a, b); haut, blau = self.eigen(f, q); haut &= ~gleich; blau &= ~gleich; anders = self.anders(q, d); eigen = haut | blau | anders
            rest = (haar < 70) & (person < 112) & ~kopf & self.v & (streuung < .23) & (qm > .6) & (qm < 1.12) & (lum > 68) & ~((m > 128) & eigen)
            rest = self.nur_raum(cv2.morphologyEx(rest.astype(np.uint8), cv2.MORPH_OPEN, el(5)), m, out, q, eigen, a, b)
            out *= 1 - smooth(weich(rest, 1.3), .25, .75)
            # Schwarze Kleidung vor hellem Raum ist eindeutig: fehlende Stuecke der Schuerze ergaenzen
            fest = np.maximum(out, person) > 200; stoff = self.stoff(f, g, lum, fest, haar, rest)
            block = (stoff | fest | (haar > 128)).astype(np.uint8); raum = self.v & (((streuung < .23) & (qm > .55) & (qm < 1.2)) | (dd < 45)) & ~blau & ~anders      # Straehnen vor dem Aermel sind so hell wie der Schrank, aber blaeulich
            luecke = (cv2.morphologyEx(block, cv2.MORPH_CLOSE, el(35)) > 0) & (block == 0) & ~raum & (cv2.dilate(stoff.astype(np.uint8), el(41)) > 0)      # Logo und Falten in der Schuerze
            schwarz = self.anschluss(stoff | (cv2.morphologyEx(luecke.astype(np.uint8), cv2.MORPH_OPEN, el(3)) > 0), block); out = np.maximum(out, 255 * schwarz)
            n, lab, st, _ = cv2.connectedComponentsWithStats((np.maximum(out, beide) > 90).astype(np.uint8), connectivity=8)
            klein = np.array([i > 0 and st[i, 4] < 2600 for i in range(n)])[lab] & (beide < 90) & ~kopf & ~stoff   # abgetrennte Inseln gehoeren zum Zimmer
            out *= 1 - smooth(weich(cv2.dilate(klein.astype(np.uint8), el(7)), 1.5), .2, .7) * (beide < 90)
            out = np.maximum(out, 255 * smooth(cv2.GaussianBlur(cv2.erode(person, el(5)), (0, 0), 1.2).astype(np.float32) / 255, .5, .85))
            # Haende, Unterarm, Ring: holt keine der Regeln oben weg
            sicher, ganz = self.festhalten(m, q, haut, blau, anders, gleich, a, b)
            neu = np.maximum(out, np.where(ganz > sicher, 255, m) * smooth(weich(ganz, 1.2), .25, .7)); n, lab, st, _ = cv2.connectedComponentsWithStats(cv2.morphologyEx((np.maximum(neu, beide) > 110).astype(np.uint8), cv2.MORPH_OPEN, el(7)), connectivity=8)
            insel = np.array([i > 0 and st[i, 4] < 400 for i in range(n)])[lab] & (beide < 90) & (out < 110)            # einzelne Tupfen neben dem Haar (Schimmer auf der Tuer) kommen nicht zurueck
            out = np.where(cv2.dilate(insel.astype(np.uint8), el(9)) > 0, out, neu)
        if haar is not None:                               # ohne Haarmaske waere helles Haar nicht sicher von Fell und Sideboard zu trennen
            if person is None:                             # nur das Haarteil ist verfolgt: Haut und Stoff erkennt hier allein die Farbe
                q = self.verhaeltnis(f, g); a, b = self.hell(f, g); gleich = self.gleich(a, b); haut, blau = self.eigen(f, q); _, ganz = self.festhalten(m, q, haut & ~gleich, blau & ~gleich, self.anders(q, d), gleich, a, b)
                fest = m > 200; schwarz = self.anschluss(self.stoff(f, g, cv2.GaussianBlur(f, (0, 0), 2.2) @ Y, fest, haar, None), (fest | (haar > 128)).astype(np.uint8)); out = np.maximum(out, 255 * schwarz)
            halt = np.maximum(schwarz, smooth(cv2.GaussianBlur(ganz.astype(np.float32), (0, 0), 1.2), .25, .7))
            if person is not None: halt = np.maximum(halt, smooth(cv2.GaussianBlur(cv2.erode(person, np.ones((3, 3), np.uint8)), (0, 0), 1.2).astype(np.float32) / 255, .4, .8))
            out *= 1 - self.moebel(f, m, d, haar) * (1 - halt)
        if not self.mehr: return out
        c = cv2.GaussianBlur(f, (0, 0), 2.6); warm, red, lum = c[..., 2] - c[..., 0], c[..., 2] - c[..., 1], c @ Y
        art = (red < 15) & (warm < 40) & (lum > 92)
        spur = cv2.GaussianBlur(m.astype(np.float32), (0, 0), 7) > 16        # die Freistellung muss dort wenigstens etwas geahnt haben
        neu = (art & spur & (np.where(self.v, cv2.GaussianBlur(d, (0, 0), 1.5), 99) > 19)).astype(np.uint8)
        neu = cv2.morphologyEx(neu, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7)))
        n, lab, st, _ = cv2.connectedComponentsWithStats(neu, connectivity=8); fest = m > 205
        ok = np.zeros(n, bool); H, W = m.shape
        for i in range(1, n):
            x, y, w, h, ar = st[i]
            if ar < 260: continue
            x0, y0, x1, y1 = max(0, x - 9), max(0, y - 9), min(W, x + w + 9), min(H, y + h + 9); q = (lab[y0:y1, x0:x1] == i).astype(np.uint8)
            ring = (cv2.dilate(q, np.ones((13, 13), np.uint8)) > 0) & (q == 0); fz = fest[y0:y1, x0:x1]
            ok[i] = max(fz[ring].mean() if ring.any() else 0, fz[q > 0].mean()) > .2      # haengt an Person oder Haar
        neu = cv2.GaussianBlur(cv2.morphologyEx(ok[lab].astype(np.uint8), cv2.MORPH_CLOSE, np.ones((7, 7), np.uint8)).astype(np.float32), (0, 0), 1.5)
        return np.maximum(out, 255 * smooth(neu, .3, .8))

    def stoff(self, f, g, lum, fest, haar, rest):
        """Schwarze Kleidung, auch wo beide Masken sie nicht kennen. fest = sicheres Motiv, rest = schon als Zimmer im Schatten erkannt.
        Grosse Stuecke, die zu einem guten Teil sicher sind, wachsen dabei ueber Falten und Logo zusammen. Alles andere muss fuer sich schwarz sein und das Haar
        oder das sichere Motiv beruehren: Das Haarteil haengt vor der Schuerze und trennt ihren Rand, Schulter und Aermel vom Koerper ab."""
        el = lambda k: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (k, k)); hell = np.where(self.v, (self.p * g) @ Y, 200) > 96
        zu = cv2.morphologyEx(cv2.morphologyEx(((lum < 50) & hell).astype(np.uint8), cv2.MORPH_OPEN, el(7)), cv2.MORPH_CLOSE, el(31)) * hell
        if rest is not None: zu = zu * (cv2.dilate(rest, el(5)) == 0)
        n, lab, st, _ = cv2.connectedComponentsWithStats(zu.astype(np.uint8), connectivity=8); aus = np.isin(lab, [i for i in range(1, n) if st[i, 4] > 500 and fest[lab == i].mean() > .15])
        n, lab, st, _ = cv2.connectedComponentsWithStats(cv2.morphologyEx(self.schwarz(f, g).astype(np.uint8), cv2.MORPH_OPEN, el(5)), connectivity=8)
        nah = np.bincount(lab[cv2.dilate(((haar > 128) | fest).astype(np.uint8), el(13)) > 0], minlength=n)
        return aus | np.array([i > 0 and st[i, 4] > 200 and nah[i] > 40 for i in range(n)])[lab]

    def anschluss(self, neu, block):
        """Weiche Deckung (0..1) fuer ergaenzte Kleidung. Zum Raum hin laeuft sie weich aus, zu Haar und Hand (block) schliesst sie an: Zwei weiche Kanten
        nebeneinander liessen sonst eine helle Haarlinie stehen."""
        el = lambda k: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (k, k)); neu = neu.astype(np.uint8)
        return smooth(cv2.GaussianBlur((cv2.morphologyEx(neu | block, cv2.MORPH_CLOSE, el(7)) & cv2.dilate(neu, el(15))).astype(np.float32), (0, 0), 1.4), .35, .75)

    def moebel(self, f, m, d, haar):
        c = cv2.GaussianBlur(f, (0, 0), 2.2); lum = c @ Y; red = c[..., 2] - c[..., 1]
        gleich = self.v & (cv2.GaussianBlur(d, (0, 0), 2.2) < 15)
        frei = cv2.GaussianBlur((cv2.dilate(haar, np.ones((5, 5), np.uint8)) > 90).astype(np.float32), (0, 0), 1.2) < .3
        weg = ((gleich & (lum > 72)) | ((lum > 84) & (red < 15) & (m < 236)) | ((lum > 84) & (red < 15) & self.v & (cv2.GaussianBlur(d, (0, 0), 2.2) < 30))) & frei      # wo die Freistellung sicher ist (Hand, Schuerzenlogo), muss es wirklich wie das leere Zimmer aussehen
        weg = (weg & self.zone).astype(np.uint8)
        weg = cv2.morphologyEx(weg, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9)))
        zu = cv2.morphologyEx(np.pad(weg, 30, mode='edge'), cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (25, 25)))[30:-30, 30:-30] & self.zone      # Steckdose und Kanten mitnehmen
        zu &= (cv2.dilate(haar, np.ones((3, 3), np.uint8)) < 90).astype(np.uint8)
        n, lab, st, _ = cv2.connectedComponentsWithStats(zu, connectivity=8); H, W = zu.shape
        ok = np.array([i > 0 and st[i, 4] > 350 and (st[i, 0] <= 2 or st[i, 1] + st[i, 3] >= H - 2 or st[i, 0] + st[i, 2] >= W - 2) for i in range(n)])      # nur, was am Bildrand haengt
        return smooth(cv2.GaussianBlur(cv2.dilate(ok[lab].astype(np.uint8), np.ones((3, 3), np.uint8)).astype(np.float32), (0, 0), 1.4), .2, .8)
