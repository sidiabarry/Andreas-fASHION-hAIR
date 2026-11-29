# Strang C: Technik-Tafeln aufpolieren

Zuerst lesen: `00-leitlinie.md`, Abschnitt „Federregeln für Zeichnungen“. Die sieben Tafeln entstehen mit `node scripts/illustrationen/technik.mjs` und liegen in `public/assets/illustrations/` als `technik-<id>.svg` (Tafel) und `technik-<id>-detail.svg` (Medaillon), `<id>` = `clip`, `thin`, `genius`, `butterfly`, `invisible`, `tape`, `keratin`.

Wo sie erscheinen: Extensions-Seite (Übersicht, Kapitel, Finder), Produktseite („Die Technik dahinter“), Menü (Medaillon 96–118 px am Desktop, 62 px am Handy).

## 1. Befund

Aufnahmen: alle 14 Dateien gerendert auf Elfenbein, Tafel bei 590 px und 150 px, Medaillon bei 160, 96, 56 und 36 px. Nachstellen: SVG als `<img>` in eine Seite setzen und mit Playwright fotografieren.

| Nr. | Was nicht hochwertig wirkt | Warum |
| --- | --- | --- |
| 1 | Der Hinterkopf liest sich wie ein Gesicht hinter einem Pony: 19 fast senkrechte, gleichmäßig verteilte Strähnen. | Kein Wirbel, kein Fall um die Kopfform, keine Gruppen; wirkt wie ein Kamm. |
| 2 | Schwere Außenkontur (bis 2.5), innen kratzige Linien (0.7–1.75). | Zwei Strichstufen statt drei, die Mitte fehlt. |
| 3 | Die goldene Extension geht unter: 15 dünne Linien (0.9–1.5) in hellem Gold `#a5824a`. | Zu wenige, zu dünn, zu hell; der Längengewinn (58 Einheiten) ist kaum zu sehen. |
| 4 | Die Befestigung am Kopf ist bei 300 px nicht erkennbar (Ringe 4.8 × 6 mit Strich 0.6). Extra dünnes Tressenband, Genius und Butterfly sind am Kopf gleich. | Zu klein, kein Unterschied zwischen den Techniken. |
| 5 | Medaillon: Striche 0.3–0.6, drei gleich aussehende Ringe bei drei Techniken. Bei 56 px grauer Fleck, bei 36 px nichts mehr. | Zu fein, Unterschiede nur im Band. |
| 6 | Ziffern I, II, III sind 13 Einheiten hoch mit Haarserifen (0.87); bei 280 px Breite 10 px. II steht lose über dem Medaillon. | Zu klein, zu hell, ohne Bezug. |
| 7 | Die Büste wird mit einer Verlaufsmaske ausgeblendet; rechts 16 Schraffurstriche mit 70 % Deckkraft. | Bildschirm-Effekt statt Stich; die Schraffur wirkt wie ein Fleck. |
| 8 | Figur sitzt links, oben 15 % leer, das Medaillon überlappt die Schulter ohne Ordnung. | Unausgewogene Fläche. |
| 9 | Dateien 31–43 KB, Medaillon bis 20 KB. | Zu viele Stützpunkte für kleine Kacheln. |

## 2. Maßstäbe (aus Kenntnis, nicht tagesaktuell geprüft)

- **Kupferstich-Tafeln alter Handwerksbücher** (Friseur- und Perückenmacher-Tafeln der Encyclopédie): wenige, sichere Konturen, Schraffur nur im Schatten, Ziffern groß und ruhig. Übernommen: drei Strichstufen, Ziffern als Teil des Bildes.
- **Hermès (Zeichnungen in Pflege- und Handwerksseiten):** eine Linie, ein Akzent, viel Papier. Übernommen: Gold nur für das Stück.
- **Great Lengths (Methoden-Symbole):** jede Methode an einer Form erkennbar. Übernommen: ein Merkzeichen je Technik im Medaillon.

## 3. Zielbild

### 3.1 Tafel (`technik-<id>.svg`, viewBox 360 × 360, quadratisch, Hintergrund durchsichtig)

**Fläche:** Rand 18 Einheiten frei. Figur um `CX = 142` mittig, Kuppel beginnt bei y = 40, Büste endet bei y = 332. Medaillon Mitte (286, 228), Radius 62.

**Hinterkopf (eigenes Haar, Tusche):**

- Wirbel bei (CX − 8, 62). Alle Strähnen entspringen dort, laufen erst nach außen über die Kuppel und fallen dann.
- 26 bis 30 Strähnen in sechs Gruppen; zwischen den Gruppen bleibt Papier (Lücke 5–8 Einheiten am Saum). Formlinie 0.9–1.5, rechts der Mitte bis 1.5, links ab 0.9.
- Außenkontur links 1.6–1.9, rechts 2.4–2.8. Lichtlücke auf der Kuppel links oben bleibt.
- Saum als weiches U: Mitte y = 258, Seiten y = 236. Spitzen laufen aus, kein gerader Schnitt.
- Größte Breite 168 Einheiten bei y ≈ 150.

**Reihe und Fenster:**

- Reihe wie bisher: Mitte y = 160, Anstieg 6 bei ± 54.
- **Fenster:** Im Bereich x von CX − 58 bis CX + 58 setzen die Strähnen des Deckhaars von 9 Einheiten über bis 7 Einheiten unter der Reihe aus; die Enden laufen spitz aus. Im Fenster steht die Befestigung groß genug zum Erkennen:

| Technik | Am Kopf im Fenster (Strich mindestens 1.1) |
| --- | --- |
| clip | Tressenkante als Goldlinie 2.0, drei Clips 20 × 8 |
| thin | Tressenkante als Goldlinie 1.1, sechs Ringe 7 × 9 |
| genius | Tressenkante als doppelte Goldlinie (Abstand 3), sechs Ringe 7 × 9 |
| butterfly | Tressenkante als Gitterband 6 hoch, sechs Ringe 7 × 9 |
| invisible | drei Tapes 32 × 6, Kontur gestrichelt (3 2) |
| tape | drei Tapes 32 × 8, Kontur durchgezogen, dahinter versetzt gestrichelt |
| keratin | sieben Bondings als Tropfen 5 × 13 |

**Extension (Gold `#94701f`):** 22 Strähnen ab der Reihe, 1.1–1.9, weicher Schwung. Saum Mitte y = 322, Seiten y = 300. Der Abstand zum Saum des eigenen Haars beträgt in der Mitte mindestens 56 Einheiten und ist frei von Tuschelinien.

**Büste:** Schulterkontur rechts 2.4, links 1.6, läuft bei y = 332 spitz aus. Rechts vier Schraffurstriche (0.5, 45°, Abstand 2.8). Keine Maske, kein Verlauf.

**Medaillon in der Tafel:**

- Ring außen Gold 2.2, innen Tusche 0.8 bei Radius 58. Papierfläche `#fffdf8`.
- Verbindung: kleiner Goldkreis (Radius 8, 1.4) auf der Reihe bei CX + 34, Goldlinie 1.1 bis zum Ring.
- Inhalt: Kopfhautbogen bei y = −36 (Tusche 1.3), darüber Schraffur (0.5, Abstand 2.8). 12–14 eigene Strähnen (1.0–1.5), 16–18 Goldsträhnen (1.2–1.8) ab der Unterkante der Befestigung. Kein Strich unter 0.9.
- **Merkzeichen je Technik** (muss allein die Technik erkennen lassen):

| Technik | Merkzeichen |
| --- | --- |
| clip | Ein Clip mittig: Körper 52 × 18 (Radius 6, Tusche 1.3), Schlitz 30 × 6, sechs Zähne (2.0, spitz auslaufend, 13 lang) ins eigene Haar; Band darunter 6 hoch mit Goldschraffur. |
| thin | Band als **eine** Tuschelinie 2.2; drei Ringe 12 × 16 (1.3) darüber; Goldfaden gestrichelt (1.0) von den Ringen zum Band. |
| genius | Band als flache Naht: zwei Tuschelinien im Abstand 6, dazwischen Goldfaden im Zickzack (1.0); drei Ringe darüber. |
| butterfly | Netzband 12 hoch: Rautengitter (Tusche 0.9, Masche 6) zwischen zwei Randlinien (1.3); drei Ringe am oberen Rand; zwischen den Ringen fallen acht Goldsträhnen über das Band. |
| invisible | Ein Tape 124 × 12 (Radius 3, Tusche 1.1); jede Goldsträhne tritt an einem Punkt (Radius 1.2) aus dem unteren Drittel des Tapes. Keine Ringe. |
| tape | Zwei Tapes: vorn 122 × 18 mit waagerechter Schraffur (0.5, Abstand 2.6), Kontur 1.3; hinten 10 nach oben versetzt, gestrichelt (1.1, Strich 3 2); das eigene Haar läuft dazwischen. |
| keratin | Drei Bondings als Tropfen 14 × 44 (Tusche 1.3), rechte Hälfte schraffiert; oben tritt je ein Bündel eigenes Haar ein, unten je sechs Goldsträhnen aus. |

**Ziffern und Hinweislinien:**

- I, II, III als Pfade (wie bisher), Farbe `#8c5e06`, Höhe 15, Stamm 1.8, Serifen 1.0.
- Hinweislinie Gold 1.1 mit Endpunkt (Radius 2.3).
- I bei (22, 84), Linie zum eigenen Haar bei (CX − 70, 116). II links über dem Medaillon bei (Medaillon-x − 8, Medaillon-y − 92), Linie 10 Einheiten zum Ring. III bei (16, 300), Linie zu einer Goldsträhne bei (CX − 48, 296).
- Lage der Ziffern in allen sieben Tafeln gleich.

Bedeutung bleibt: I eigenes Haar, II Befestigung, III Extension. Die übersetzte Legende steht weiter in der Seite (`MethodLegend`), nicht in der Datei.

### 3.2 Medaillon als Siegel (`technik-<id>-detail.svg`, viewBox 140 × 140)

Eigene, vereinfachte Zeichnung, kein verkleinertes Tafel-Medaillon. Muss von 44 bis 160 px lesbar sein.

- Ring außen Gold 3.2 bei Radius 64, innen Tusche 1.2 bei Radius 58, Papierfläche.
- Kopfhautlinie 2.2, keine Schraffur. Sechs eigene Strähnen (2.4–3.0), acht Goldsträhnen (2.6–3.2).
- Merkzeichen mit Strich mindestens 2.6:

| Technik | Siegel |
| --- | --- |
| clip | Clipkörper 60 × 22 mit vier Zähnen |
| thin | eine Linie 3.0, zwei Ringe 14 × 18 |
| genius | Doppellinie mit Zickzack, zwei Ringe |
| butterfly | Gitterband (Masche 10, Strich 2.6), keine Ringe |
| invisible | Tape-Umriss mit fünf Punkten (Radius 2.4) |
| tape | zwei gestapelte Balken, vorn mit drei Schraffurlinien, hinten gestrichelt |
| keratin | zwei Tropfen 18 × 50 |

### 3.3 Technik der Dateien

- Nur `<path>`, `<rect>`, `<circle>`, ein `<clipPath>` für den Medaillonkreis. Keine `<mask>`, keine Verläufe, kein `opacity`, kein `<style>`, kein `<text>`.
- Farben nur: `#2b2119`, `#94701f`, `#8c5e06`, `#fffdf8`.
- Koordinaten mit einer Nachkommastelle. Tafel höchstens 30 KB, Siegel höchstens 6 KB (unkomprimiert).
- `width`/`height` bleiben 720 × 720 und 280 × 280. Dateinamen und viewBox bleiben (Vertrag).
- Fester Startwert je Technik; zweiter Lauf ändert nichts.

## 4. Bauteile

| Teil in `technik.mjs` | Stand |
| --- | --- |
| `rng`, `seedOf`, `smooth`, `sample`, `line`, `swell`, `METHODS` | Bleiben (Exporte unverändert). |
| Farben `GOLD`, `GOLD_LIGHT` | `GOLD = "#94701f"`; `GOLD_LIGHT` entfällt. Neu `NUM = "#8c5e06"`. |
| `ownHair` | Neu: Wirbel, Gruppen, Fenster, U-Saum. |
| `extHair`, `rowRoots`, `headRoots` | Angepasst: 22 Strähnen, neue Saumwerte. |
| `bust` | Ohne Maske, mit vier Schraffurstrichen. |
| `HEAD_FIX` | Neu nach Tabelle „Am Kopf im Fenster“. |
| `MED_FIX`, `medOwn`, `medExt`, `medRing`, `medBand`, `stitches`, `vhatch`, `dhatch` | Neu nach Tabelle „Merkzeichen“; Mindeststärken einhalten. |
| `numeral`, `leader` | Größer, neue Farbe und Lage. |
| `plate` | Ohne `fade`-Maske, neue Geometrie. |
| `detail` | Neu als Siegel (3.2), eigene Funktionen `SEAL_FIX`. |
| neu `scripts/illustrationen/technik-vorschau.mjs` | Erzeugt mit Playwright einen Prüfbogen (Tafel bei 590, 420, 300, 150 px; Siegel bei 160, 118, 96, 62, 44 px) nach `$COORD/findings/`. Nicht ins Repo einchecken, was er ausgibt. |

## 5. Erlaubte Dateien

- `scripts/illustrationen/technik.mjs`
- `scripts/illustrationen/technik-vorschau.mjs` (neu)
- `public/assets/illustrations/technik-*.svg` (14 Dateien)

Nicht ändern: `MethodDiagram.tsx`, CSS, Seiten, Texte. Nicht anlegen: Dateien `bedarf-*` (Strang E).

## 6. Abnahme

- [ ] `node scripts/illustrationen/technik.mjs` läuft; ein zweiter Lauf lässt `git status` sauber.
- [ ] 14 Dateien, Namen und viewBox unverändert, Tafel höchstens 30 KB, Siegel höchstens 6 KB.
- [ ] In keiner Datei `mask`, `linearGradient`, `opacity`, `style`, `text` (mit `grep` geprüft); nur die vier Farben.
- [ ] Prüfbogen angesehen: Bei 300 px Tafelbreite sind Wirbel, Fenster, Befestigung, Extension und alle drei Ziffern klar zu erkennen.
- [ ] Bei 300 px unterscheiden sich die sieben Tafeln schon **am Kopf**, nicht erst im Medaillon.
- [ ] Die Extension reicht sichtbar tiefer als das eigene Haar; der Goldsaum ist frei von Tuschelinien.
- [ ] Siegel bei 62 px: alle sieben sind nebeneinander an der Form zu unterscheiden (jedes Paar verglichen, besonders thin, genius, butterfly und invisible, tape).
- [ ] Siegel bei 44 px: kein grauer Fleck, Ring und Merkzeichen stehen klar.
- [ ] Kein Strich unter 0.45 (Tafel) bzw. 2.2 (Siegel); nichts Wichtiges unter 1.1.
- [ ] Im Zusammenhang angesehen (lokal `AFH_DEMO=1 npx next dev -p <PORT>`): Menü am Desktop und am Handy, `/de/extensions`, eine Extensions-Produktseite; Desktop und Handy.
- [ ] `npm run verify` ohne Fehler.

## 7. Offene Punkte

- Die Beschreibung der Techniken in den Zeichnungen folgt den Methodentexten in `src/messages/de.json` (`ext.methods.*`). Ob die Auftraggeberin die Befestigung je Technik genau so setzt (Zahl der Ringe, Lage der Tapes), ist nicht bestätigt; die Zeichnung bleibt deshalb schematisch.
- Strang E zeichnet vier eigene Tafeln nach denselben Federregeln in einer eigenen Datei. Die Strichstärken dort sind auf dieselben Werte festgelegt; nach dem Zusammenführen beide Sätze nebeneinander ansehen.
- `src/components/pdp/hairDraw.ts` (Zeichnungen „Wie fällt das Haar“, Scheitel) nutzt noch die ältere Sprache mit Verlauf; nicht Teil dieses Strangs.
