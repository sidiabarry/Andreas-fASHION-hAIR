# Strang D: Erstbilder und Bildfolge der Extensions-Produkte (423–435)

Zuerst lesen: `00-leitlinie.md` (Verträge 3 und 4). Regel der Auftraggeberin: **Erstbild = Vollaufnahme des ganzen Stücks, danach die Technik in Nahaufnahme, dann Farbe und Spitzen.** Kein Bild wird erfunden, erzeugt oder retuschiert.

## 1. Befund

Angesehen: alle 51 Bilddateien der Produkte 423–435 in `public/assets/products/` (verkleinert, kritische Stellen in Originalgröße), sechs der sieben Extensions-Filme als Standbildreihe (425, 429–433; nicht 426), die Galerien von 425, 431 und 435 live.

Die Galerie folgt fest dieser Reihenfolge (`galleryImages()` in `src/data/catalog.ts`, wird nicht geändert): `image` → Film (falls vorhanden) → `secondImage` → `extraImages` → `atelierImages`.

| Nr. | Befund | Betroffen |
| --- | --- | --- |
| 1 | **Alle 13 Erstbilder zeigen schon das ganze Stück** (Ansatz bis Spitzen im Bild). Kein Erstbild muss getauscht werden. | alle |
| 2 | Nach dem Erstbild folgt oft keine Technik: an zweiter Bildstelle steht eine weitere Gesamtansicht (Rückseite, Bügel, Karten) oder Struktur. | 423, 425, 427, 428, 429, 431, 434 |
| 3 | Bei den drei neuen Clip-in-Sets ist auf keinem Bild ein Clip zu erkennen (nur Tressenkanten; bei 431-2 ragen Clips unter dem Bügel hervor, wenige Pixel hoch). | 429, 430, 431 |
| 4 | 435 hat nur ein Bild. | 435 |
| 5 | Zwei fast gleiche Gesamtansichten in einer Galerie. | 428 (`v2-1`, `v2-6`) |
| 6 | Querformat in der 3:4-Galerie: `423-3` zeigt im Mittelausschnitt zwei halbe Clips. | 423 |
| 7 | Die Tresse ist an der Karte aufgerollt: Länge ganz sichtbar, Breite der Tresse nicht. | 424, 428, 433 |
| 8 | Hintergründe uneinheitlich: reinweiß (423, 424, 426), hellgrau (425, 427, 428, 434), warmweiß (429–433), grauer Stoff (435). Im Raster der Kollektion unruhig. | alle |
| 9 | Bildfehler: Schriftzug auf der Karte in `434-1` verzerrt; Locken in `426-1` berühren den oberen Bildrand. | 434, 426 |
| 10 | „Nahaufnahme“ auf Extensions-Seite und Startseite hängt am **letzten** Eintrag von `extraImages` (`methods.ts`, `page.tsx`). Dort steht oft Farbe oder Spitze statt Technik. | 428, 433 (Butterfly), 429 (Clip-in) |

## 2. Maßstäbe (aus Kenntnis der Seiten, nicht tagesaktuell geprüft)

- **Bellami, Great Lengths:** erstes Bild das ganze Set flach ausgelegt, danach Befestigung nah (Clip, Naht, Tape), dann Farbe. Übernommen als feste Reihenfolge.
- **Hermès, Loro Piana:** gleicher Grund und gleicher Bildausschnitt für alle Erstbilder. Als Lücke benannt (Punkt 8), mit den vorhandenen Bildern nicht erreichbar.

## 3. Zielbild

### Bedeutung der Felder (Vertrag für A, B und die Startseite)

- `image`: Vollaufnahme, Hochformat 3:4, ganzes Stück mit Spitzen, keine Hand.
- `secondImage`: beste **Technik-Nahaufnahme** (Clip, Naht, Band, Netzband, Tape; bei losem Haar die Spitzen).
- `extraImages`: weitere Technik, dann weitere Ansichten, dann Farbe, dann Spitzen.
- `atelierImages`: echte Atelierfotos, Technik vor Länge.

### Ausschnitte (neu anzulegende Dateien)

Ausschnitt ohne Skalierung und ohne Bearbeitung, gespeichert als WebP mit Qualität 95 (Pillow: `im.crop((x, y, x + b, y + h)).save(ziel, "WEBP", quality=95, method=6)`). Mindestmaß eines Ausschnitts: 720 × 960 px.

| Neue Datei | Quelle (Maße) | x | y | Breite × Höhe | Zeigt |
| --- | --- | --- | --- | --- | --- |
| `423-technik-1.webp` | `423-3.webp` (1536 × 1024) | 34 | 0 | 768 × 1024 | einen Clip ganz, mit Tressenkante |
| `429-technik-1.webp` | `429-1.webp` (1254 × 1672) | 267 | 280 | 720 × 960 | die drei Tressenkanten |
| `435-technik-1.webp` | `435-1.webp` (1052 × 1402) | 332 | 442 | 720 × 960 | die vollen Spitzen |
| `435-technik-2.webp` | `435-1.webp` (1052 × 1402) | 0 | 0 | 720 × 960 | Karte und Bindung am Bündel |

Geprüft und verworfen (zu klein oder nichts Neues): Clip-Ausschnitt aus `431-2` (Clips nur rund 15 px hoch), Bindung aus `434-1` (unter 720 px, fremde Spitzen im Bild), Standbilder aus den Filmen (576 × 1024, mit Tafelrand).

### Tabelle je Produkt

„Bleibt“ heißt: Feld unverändert. Pfade ohne `/assets/products/`.

| Nr. | Stück | `image` (Vollaufnahme) | `secondImage` (Technik nah) | `extraImages` in dieser Folge | `atelierImages` | Lücke |
| --- | --- | --- | --- | --- | --- | --- |
| 423 | Clip-in 55 cm, 3 Teile | `423-1.webp` bleibt | **`423-technik-1.webp`** (Clip) | **[`423-2.webp`]** (Rückseite der drei Tressen) | bleibt (1 Clips, 2 Kanten) | keine |
| 424 | Genius Weft dunkel | `424-1.webp` bleibt | `424-2.webp` bleibt (gerollte Naht an der Karte) | bleibt leer | **[`424-atelier-2.jpg`, `424-atelier-1.jpg`]** (Tressenkante oben im Bild zuerst) | Naht flach aufgelegt; Tresse in voller Breite |
| 425 | Genius Weft Ombré | `425-v2-1.webp` bleibt | **`425-v2-4.webp`** (Naht zwischen den Fingern) | **[`425-v2-3.webp`, `425-v2-2.webp`, `425-v2-5.webp`]** (gefaltete Naht, Fall, Farbverlauf) | bleibt | keine |
| 426 | Extra dünnes Tressenband | `426-1.webp` bleibt | `426-2.webp` bleibt (Bandlagen) | bleibt [`426-3.webp`] (Naht) | bleibt | Locken nah als bearbeitetes Bild; Erstbild oben knapp angeschnitten |
| 427 | Invisible Tape Ombré | `427-1.webp` bleibt | **`427-3.webp`** (Tapes an der Karte) | **[`427-2.webp`]** (ganze Länge an zwei Karten) | leer | ein einzelnes Tape von der Klebeseite |
| 428 | Butterfly Weft dunkel | `428-v2-1.webp` bleibt | **`428-v2-5.webp`** (Netzband an der Karte) | **[`428-v2-2.webp`, `428-v2-3.webp`, `428-v2-4.webp`, `428-v2-7.webp`]** (Netzband im Haar, Band in ganzer Breite, Spitzen, Spitzen) | leer | Farbtreue von `v2-2`, `v2-3` (siehe offene Punkte) |
| 429 | Clip-in 27 cm, 3 Teile | `429-1.webp` bleibt | **`429-technik-1.webp`** (Tressenkanten) | **[`429-2.webp`, `429-3.webp`]** (am Bügel, Wellen) | leer | **Clip-Nahaufnahme fehlt** |
| 430 | Clip-in 29 cm, 4 Teile | `430-1.webp` bleibt | `430-2.webp` bleibt (aufgefächerte Kanten) | bleibt [`430-3.webp`] (Spitzen) | leer | **Clip-Nahaufnahme fehlt** |
| 431 | Clip-in 55 cm, 4 Teile | `431-1.webp` bleibt | **`431-3.webp`** (Tressenkanten) | **[`431-2.webp`, `431-4.webp`]** (am Bügel, Locken) | leer | **Clip-Nahaufnahme fehlt** |
| 432 | Invisible Tape dunkel | `432-1.webp` bleibt | `432-2.webp` bleibt (Tapes an der Karte) | bleibt [`432-3.webp`] (Spitzen) | leer | Zahl der Tapes unbekannt; Film siehe offene Punkte |
| 433 | Butterfly Weft Ombré | `433-1.webp` bleibt | `433-2.webp` bleibt (Netzband) | bleibt [`433-3.webp`, `433-4.webp`] (Band in ganzer Breite, Farbverlauf) | leer | keine |
| 434 | Double Drawn hellblond | `434-1.webp` bleibt | **`434-3.webp`** (volle Spitzen) | **[`434-2.webp`]** (Glanz und Fall) | leer | Bindung nah; Schriftzug der Karte im Erstbild |
| 435 | Double Drawn dunkelbraun | `435-1.webp` bleibt | **`435-technik-1.webp`** (Spitzen) | **[`435-technik-2.webp`]** (Bindung) | leer | echte Nahaufnahmen von Spitzen und Bindung; Atelierfoto |

Nicht mehr in der Galerie, Datei bleibt liegen: `428-v2-6.webp` (zweite, fast gleiche Gesamtansicht), `423-3.webp` (ersetzt durch den Hochformat-Ausschnitt; wird von der Startseite weiter gebraucht).

### Wo das Erstbild noch erscheint

Kein Erstbild ändert sich. Deshalb bleiben unverändert: Kollektionskarten (3:4, `object-fit: cover`, Quelle 3:4, kein Beschnitt), „Sofort bestellbar“ und Packungszeilen der Extensions-Seite, Startseite Kapitel I und Schaufenster (`studio(id)`), Farbfächer mit den Fokuspunkten `SWATCHES` in `src/app/[locale]/page.tsx`. **`page.tsx` wird von D nicht angefasst.**

„Kommen Sie näher.“ liest heute den letzten Eintrag von `extraImages`. Durch die neue Folge würde sich das Bild bei 423 und 427 ändern. Deshalb schreibt Strang E die vier heutigen Pfade fest (Vertrag 4). D wird erst nach E zusammengeführt.

### Lücken (Fotos, die es nicht gibt)

Gewünschtes Format je Foto: Hochformat 3:4, mindestens 1200 × 1600 px, heller ruhiger Grund, ohne Hand.

1. **Clip-in 429, 430, 431:** je eine Nahaufnahme eines Clips an der Tressenkante (Innenseite, Kamm sichtbar).
2. **Genius Weft 424:** Naht flach aufgelegt, nah (wie `425-v2-4`).
3. **Invisible Tape 427:** ein einzelnes Tape von der Klebeseite oder von der Seite.
4. **Double Drawn 434, 435:** Bindung am Bündel nah; für 435 außerdem die Spitzen nah (bis dahin Ausschnitte).
5. **Tressen 424, 428, 433:** die Tresse flach und in voller Breite ausgelegt.
6. **Extra dünnes Tressenband 426:** Locken nah als bearbeitetes Bild.
7. **Erstbild 434:** dieselbe Aufnahme mit sauberem Schriftzug auf der Karte.
8. **Alle Erstbilder:** ein gemeinsamer Hintergrund.

## 4. Bauteile

- `src/data/catalog.json`: bei den Produkten 423, 424, 425, 427, 428, 429, 431, 434, 435 die fett gesetzten Felder der Tabelle ändern. 426, 430, 432, 433 bleiben unverändert.
- Vier neue Dateien in `public/assets/products/` (Tabelle „Ausschnitte“).
- Neu `scripts/produktbilder/ausschnitte.py`: erzeugt die vier Ausschnitte aus den Quellen mit den Werten der Tabelle, damit sie nachvollziehbar sind.
- Nichts entfällt: keine Bilddatei löschen, überschreiben oder umbenennen.

## 5. Erlaubte Dateien

- `src/data/catalog.json`: nur `image`, `secondImage`, `extraImages`, `atelierImages` der Produkte 423–435
- `public/assets/products/`: nur die vier neuen Dateien
- `scripts/produktbilder/ausschnitte.py` (neu)

Nicht ändern: `src/data/catalog.ts`, `src/data/methods.ts`, `src/app/**`, Filme, Texte, andere Katalogfelder (auch nicht `video`, `specs`, `swatch`).

## 6. Abnahme

- [ ] `npm run verify` und `npm run build` ohne Fehler.
- [ ] `git diff --stat` zeigt nur `catalog.json`, vier neue Bilder und das Skript.
- [ ] `git diff src/data/catalog.json` enthält nur Bildfelder der Produkte 423–435.
- [ ] Jeder Pfad in den vier Feldern zeigt auf eine vorhandene Datei (per Skript geprüft).
- [ ] Die vier Ausschnitte haben exakt die Maße der Tabelle; Quelle und Ausschnitt sind an der Stelle pixelgleich im Motiv (nicht skaliert).
- [ ] `423-3.webp`, `425-v2-5.webp`, `427-3.webp`, `428-v2-7.webp` sind unverändert (gleiche Prüfsumme wie vorher).
- [ ] Alle 13 Produktseiten angesehen (Desktop und Handy): Bild 1 Vollaufnahme; nach dem Film bzw. an Stelle 2 die Technik-Nahaufnahme; kein Bild doppelt; jedes bearbeitete Bild trägt weiter den KI-Hinweis.
- [ ] Kollektion `?kategorie=extensions` und `/de/extensions` zeigen dieselben Erstbilder wie vorher.
- [ ] Startseite: „Kommen Sie näher.“ zeigt nach dem Zusammenführen mit E dieselben vier Bilder wie vorher (Bildvergleich).

## 7. Offene Punkte (Fragen an die Auftraggeberin)

1. **Was heißt „Vollbildaufnahme“ genau?** Umgesetzt ist: das ganze Stück im Bild. Wenn gemeint ist, dass das Stück das Bild stärker füllen soll (432, 433 sind schmal im Bild) oder dass Tressen flach in voller Breite liegen sollen (424, 428, 433), braucht es neue Fotos.
2. **Butterfly Weft 428:** `428-v2-2` und `428-v2-3` zeigen helle Strähnen im Haar; das Stück ist laut Katalog Naturdunkelbraun. Sind das Bilder desselben Stücks? Wenn nein, kommen beide aus der Galerie.
3. **Film zu Invisible Tape 432:** Der Film zeigt ein Netzband mit Maschen und Haar mit hellen Strähnen, keine Tapes. Gehört er zu einem anderen Stück?
4. **Invisible Tape 427:** Laut Katalog drei Tapes in einer Packung; `427-2` und `427-3` zeigen zwei Karten. Stimmt die Angabe, stimmen die Bilder?
5. **Double Drawn 434:** Der Schriftzug auf der Karte im Erstbild ist verzerrt. Gibt es die Aufnahme ohne diesen Fehler?
6. Kann die Auftraggeberin die Fotos aus „Lücken“ liefern (zuerst die Clips der drei Clip-in-Sets)?
