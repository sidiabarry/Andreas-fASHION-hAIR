# Strang F: Goldfeld auf der Extensions-Seite

Zuerst lesen: `00-leitlinie.md` und `B-extensions-techniken.md` (F setzt auf den zusammengeführten Strang B auf). Auftrag der Auftraggeberin: das goldene Partikelfeld auch auf der Extensions-Seite, „auf dem höchsten Level, das geht“.

Ihr Wunschbild: „Tausende Punkte werden per WebGL2 direkt auf der Grafikkarte berechnet. Jeder Abschnitt hat eine Zielfigur, und beim Scrollen fließen die Punkte von einer Figur zur nächsten. Maus, Scrollen und Tippen stoßen die Punkte an, danach finden sie federnd zurück in ihre Form. Läuft ein Gerät zu langsam, zeigt das Feld automatisch weniger Punkte.“

## 1. Befund

Geprüft: `src/components/fx/engine.ts`, `shapes.ts`, `AtelierField.tsx`, `FieldMount.tsx`, `motion.ts`, die Regeln `.fx-canvas` in `home.css`; live `/de` (Desktop 1440×900, Handy 390×844, je sieben bzw. vier Scrollstellen, Aufnahme 0,7 s und 3,1 s nach dem Scrollen) und `/de/extensions`.

- **F1** `/de`, Desktop, y 1500: Ausschnitt linke Spalte in Originalgröße
- **F2** dieselbe Stelle, nur die Leinwand auf dunklem Grund (Seite ausgeblendet)

| Nr. | Was ist | Folge für F |
| --- | --- | --- |
| 1 | Die Extensions-Seite hat kein Feld (`fx-live` fehlt, keine `data-fx`-Szene). | Alles neu einzuhängen. |
| 2 | Die Stile der Leinwand stehen in `home.css` (`.fx-canvas`), das die Extensions-Seite nicht lädt. | Eigene Klasse und eigene Stile nötig; `.fx-canvas` nicht wiederverwenden (sonst hängt das Aussehen davon ab, ob vorher die Startseite besucht wurde). |
| 3 | Mischung heute: in WebGL additiv (`blendFunc(ONE, ONE)`), im Browser `mix-blend-mode: multiply` bei 85 % über dem Inhalt (`z-index: 3`). | Auf Elfenbein hebt sich das auf: dichte Stellen werden hell und verschwinden. Sichtbar bleibt blasser, gelblicher Staub (F1). Die Figur (Tresse, F2) ist auf der Seite nicht zu erkennen. |
| 4 | Die Leinwand liegt **über** dem Inhalt: Punkte stehen auf Fließtext und Knöpfen (F1). | Für die Extensions-Seite nicht zulässig. |
| 5 | Die Figur steht fest im Bildschirm (Lage in Bildschirm-Koordinaten); der Inhalt scrollt darunter durch. | Trifft unweigerlich Text und Fotos. |
| 6 | Bewegung wird im Shader aus der Zeit berechnet (Überblenden in 2,1 s mit Versatz und Bogen). Es gibt keinen Zustand je Punkt, also **kein Federn**: Die Verdrängung am Zeiger klingt nur ab. | Federndes Zurückfinden braucht Ort und Geschwindigkeit je Punkt. |
| 7 | **Tippen** hat keine eigene Wirkung (`pointerdown` wird wie eine Zeigerbewegung behandelt). **Scrollen** wirkt nur auf die frei aufsteigenden Punkte, nicht auf die Figur. | Beides ergänzen. |
| 8 | **Keine Selbstregelung:** Die Punktzahl hängt nur von Breite und Kernzahl ab (4200 / 8000 / 12 000, mal 0,7 bei höchstens vier Kernen). `frames` wird gezählt, aber nicht ausgewertet. | Ergänzen. |
| 9 | Gezeichnet wird immer, auch wenn die Szene unsichtbar ist. Angehalten wird nur bei Hintergrund-Tab, Pause-Schalter, reduzierter Bewegung. | Schlafen ergänzen. |
| 10 | Bei verlorenem WebGL-Kontext wird die Leinwand versteckt und kommt nicht zurück. | Wiederherstellen ergänzen. |
| 11 | Gut und zu übernehmen: ein Draw-Call, Pixeldichte-Deckel (1,5 Touch, 1,75 Maus), Nachladen erst nach `load` und Leerlauf, eigener Code-Teil, `aria-hidden`, `pointer-events: none`, kein Feld bei reduzierter Bewegung, Figuren mit festem Startwert. | Beibehalten. |
| 12 | Messung in Playwright (Software-Grafik): Startseite 42 Bilder in 2 s am Desktop, 120 am Handy. | Vergleichswert für die Abnahme ohne echte Grafikkarte. |

## 2. Maßstäbe (aus Kenntnis, nicht tagesaktuell geprüft)

- **Ausgezeichnete WebGL-Seiten** (Active Theory, Resn, Lusion): Partikel als ein durchgehendes Leitmotiv, das je Kapitel eine Form annimmt und nie über Lesetext liegt. Übernommen: ein Motiv, feste Orte, Ruhe im Text.
- **Hermès, Cartier:** Bewegung als kleine, genaue Geste am Rand, nie als Effekt über der Ware. Übernommen: das Feld schweigt bei Preisen, Tabellen, Formularen.
- **Blattgold und Streugold der Buchmalerei:** Gold auf hellem Grund wirkt durch dunklere Ränder und Dichte, nicht durch Leuchten. Übernommen für die Mischung auf Elfenbein.

## 3. Zielbild

### 3.1 Idee: die Goldnaht

Ein Motiv führt durch die Seite: **loses Haar → Faden → die Kante der jeweiligen Technik → Siegel.** Im Kopf fällt Haar aus Goldstaub um den Film-Bogen. Darunter sammelt es sich zu einem feinen Faden, der als Trennlinie zwischen den Abschnitten liegt. Über jedem Technik-Kapitel formt der Faden die Befestigung genau dieser Technik, rechts fällt ein Stück Haar daraus. Am Ende schließt sich der Staub zum Phönix.

Die Figuren liegen **in der Seite**, nicht im Bildschirm: Sie sitzen an der Oberkante ihres Abschnitts und scrollen mit. So steht das Feld immer im freien Raum zwischen den Abschnitten und nie auf Text.

### 3.2 Dramaturgie

Anker ist die Oberkante des Abschnitts über die Breite seines `.af-wrap` (im Kopf der Rundbogen). Klassen und Sprungmarken wie in Strang B; hat B anders benannt, gilt der Abschnitt sinngemäß.

| Abschnitt | Figur | Lage und Größe | Punkte, Deckkraft |
| --- | --- | --- | --- |
| Kopf `.xe-hero` | `strands` (Haarfall, vorhanden) | Anker `.xe-hero__film`. Wirbel 8 % der Bogenhöhe über dem Scheitel, Breite 1,5 × Bogenbreite, reicht bis 20 % unter den Bogen. Der Bogen verdeckt die Mitte: sichtbar sind die Strähnen links, rechts und darunter. | alle Formpunkte, 0.75 (Handy 0.55) |
| Übersicht `#techniken` | `thread` (Faden, vorhanden) | Oberkante, Inhaltsbreite, Wellenhöhe 14 px | 0.7 |
| Finder `#finder` | Faden | Oberkante. Sobald die Karte des Finders die Bildschirmmitte erreicht: **schweigt**. | 0.5, dann 0 |
| Kapitel `#technik-<id>` (sieben) | Kante der Technik (neu, 3.3) mit Saum | Kante auf der Oberkante über die Inhaltsbreite. Desktop: Saum aus Haar nur im rechten Drittel (Spalten 9–12), 220 px lang, in den freien Raum neben dem Kapitelkopf. Handy: Saum über die ganze Breite, 28 px lang. | 0.8 |
| Vergleich | Faden | Oberkante, dann **schweigt** | 0.5, dann 0 |
| Farbe `.xe-color` | Faden, Farbe läuft von Tiefgold über Kupfer nach Champagner | Oberkante | 0.7 |
| Packungen `#packungen` | **schweigt** | – | 0 |
| Fragen | **schweigt** | – | 0 |
| Anfrage (`ExtensionsInquiry`) | `phoenix` (vorhanden) als Siegel | mittig in der Lücke über dem Abschnitt, 96 px hoch (Handy 72 px) | 0.6 |

- **Welche Figur gilt:** die, deren Anker einer gedachten Linie bei 30 % der Bildschirmhöhe am nächsten liegt, solange der Anker zwischen −20 % und 85 % der Höhe steht. Liegt kein Anker in diesem Bereich, löst sich die letzte Figur in Staub auf und das Feld schweigt.
- **Schweigen** heißt: Deckkraft 0, danach Stillstand (kein Bild wird mehr berechnet).
- 12–15 % der Punkte sind immer freier Staub (langsame Drift, Deckkraft 0.25), solange eine Figur steht.
- **Kür, erst nach bestandener Abnahme:** In der Übersicht wird der Faden zur Kante der Technik, deren Zeile unter Zeiger oder Fokus steht (Zuhören an `#techniken li a`, ohne Markup zu ändern).

### 3.3 Sieben neue Figuren: die Kante je Technik

Formraum: x von −1 bis 1 über die Inhaltsbreite, y in derselben Einheit, Kante bei y = 0, Saum nach unten. Jede Figur gibt es als `wide` (Desktop, Saum nur für x > 0.42, Länge 0.36) und `narrow` (Handy, Saum überall, Länge 0.16). Fester Startwert. Punkte so verteilt, dass **jeder Anfangsteil der Liste die ganze Figur dünner zeigt** (nötig für die Selbstregelung). Verteilung: Kante 45 %, Saum 40 %, Staub 15 %.

Die Zeichen entsprechen denen der Technik-Tafeln (Strang C, Tabelle „Am Kopf im Fenster“).

| Figur | Kante | Woran man sie erkennt |
| --- | --- | --- |
| `kante-clip` | Doppelte Linie (Abstand 0.006); drei Clips bei x = −0.6, 0, 0.6: Umriss 0.11 × 0.035 mit abgerundeten Ecken, darunter je sechs Zähne (Länge 0.03) | Kamm-Zähne |
| `kante-thin` | **Eine** einzelne Punktreihe; sechs kleine Ringe (Durchmesser 0.022) sitzen auf der Linie | hauchdünne Linie |
| `kante-genius` | Zwei Linien im Abstand 0.02, dazwischen Zickzack (Periode 0.03); sechs Ringe darüber | flache, genähte Naht |
| `kante-butterfly` | Band 0.045 hoch als Rautengitter (Masche 0.02) zwischen zwei Randlinien; sechs Ringe am oberen Rand; Saumhaar beginnt am **oberen** Rand und fällt über das Band | Netz |
| `kante-invisible` | Drei Streifen 0.5 × 0.03 (Umriss gestrichelt), darin locker verteilte Punkte als Haarwurzeln; das Saumhaar tritt **aus** den Streifen | Haar wächst aus dem Tape |
| `kante-tape` | Drei Paare aus zwei Streifen 0.5 × 0.035, der hintere um 0.015 nach oben versetzt und gestrichelt | Sandwich |
| `kante-keratin` | Keine Linie. Neun Tropfen (0.02 × 0.06) im gleichen Abstand, aus jedem fällt ein eigenes schmales Strähnenbündel | einzelne Strähnen |

Saumhaar bekommt die Lebensart „Strähne“ (wiegt sich, Spitzen stärker), die Kante bleibt ruhig. Prüfstein: Bei 1240 px Inhaltsbreite und 9000 Punkten erkennt man jede Kante ohne Beschriftung; bei 390 px und 3200 Punkten bleiben Clip, Netz, Sandwich und Tropfen unterscheidbar.

### 3.4 Gold auf hellem Grund

Die Leinwand liegt **hinter** dem Inhalt und wird normal gemischt. Kein `mix-blend-mode`, keine Deckkraft per CSS.

- **Mischung in WebGL:** vormultipliziertes „über“ (`blendFunc(ONE, ONE_MINUS_SRC_ALPHA)`). Dichte macht das Gold tiefer statt heller.
- **Goldtöne:** Tiefgold `#8c5e06` (tragende Punkte, 55 %), Altgold `#b9851a` (30 %), Lichtgold `#d6a436` (12 %), Champagner `#e9cf96` nur für unscharfe, große Punkte; Kupfer `#a4481c` nur über `heat` (Abschnitt Farbe).
- **Punkt:** scharfer Kern mit weichem Rand, 1.6–2.6 CSS-Pixel, Deckkraft 0.55–0.9. **Tiefenunschärfe:** ferne Punkte bis 9 px bei höchstens 0.12 Deckkraft.
- **Relief:** zweiter Durchgang als Schatten (dieselben Punkte, 1.5 px nach rechts unten versetzt, `#5a3d0a`, Deckkraft 0.07). Licht von links oben wie in den Tafeln. Entfällt als Erstes, wenn die Bildrate sinkt.
- **Glanz:** höchstens 1,5 % der Punkte blitzen 250 ms champagnerhell auf. Kein dauerndes Funkeln.

### 3.5 Lesbarkeit und Fotos

1. Inhalt liegt über der Leinwand (`z-index`). Fotos, Filme, Tafeln, weiße Karten sind deckend und verdecken das Feld von selbst.
2. Figuren stehen nur an drei Orten: in der Lücke über einem Abschnitt, im freien rechten Drittel des Kapitelkopfs (Desktop), um den Film-Bogen.
3. **Ruhezonen:** Elemente mit `data-gf-quiet` (Kopftexte, Listen, Links nahe einer Figur). Um ihr Rechteck, erweitert um 12 px, werden Punkte weggedrückt; innerhalb ist die Deckkraft 0, mit 24 px weichem Rand. Bis zu sechs sichtbare Ruhezonen gleichzeitig.
4. Unter der Kopfzeile (oberste 88 px) ist die Deckkraft 0.
5. Kein Punkt über Preis, Knopf, Formular, Tabelle. Die Kontrastwerte der Tokens bleiben unberührt.

### 3.6 Verhalten

Jeder Punkt hat Ort und Geschwindigkeit. Gerechnet wird auf der Grafikkarte (Transform Feedback, zwei Puffer im Wechsel), gezeichnet in einem Draw-Call (zwei mit Schatten).

| Kraft | Wert |
| --- | --- |
| Feder zum Ziel | Eigenfrequenz 8.5 rad/s, je Punkt ± 15 % |
| Dämpfung | Dämpfungsgrad 0.62: ein sichtbares, kleines Überschwingen, Ruhe nach etwa 0,9 s |
| Zeiger | Im Umkreis von 110 px (Touch 90 px) Stoß nach außen, Stärke aus der Zeigergeschwindigkeit (höchstens 900 px/s), dazu 45 % quer (Wirbel) |
| Tippen, Klick | Ringwelle vom Punkt aus: läuft 0,5 s mit 520 px/s nach außen, stößt Punkte an der Front mit bis zu 380 px/s |
| Scrollen | Die Ziele wandern mit der Seite, die Punkte folgen mit Federverzug. Über 2400 px/s Scrolltempo werden 60 % der Strecke direkt mitgenommen. |
| Figurwechsel | Strom: Punkte lösen sich mit Versatz (0–0,45 s je Punkt, dazu 0,25 s entlang der Kante in Scrollrichtung); unterwegs wirkt ein Wirbelfeld, das ab 220 px Abstand voll greift und unter 24 px endet. Dauer höchstens 1,6 s. |
| Ruhe | Saumhaar wiegt sich (Ausschlag höchstens 0,6 % der Länge), Kante steht still. Nach 4 s ohne Eingabe halbe Bildrate. |
| Erscheinen | Nach dem Einhängen: verstreuter Staub, Deckkraft von 0 auf Ziel in 1,2 s, zugleich Sammeln zur ersten Figur (2 s). |

Zeitschritt höchstens 1/30 s, Geschwindigkeit höchstens 2600 px/s.

### 3.7 Leistung

| Punkt | Vorgabe |
| --- | --- |
| Startwerte | ab 1100 px: 9000 Punkte; 760–1099 px: 6000; darunter: 3200. Mal 0,7 bei höchstens vier Kernen. |
| Pixeldichte | höchstens 1,75 (Maus), 1,5 (Touch) |
| Selbstregelung | Gleitender Mittelwert der Bildzeit über 60 Bilder. Über 20 ms für 2 s: eine Stufe herunter. Stufen: Schatten aus → Pixeldichte 1,25 → Punkte × 0,75 (wiederholt bis mindestens 1500) → Pixeldichte 1. Unter 12 ms für 10 s: höchstens **eine** Stufe wieder hinauf. |
| Aufgeben | Bei 1500 Punkten unter 30 Bildern/s für 3 s: Feld blendet aus, Haarlinien von B kehren zurück. |
| Stillstand | Hintergrund-Tab, Schweigen, Pause-Schalter, Leinwand nicht im Bild |
| Laden | wie `FieldMount`: nach `load` und Leerlauf, eigener Code-Teil, kein CSS oder Skript im ersten Bild |
| Ohne WebGL2 | kein Feld, Seite unverändert (Haarlinien von B bleiben) |
| Kontext verloren | Leinwand ausblenden; bei `webglcontextrestored` einmal neu aufbauen |

### 3.8 Rücksicht

- `prefers-reduced-motion: reduce`: kein Feld (auch bei Wechsel der Einstellung im Betrieb).
- Pause-Schalter: Feld blendet in 360 ms aus und hält an; beim Fortsetzen blendet es wieder ein. (Ein eingefrorenes Bild würde beim Scrollen nicht mehr zur Seite passen.)
- Leinwand `aria-hidden="true"`, `pointer-events: none`. Zuhörer nur an `window`, alle `passive`, kein `preventDefault`, kein `touch-action`.
- Solange das Feld läuft, trägt `<html>` die Klasse `gf-live`. Nur dann blendet das CSS die Haarlinie über den Abschnitten aus, an denen eine Figur steht.

## 4. Bauteile

Bestehende Dateien in `src/components/fx/` werden **nicht geändert**, nur gelesen. So bleiben Startseite und „Über Andréia“ sicher gleich.

| Neu | Inhalt |
| --- | --- |
| `src/components/fx/GoldSeamMount.tsx` | Hängt das Feld nach `load` und Leerlauf ein (Muster von `FieldMount`), lädt `GoldSeam` dynamisch, importiert `gold-seam.css`. |
| `src/components/fx/GoldSeam.tsx` | Steuerung: Szenen aus `data-gf`, Anker und Ruhezonen je Bild lesen, Wahl der Figur, Zeiger, Tippen, Scrollen, Größe, Sichtbarkeit, Selbstregelung, `motion.ts`. Legt `window.__afhSeam` an (`frames`, `count`, `tier`, `frameMs`). |
| `src/components/fx/seamEngine.ts` | WebGL2: Rechnen mit Transform Feedback, Zeichnen, Schatten, Mischung nach 3.4, Kräfte nach 3.6. |
| `src/components/fx/seamShapes.ts` | Die sieben Kanten (3.3) in `wide` und `narrow`; `strands`, `thread`, `phoenix`, `dust` über `buildShape` und `samplePhoenix` aus `shapes.ts`. |
| `src/components/fx/gold-seam.css` | `.gf-canvas` (fest, ganzer Bildschirm, `z-index: 0`, ohne Zeigerereignisse), Einblenden über `opacity`, `.gf-live .xe > *:not(.gf-host) { position: relative; z-index: 1; }`, Ausblenden der Haarlinien unter `.gf-live`. |

Auf der Extensions-Seite (`page.tsx`): `<GoldSeamMount />` als erstes Kind von `main` (rendert `<div class="gf-host">`), dazu Attribute. Sie heißen `data-gf…` und nicht `data-fx…`, damit die bestehende Steuerung der Startseite nichts davon liest.

| Attribut | Bedeutung |
| --- | --- |
| `data-gf="<figur>"` | am Abschnitt: `strands`, `thread`, `kante-clip` … `kante-keratin`, `phoenix`, `none` (schweigt) |
| `data-gf-at="<selektor>"` | Anker innerhalb des Abschnitts statt seiner Oberkante (Kopf: `.xe-hero__film`) |
| `data-gf-a`, `data-gf-ma` | Deckkraft Desktop, Handy |
| `data-gf-heat` | Anteil Kupfer (Abschnitt Farbe: 0.6) |
| `data-gf-quiet` | Ruhezone (an Textblöcken und Links neben einer Figur) |

Wiederverwendet: `motion.ts` (`isPaused`, `prefersReducedMotion`, `onMotionChange`, `restoreMotionChoice`), `shapes.ts` (`buildShape`, `samplePhoenix`, `rng`).

## 5. Erlaubte Dateien

- `src/components/fx/`: nur die fünf neuen Dateien aus Abschnitt 4
- `src/app/[locale]/extensions/page.tsx`: nur `<GoldSeamMount />`, sein Import und `data-gf…`-Attribute

Nicht ändern: `engine.ts`, `shapes.ts`, `AtelierField.tsx`, `FieldMount.tsx`, `motion.ts`, `home.css`, `extensions.css`, `globals.css`, Markup und Klassen der Extensions-Seite, Startseite, „Über Andréia“. Keine neuen Texte.

## 6. Abnahme

**Unverändert**

- [ ] `git diff --stat` zeigt nur die fünf neuen Dateien und `extensions/page.tsx`; dort nur Import, eine Zeile Einhängen und Attribute.
- [ ] `/de` und `/de/ueber-andrea`: Bildvergleich vor und nach (Pause-Schalter an, sechs Scrollstellen) ohne Abweichung; `window.__afhField` läuft wie zuvor.
- [ ] `npm run verify` und `npm run build` ohne Fehler.

**Bild**

- [ ] Angesehen bei 1440×900, 1920×1080 und 390×844, je 12 Scrollstellen und in Bewegung (Aufnahmen 0,3 s, 1 s und 3 s nach dem Scrollen).
- [ ] Jede der sieben Kanten ist am Desktop ohne Beschriftung zu erkennen; am Handy bleiben Clip, Netz, Sandwich und Tropfen unterscheidbar.
- [ ] Auf Elfenbein wirkt das Feld als Gold mit Tiefe: dichte Stellen dunkler, keine gelben Flecken, kein Grauschleier.
- [ ] Im Kopf rahmt das Haar den Bogen; der Film ist nirgends überdeckt.
- [ ] In Finder, Vergleich, Packungen und Fragen ist kein Punkt zu sehen.

**Lesbarkeit**

- [ ] In jeder Ruhezone und über jedem Foto, Film, Preis, Knopf: Bildvergleich mit und ohne Feld zeigt höchstens 2 von 255 Abweichung je Farbkanal.
- [ ] axe ohne Verstöße auf `/de/extensions` und `/pt/extensions`, Desktop und Handy.
- [ ] Alle Links und Knöpfe bleiben bedienbar (kein Element der Seite verliert Klicks an die Leinwand).

**Verhalten**

- [ ] Zeiger: Punkte weichen aus und schwingen sichtbar einmal über ihr Ziel zurück; Ruhe nach höchstens 1,2 s.
- [ ] Tippen und Klick: eine Ringwelle läuft vom Punkt aus.
- [ ] Scrollen: Figur zieht nach und fängt sich; beim Wechsel fließen die Punkte als Strom zur nächsten Figur in höchstens 1,6 s.
- [ ] Erscheinen nach dem Laden ohne Aufblitzen.

**Leistung**

- [ ] Echte Grafikkarte, 1440×900: im Mittel mindestens 58 Bilder/s, 95 % der Bilder unter 20 ms, beim Scrollen und bei Zeigerbewegung (gemessen über `window.__afhSeam`).
- [ ] Handy-Nachbildung (390×844, Prozessor vierfach gedrosselt): im Mittel mindestens 50 Bilder/s nach der Selbstregelung; `tier` und `count` sinken nachweislich unter Last und steigen höchstens eine Stufe.
- [ ] Ohne echte Grafikkarte (Playwright): nicht weniger Bilder in 2 s als die Startseite in derselben Umgebung (Vergleichswerte aus dem Befund: 42 Desktop, 120 Handy).
- [ ] Hintergrund-Tab, Schweigen und Pause: `frames` steht still.
- [ ] Kein langer Task über 50 ms durch das Feld nach dem Einhängen (Leistungsaufzeichnung, 10 s Scrollen).
- [ ] LCP mit und ohne Feld: Unterschied höchstens 50 ms (Handy gedrosselt, Median aus drei Läufen). CLS-Anteil des Feldes 0.
- [ ] Code-Teil des Feldes höchstens 14 KB gzip; er wird erst nach `load` angefordert (Netzwerk-Protokoll).

**Rücksicht**

- [ ] `prefers-reduced-motion: reduce`: keine Leinwand im DOM, Haarlinien von B sichtbar.
- [ ] Pause-Schalter: Feld blendet aus, Haarlinien zurück; Fortsetzen blendet ein.
- [ ] Ohne WebGL2 (`--disable-gpu` bzw. Kontext verweigert): Seite vollständig, keine Fehlermeldung in der Konsole (Production).

## 7. Offene Punkte und Risiken

- **Strang B:** F hängt an den Abschnitten, Sprungmarken und dem freien rechten Drittel des Kapitelkopfs aus B. Weicht B ab, zuerst die Anker anpassen; Markup von B wird nicht geändert.
- **Kopfzeile:** Sie hat `backdrop-filter`. Eine bewegte Leinwand darunter lässt den Browser die Unschärfe je Bild neu rechnen. Wenn die Messung das zeigt, bleibt die oberste Zone frei (Deckkraft 0 ist schon vorgesehen) und die Leinwand beginnt 88 px tiefer.
- **Transform Feedback** ist die aufwendigste Stelle. Schlägt der Aufbau fehl, gibt es kein Feld (kein stiller Ersatz mit anderer Bewegung).
- **Kitsch-Grenze im Kopf:** Der Haarfall um den Bogen ist die auffälligste Figur. Wirkt er in der Abnahme zu viel, Deckkraft auf 0.5 senken, Figur behalten.
- **Startseite:** Der Befund (Punkte über Text, Figur auf Hell nicht erkennbar) gilt dort weiter. Ob die Startseite später auf dieselbe Technik umzieht, entscheidet die Auftraggeberin; nicht Teil von F.
- Die Zeichen der Kanten folgen den Methodentexten und Strang C; die genaue Setzweise im Atelier ist nicht bestätigt, die Figuren bleiben schematisch.
