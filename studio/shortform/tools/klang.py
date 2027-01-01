"""Ruhige Filmmusik, die nahtlos in sich selbst zurueckfuehrt (geschlossene Schleife), plus leise Geraeusche. Alles selbst erzeugt, keine Fremdlizenz.
musik(laenge, wende, ton, art): laenge und wende in Sekunden. Bis zur Wende h-Moll, offen; der letzte Mollakkord haelt den Atem an, genau auf der Wende loest D-Dur ihn auf.
Der letzte Akkord (Fis) zieht zurueck in den ersten Takt. art: 'harfe' (fliessend), 'klavier' (Filzklavier, sparsam, Cello), 'weit' (Streicher, Puls, Horn).
Ausgabe: Stereo, -18 LUFS, Spitzen unter -2 dB. geraeusch(art): mono, trocken."""
import numpy as np
from scipy.signal import lfilter, freqz
from scipy.ndimage import maximum_filter1d, minimum_filter1d, uniform_filter1d
SR = 48000
hz = lambda m: 440. * 2 ** ((m - 69) / 12)


def rauschen(n, rng, lo, hi, steil=4):
    """Rauschen in einem weichen Band"""
    f = np.fft.rfftfreq(n, 1 / SR) + 1e-3; y = np.fft.irfft(np.fft.rfft(rng.normal(0, 1, n)) / np.sqrt((1 + (lo / f) ** steil) * (1 + (f / hi) ** steil)), n); return y / (y.std() + 1e-12)


# ---------- Instrumente ----------
def schwinger(f, a, tau, n):
    """Summe abklingender Sinustoene (Frequenz, Staerke, Abklingzeit): genau gestimmt, ohne Spiegeltoene"""
    y = np.zeros(n); s = np.zeros(n); s[0] = 1
    for fi, ai, ti in zip(f, a, tau):
        if fi < 11000 and ai > 2e-4: r = np.exp(-1 / (ti * SR)); w = 2 * np.pi * fi / SR; y += lfilter([0, ai * r * np.sin(w)], [1, -2 * r * np.cos(w), r * r], s)
    return y * np.minimum(1, np.arange(n)[::-1] / (.25 * n))


def harfe(m, v, rng):
    f = hz(m); k = np.arange(1, 25); a = abs(np.sin(k * np.pi * .37)) / k ** 1.05 * np.exp(-k * f / (3000 + 4000 * v)); tau = 1.25 * 2 ** (-(m - 54) / 17) / (1 + .1 * k ** 1.25); n = int(SR * min(4.5, 5 * tau[0]))
    y = .7 * schwinger(f * k, a, tau, n) + .3 * schwinger(f * k * 1.0005, a, tau * 1.5, n); g = int(.03 * SR)
    y += .05 * schwinger((118, 205, 322), (1, .8, .5), (.05, .04, .03), n); y[:g] += .012 * rauschen(g, rng, 900, 3500) * np.exp(-np.arange(g) / 260); return y * v


def klavier(m, v, rng):
    """Filzklavier: zwei Saiten je Ton, leicht gespreizte Obertoene, Klang faellt erst schnell, dann langsam; Filz und Mechanik leise hoerbar"""
    f = hz(m); k = np.arange(1, 23); B = 2.2e-4 * 2 ** ((m - 60) / 14); fk = f * k * np.sqrt((1 + B * k * k) / (1 + B)); a = abs(np.sin(k * np.pi / 7.6)) / k * np.exp(-(fk / (1300 + 3200 * v)) ** 1.1); a /= a.max()
    tau = 1.5 * 2 ** (-(m - 54) / 15) / (1 + .12 * k); n = int(SR * 4.8); y = .62 * schwinger(fk, a, tau * .45, n) + .22 * schwinger(fk * 1.0002, a, tau * 1.7, n) + .22 * schwinger(fk * .9998, a, tau * 1.6, n)
    y *= 1 - np.exp(-np.arange(n) / 130); g = int(.12 * SR); y[:g] += .02 * rauschen(g, rng, 90, 420) * np.exp(-np.arange(g) / 900); return y * v


def celesta(m, v, rng): return schwinger(hz(m + 12) * np.array((1, 2, 4)), (1, .16, .07), (.9, .4, .15), int(SR * 3)) * v


def ensemble(m, d, v, rng, spieler=7, auf=.9, ab=1.3, horn=False, dunkel=1700.):
    """Gestrichen oder geblasen: mehrere Spieler mit eigenem Vibrato, eigener Stimmung und eigenem Einsatz; Obertoene laufen durch einen Korpus. Ergebnis (n, 2)"""
    f = hz(m); k = np.arange(1, max(3, int(8000 / f))); fk = f * k; b = lambda c, q, g: g * np.exp(-.5 * (np.log2(fk / c) / q) ** 2)
    a = np.exp(-fk / 800) * (1 + b(480, .5, .8)) if horn else k ** -.9 * (1 + (fk / dunkel) ** 2) ** -.75 * (1 + b(280, .25, .5) + b(520, .3, .4) - b(1500, .4, .4) + b(2500, .4, .35))
    p = np.arange(4097) / 4096; ph = rng.uniform(0, 2 * np.pi, len(k)); tab = (a[:, None] * np.sin(2 * np.pi * k[:, None] * p + ph[:, None])).sum(0); tab /= tab.std()
    n = int(SR * (d + ab)); t = np.arange(n) / SR; out = np.zeros((n, 2))
    for s in range(spieler):
        vib = (.0011 if horn else .0026) * np.clip((t - .35) / .9, 0, 1) * np.sin(2 * np.pi * rng.uniform(4.7, 5.7) * t + rng.uniform(0, 6)); zieh = np.interp(t, np.linspace(0, d + ab, 6), rng.normal(0, .0007, 6))
        y = np.interp((np.cumsum(f * (1 + rng.normal(0, .0011) + vib + zieh)) / SR + rng.random()) % 1, p, tab); e = rng.uniform(0, .06) * min(1, auf)
        h = np.sin(np.pi / 2 * np.clip((t - e) / auf, 0, 1)) ** 2 * np.cos(np.pi / 2 * np.clip((t - d) / ab, 0, 1)) ** 2 * (1 + .1 * np.interp(t, np.linspace(0, d + ab, 7), rng.normal(0, 1, 7))); q = (s + .5) / spieler - .5
        out += (y * h)[:, None] * np.sqrt((.5 - q * .8, .5 + q * .8))
    return out / np.sqrt(spieler) * v


def schlag(v, n=int(SR * 2.2)):
    """weiche grosse Trommel: tief, aber mit Anteil um 110 bis 200 Hz, damit auch ein Handy sie zeigt"""
    t = np.arange(n) / SR; p = 2 * np.pi * np.cumsum(55 + 20 * np.exp(-t * 22)) / SR; h = np.minimum(1, t / .008) * np.clip((n / SR - t) / .4, 0, 1)
    return (np.sin(p) * np.exp(-t * 2.6) + .5 * np.sin(1.593 * p) * np.exp(-t * 4.5) + .35 * np.sin(2.136 * p) * np.exp(-t * 6) + .2 * np.sin(2.92 * p) * np.exp(-t * 9)) * h * v * .6


# ---------- Satz ----------
# Bass, Streichersatz (vier Stimmen, kleinste Schritte), Brechung, Melodie [(Anteil des Takts, Ton)]
AKK = {'h': (35, (54, 59, 62, 66), (47, 54, 59, 62, 66, 73), ((0, 78), (.5, 73), (.75, 74))), 'G7': (43, (55, 59, 62, 66), (43, 50, 59, 62, 66, 71), ((0, 71), (.5, 74))), 'e': (40, (55, 59, 64, 67), (40, 47, 55, 59, 64, 71), ((0, 76), (.5, 79), (.75, 78))),
       'h/D': (38, (54, 59, 62, 66), (50, 54, 59, 62, 66, 71), ((0, 74), (.5, 78))), 'A4': (33, (57, 62, 64, 69), (45, 52, 57, 62, 64, 69), ((0, 76), (.5, 74))), 'D': (38, (57, 62, 66, 69), (50, 57, 62, 66, 69, 74), ((0, 78), (.5, 81))),
       'A/C': (37, (57, 61, 64, 69), (49, 57, 61, 64, 69, 73), ((0, 76), (.5, 73))), 'G': (43, (59, 62, 67, 71), (43, 50, 59, 62, 67, 74), ((0, 74), (.5, 79))), 'D/F': (42, (57, 62, 66, 69), (42, 50, 57, 62, 66, 69), ((0, 78), (.5, 74))),
       'F4': (42, (54, 59, 61, 66), (42, 49, 54, 59, 61, 66), ((0, 71),)), 'F': (42, (54, 58, 61, 66), (42, 49, 54, 58, 61, 66), ((0, 70),))}
MOLL = {2: 'h A4', 3: 'h G7 A4', 4: 'h G7 e A4', 5: 'h G7 e h/D A4', 6: 'h G7 e h/D G7 A4', 7: 'h G7 e h/D G7 e A4'}
DUR = {1: 'D', 2: 'D G', 3: 'D A/C G', 4: 'D A/C G D/F', 5: 'D A/C G D/F G'}


def plan(L, w, b0):
    """Takte so legen, dass die Wende genau auf einer Eins liegt und beide Haelften fast gleich schnell gehen: [(Beginn, Dauer, Schlaege, Akkord)]"""
    w = float(np.clip(w, .2 * L, .8 * L)); _, n1, n2 = min((abs(np.log(w / a * c / (L - w))) * 3 + abs(np.log(L / (a + c) / b0)) + .05 * (a % 4 > 0) + .05 * (c % 4 > 0), a, c) for a in range(4, 31) for c in range(4, 31))
    teil = lambda n, kmax: (lambda k: [4] * (k - 1) + [n - 4 * (k - 1)] if n >= 6 else [n - 2, 2])(min(kmax, max(2, round(n / 4)))); A, D = teil(n1, 7), teil(n2, 6); P = []; t = 0.
    for s, c, z in [(s, c, w / n1) for s, c in zip(A, MOLL[len(A)].split())] + [(s, c, (L - w) / n2) for s, c in zip(D[:-1], DUR[len(D) - 1].split())] + [(D[-1] / 2, c, (L - w) / n2) for c in ('F4', 'F')]: P.append((t, s * z, s, c)); t += s * z
    return P, w


def musik(laenge, wende, ton=0, art='harfe', seed=1):
    rng = np.random.default_rng(seed); n = int(round(laenge * SR)); Y = np.zeros((n, 2)); H = np.zeros((n, 2)); P, w = plan(laenge, wende, {'harfe': .68, 'klavier': .84, 'weit': .74}[art])
    kraft = lambda t: np.interp(t % laenge, (0, .8 * w, w - .5, w, w + .4 * (laenge - w), laenge - 2.2, laenge), (.56, .72, .8, 1, .88, .56, .5))

    def rein(y, t, pan=0., g=1., hall=.3):                                 # Ueberhang laeuft vorne wieder hinein: so entsteht die Schleife
        y = y if y.ndim == 2 else y[:, None] * np.sqrt((.5 - pan / 2, .5 + pan / 2)); i = (int(round(t * SR)) + np.arange(len(y))) % n; np.add.at(Y, i, y * g); np.add.at(H, i, y * g * hall)
    lage = lambda m: (m - 62) / 45; hand = lambda: rng.normal(0, .007)
    for j, (t, d, s, c) in enumerate(P):
        bass, satz, br, mel = AKK[c]; hell = t >= w - .01; z = d / s; k = kraft(t + .3); vor = P[j + 1][0] >= w - .01 and not hell if j + 1 < len(P) else False; ende = c == 'F'
        # Fundament: Kontrabass und Cello eine Oktave darueber (das Cello traegt auf dem Handy)
        if c != 'F': L2 = d * (2 if c == 'F4' else 1); rein(ensemble(bass + ton, L2, .05 * k, rng, 1, .35, .7, dunkel=700), t, hall=.15); rein(ensemble(bass + 12 + ton, L2, .055 * k, rng, 2, .5, .8, dunkel=1500), t, hall=.3)
        for i, m in enumerate(satz):                                        # Streicher: drei in 'harfe', zwei in 'klavier', alle vier gross in 'weit'
            if i in {'harfe': (0,), 'klavier': (0, 3), 'weit': ()}[art]: continue
            g = {'harfe': .045, 'klavier': .045, 'weit': .05}[art] * (1.15 if hell else 1); auf = min(.45 * d, 1.1 if not hell else .6); rein(ensemble(m + ton, d, g * k, rng, 7 if art == 'weit' else 5, auf, .7 if c == 'F4' else 1.3, dunkel=3200 if hell else 2100), t, hall=.5)
        if vor: rein(ensemble(satz[3] + 12 + ton, d - .12, .022, rng, 5, d * .95, .25, dunkel=2400), t, hall=.5)                     # Anschwellen in die Wende
        if art == 'harfe':
            fig = (0, 1, 2, 3, 5, 4, 3, 2) if j % 2 == 0 else (0, 2, 3, 4, 5, 4, 2, 3); N = int(round(s * 2)) - (1 if vor else 0)
            for q in range(N): i = fig[q % 8]; rein(harfe(br[i] + ton, (.26 if q % 8 == 0 else .2 + .03 * (q % 2 == 0)) * k * rng.uniform(.88, 1.08), rng), t + q * z / 2 + hand(), lage(br[i]), hall=.34)
            for a, m in mel: rein(harfe(m + ton, .3 * k, rng), t + a * d + hand(), .25, hall=.5); rein(celesta(m + ton, .06 * k, rng), t + a * d, -.25, hall=.7) if hell else None
        if art == 'klavier':
            for q, i in enumerate((0, 2, 3, 2, 1, 3)[:max(1, int(s) - (1 if vor else 0))]): rein(klavier(br[i] + ton, (.21 if q == 0 else .17) * k * rng.uniform(.9, 1.08), rng), t + q * z + hand(), -.25 + .5 * lage(br[i]), hall=.28)
            for a, m in mel: rein(klavier(m + ton, .36 * k * rng.uniform(.93, 1.05), rng), t + a * d + .012 + hand(), .2, hall=.42)
            if hell and not ende: rein(klavier(br[4] + ton, .15 * k, rng), t + .035, .1); rein(ensemble(mel[0][1] - 12 + ton, d, .024 * k, rng, 2, .5, .9, dunkel=2000), t, hall=.5)
        if art == 'weit':
            for q in range(int(round(s * 2))): rein(ensemble((bass + 12 if bass < 38 else bass) + (7 if q % 4 == 2 and c not in ('A/C', 'D/F', 'h/D') else 0) + ton, .1, (.062 if q % 2 == 0 else .04) * k, rng, 3, .03, .22, dunkel=800), t + q * z / 2 + hand(), hall=.45)
            for a, m in mel: rein(ensemble(m - (12 if hell else 0) + ton, d * (1 - a if len(mel) == 1 or a == .75 or len(mel) == 2 and a == .5 else .5 if a == 0 else .25), (.022 if ende else .05 if hell else .02) * k, rng, 3, .25 if hell else .5, .7, horn=hell), t + a * d, hall=.7)
            if hell and not ende: rein(schlag(.16 * k), t, hall=.35)
    rein(schlag(.34 if art == 'weit' else .2), w, hall=.4)                  # die Wende: weicher Schlag und ein aufgefaecherter Dur-Akkord
    for i, m in enumerate((62, 66, 69, 74, 78, 86)): rein({'harfe': harfe, 'klavier': klavier, 'weit': celesta}[art](m + ton, {'harfe': .12, 'klavier': .09, 'weit': .022}[art], rng), w + i * .055, -.4 + .16 * i, hall=.6)
    # Saal: Hoehen verklingen frueher als Tiefen; dann Summe: tiefes Rumpeln weg, 2 bis 4,5 kHz etwas Platz fuer die Stimme. Alles im Kreis gerechnet
    m = int(SR * 3.2); t = np.arange(m) / SR; f = np.fft.rfftfreq(n, 1 / SR) + 1e-3
    saal = lambda: sum(g * rauschen(m, rng, lo, hi) * 10 ** (-3 * t / rt) for lo, hi, rt, g in ((140, 500, 2.5, 1), (500, 2000, 2.1, .9), (2000, 6000, 1.3, .7))) * np.clip(t / .02, 0, 1); mitte = saal()
    for c in (0, 1):
        ir = .55 * mitte + .83 * saal(); ir /= np.sqrt((ir ** 2).sum()); h = np.zeros(n); np.add.at(h, (np.arange(m) + int(.022 * SR)) % n, ir)
        G = (1 + (34 / f) ** 6) ** -.5 * (1 + (f / 10500) ** 6) ** -.5 * 10 ** ((-2.5 * np.exp(-.5 * (np.log2(f / 3000) / .55) ** 2) + 1.5 * np.exp(-.5 * (np.log2(f / 220) / .7) ** 2)) / 20); Y[:, c] = np.fft.irfft((np.fft.rfft(Y[:, c]) + .45 * np.fft.rfft(H[:, c]) * np.fft.rfft(h)) * G, n)
    K = abs(freqz((1.53512486, -2.69169619, 1.19839281), (1, -1.69065929, .73248077), f, fs=SR)[1] * freqz((1, -2, 1), (1, -1.99004745, .99007225), f, fs=SR)[1])
    for _ in range(3):                                                      # auf -18 LUFS, sanfter Begrenzer mit Vorausschau (im Kreis)
        Y *= 10 ** ((-18 + .691 - 10 * np.log10(sum(np.mean(np.fft.irfft(np.fft.rfft(Y[:, c]) * K, n) ** 2) for c in (0, 1)))) / 20)
        a = np.minimum(1, .75 / maximum_filter1d(abs(Y).max(1), 1441, mode='wrap')); Y *= uniform_filter1d(minimum_filter1d(a, 1441, mode='wrap'), 1441, mode='wrap')[:, None]
    return Y


# ---------- Geraeusche ----------
def geraeusch(art, seed=1):
    """schwung: Haar streicht durch die Luft. buegel: Holzbuegel mit Metallhaken. klick: Clip rastet ein. tiefer_schlag: weicher tiefer Schlag"""
    rng = np.random.default_rng(seed)
    if art == 'schwung':                                                    # Band wandert hinauf und wieder hinunter, feine Koernung wie Seide
        n = int(SR * .95); t = np.linspace(0, 1, n); lage = np.sin(np.pi * t ** .75) ** 2; y = sum(rauschen(n, rng, c / 1.35, c * 1.35) * np.exp(-.5 * ((np.log2(c) - np.log2(520) - 2.1 * lage) / .55) ** 2) / (c / 500) ** .4 for c in 400 * 2 ** np.arange(0, 3.6, .4))
        y *= np.sin(np.pi * t ** .8) ** 2.2 * (1 + .22 * np.clip(rauschen(n, rng, 5, 24), -2, 2)); return y / abs(y).max() * .13
    if art == 'buegel':
        y = schwinger((412, 655, 1090, 1630), (.8, .6, .3, .12), (.022, .016, .010, .007), int(SR * .6)); z = schwinger((1874, 1889, 3127, 4710), (.11, .1, .07, .03), (.13, .11, .07, .04), int(SR * .6) - 1400); y[1400:] += z
        y[:960] += .1 * rauschen(960, rng, 400, 2500) * np.exp(-np.arange(960) / 150); y[:48] *= np.linspace(0, 1, 48); return y / abs(y).max() * .2
    if art == 'klick':                                                      # zwei Kontakte, 26 ms auseinander
        n = int(SR * .2); y = np.zeros(n)
        for s, g in ((0, .45), (1250, 1.)): y[s:] += g * schwinger(np.array((980, 2240, 3480, 5150)) * rng.uniform(.98, 1.02), (.5, .5, .3, .12), (.008, .006, .005, .003), n - s); y[s:s + 480] += g * .12 * rauschen(480, rng, 900, 5000) * np.minimum(1, np.arange(480) / 20) * np.exp(-np.arange(480) / 80)
        return y / abs(y).max() * .2
    if art == 'tiefer_schlag': y = schlag(1.); y[:2400] += .03 * rauschen(2400, rng, 150, 600) * np.minimum(1, np.arange(2400) / 200) * np.exp(-np.arange(2400) / 500); return y / abs(y).max() * .45
    raise ValueError(art)
