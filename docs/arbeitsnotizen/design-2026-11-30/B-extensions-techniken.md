# Strang B: Extensions-Seite, Vorstellung der Techniken

Zuerst lesen: `00-leitlinie.md`. Der Kopf der Seite mit dem Film im Rundbogen (`.xe-hero`) bleibt, wie er ist.

## 1. Befund

Aufnahmen: Live-Seite `/de/extensions` (Desktop 21 252 px hoch, Handy 30 262 px hoch) und `/pt/extensions`.

- **B1** Desktop y 900–1800 (Technik-Leiste, Finder)
- **B2** Desktop y 1800–4500 (Kapitel Clip-in, Extra dünnes Tressenband)
- **B3** Desktop y 10 500–12 000 (Kapitel Keratin, „Auf Anfrage“)
- **B4** Desktop y 12 000–13 500 (Vergleich), y 13 500–15 000 (Farbe)
- **B5** Handy y 0–6750
- **B6** `/pt/extensions`, Desktop y 2500–4100

| Nr. | Was schlecht aussieht | Warum | Aufnahme |
| --- | --- | --- | --- |
| 1 | Technik-Leiste: sieben Pillen mit 32-px-Kreisen aus Produktfotos; bei 1440 px ragen die äußeren Pillen aus dem Bild. Die Leiste klebt als zweite Zeile unter der Kopfzeile. | Kreis-Ausschnitte sind nicht lesbar, die Leiste nimmt dauerhaft Höhe. | B1 |
| 2 | Jedes Kapitel hat sieben gestapelte Bausteine: Zähler, Name, Leitsatz, Text, Kasten mit fünf Feldern, zwei Listen, Liste von Minikarten. Das siebenmal. | 49 Bausteine, zu dicht, gleiche Wucht für alles. | B2 |
| 3 | Vier Rahmenarten in einem Bildschirm: Foto mit weißer Innenlinie (Radius 12), Tafel mit Doppellinie (2), Nahaufnahme mit Goldlinie (4), weiße Kästen (16). | Keine gemeinsame Formensprache. | B2 |
| 4 | Das Foto ist riesig (560 × 700 px), Tafel und Nahaufnahme hängen als 270-px-Anhängsel darunter. | Die eigentliche Erklärung der Technik ist das kleinste Element. | B2 |
| 5 | Das Hauptbild steht in 4:5 mit `object-fit: cover`: die Vollaufnahme (3:4) wird oben und unten beschnitten (Locken bei Kapitel 2). | Widerspricht der Regel „Erstbild = ganzes Stück“. | B2 |
| 6 | „Nahaufnahme“ zeigt nicht die Technik: bei Clip-in Wellen, bei Butterfly den Farbverlauf (`extraImages.at(-1)`). | Falsches Bild für die Aussage. | B2 |
| 7 | Kapitel wechseln die Seite (Bild links, dann rechts). | Das Auge muss sich in jedem Kapitel neu zurechtfinden. | B2 |
| 8 | Drei Schriftstimmen je Kapitel, Beschriftungen in 0.6–0.64rem (unter 10 px), Fließtext grau 15 px, getrennte Wörter („wie-der“, „Ter-min“, pt „experimen-tar“). | Hierarchie unklar, zu klein, unruhig. | B2, B6 |
| 9 | Vergleich: acht Spalten mit 44-px-Produktbildchen als Kopf, Zeilennamen in 10 px, „Nein“ zwanzigmal. | Wirkt wie eine Tabellenkalkulation. | B4 |
| 10 | Farbe: 13 Pillen-Ausschnitte, um −4° gedreht, letzte Reihe mit einer einzelnen Pille. | Gedreht, zufällig beschnitten, unruhig (Tabu laut Leitlinie). | B4 |
| 11 | Handy: Erst kommen anderthalb Bildschirme Bilder, dann der Name der Technik. Ein Kapitel ist über vier Bildschirme lang, die Seite 36. | Reihenfolge falsch, Länge ermüdet. | B5 |

## 2. Maßstäbe (aus Kenntnis der Seiten, nicht tagesaktuell geprüft)

- **Great Lengths:** je Methode ein Bild, ein Satz, drei bis vier Angaben; Vergleich getrennt. Übernommen: Angaben als kurze Liste, Vergleich als eigener Abschnitt.
- **Hermès, Cartier (Handwerk):** Bildreihen gleicher Größe mit kurzer Unterschrift. Übernommen: drei gleich große Bilder je Technik.
- **Aesop:** Beschriftung klein, Wert groß, Haarlinien statt Kästen. Übernommen für die Angaben.
- **„Kommen Sie näher.“** der eigenen Startseite: großes Bild links, ruhige Zeilen rechts. Übernommen für die Übersicht.

## 3. Zielbild

Reihenfolge der Seite: 1 Kopf (unverändert) · 2 Übersicht · 3 Finder · 4 sieben Kapitel · 5 Vergleich · 6 Farbe · 7 Packungen · 8 Fragen · 9 Anfrage (unverändert). Raster: `--af-wrap`, 12 Spalten, 24 px. Abstand zwischen Abschnitten `clamp(88px, 10vw, 152px)`.

### 3.1 Übersicht „Sieben Techniken“ (`xt-index`, `id="techniken"`)

Ersetzt `.xe-navsec` und die klebende Leiste `.xe-nav`. Aufbau wie „Kommen Sie näher.“.

- **Kopf:** links Überzeile `ext.nav.label`, Titel h2 `ext.nav.title`; rechts unten bündig Lesetext groß `ext.nav.lead`.
- **Bühne Desktop:** Spalten 1–5 eine Tafel (`.xe-plate`, Zeichnung und Legende, höchstens 480 px breit), oben rechts Zähler „03 / 07“ (Mikro, `aria-hidden`). Spalten 7–12 geordnete Liste mit sieben Zeilen.
- **Zeile** (ganze Zeile ist ein Link auf `#technik-<id>`, mindestens 64 px hoch): Goldziffer I–VII (Display kursiv 1.3rem, feste Breite 44 px), Name als Zeilenname, darunter `tagline` als Lesetext 0.93rem; rechts „Auf Anfrage“ (Mikro, Goldrand-Pille) wo zutreffend, sonst Pfeil.
- **Zustände:** Die Zeile unter Zeiger oder Fokus ist eine weiße Karte (`--af-raise`, `--af-line`, `--af-shadow-s`, Radius 20 px); die Tafel zeigt die Zeichnung dieser Technik. Ohne Zeiger und Fokus: erste Zeile und erste Tafel.
- **Umsetzung ohne JavaScript:** sieben Tafelbilder übereinander, sichtbar über `:has()` (`.xt-index:has(li:nth-child(n) a:is(:hover, :focus-visible))`), Überblenden 360 ms nur `opacity`. Zeilen liegen ohne Zwischenraum aneinander (Abstand als Innenabstand), damit beim Wechsel nichts zurückspringt. Ohne `:has()`: erste Tafel bleibt stehen. Nur das erste Tafelbild lädt sofort, die übrigen `loading="lazy"`.
- **Handy (bis 900 px):** keine Bühne. Liste mit sieben Zeilen: links `MethodDiagram variant="detail"` (64 px), daneben Ziffer, Name, Leitsatz. Zeile mindestens 80 px.

### 3.2 Finder (`#finder`)

Logik und Texte bleiben (`TechniqueFinder.tsx`). Nur Form:

- Kopf links (Spalten 1–5) in der neuen Schrift, Karte rechts (Spalten 7–12): `--af-raise`, `--af-line`, Radius 28 px, `--af-shadow-s`.
- Frage als Zwischentitel (Display), Schrittanzeige als Mikro 0.7rem, Antworten als Zeilen mit 56 px Höhe.
- Ergebnis: Bild im Fotorahmen 3:4 (Radius 16 px), bei Techniken ohne Packung die Tafel statt des Medaillons.

### 3.3 Technik-Kapitel (`section.xt-ch`, `id="technik-<id>"` bleibt)

Alle sieben Kapitel haben denselben Aufbau, nichts wechselt die Seite. Trennung durch Haarlinie, kein Wechsel der Hintergrundfarbe.

**a) Kopf** (Spalten 1–8)

- Goldziffer I–VII (Display kursiv, `clamp(3rem, 4.6vw, 4.2rem)`), 56-px-Haarlinie, Mikro `ext.labels.count`.
- Name h2 in Titel-Schrift; Leitsatz `tagline`; „Auf Anfrage“ als Goldrand-Pille neben dem Zähler.
- Rechts (Spalten 10–12, unten bündig): Unterstrich-Link `ext.finder.toPacks` zur Packungsreihe des Kapitels bzw. `ext.labels.requestCta` zur Anfrage.

**b) Dreierbild** (`xt-trip`, drei gleich große Rahmen 3:4, je 4 Spalten)

| Platz | Inhalt | Rahmen | Unterschrift (Mikro, mittig) |
| --- | --- | --- | --- |
| 1 | Film des Leitstücks über dem Standbild; ohne Film die Vollaufnahme `image` | Fotorahmen | mit Film `ext.hero.filmKicker`, sonst neu `ext.labels.pieceCaption` |
| 2 | Tafel `MethodDiagram` mit `MethodLegend` | Tafel `.xe-plate`, auf 3:4 gestreckt, Zeichnung und Legende senkrecht mittig | neu `ext.labels.plateCaption` |
| 3 | Technik-Nahaufnahme `detail` | Fotorahmen | `ext.labels.detailCaption` |

- **Film:** `AmbientVideo`, `object-fit: cover`, zusätzlich `transform: scale(1.22)` um 50 % 48 %, damit der Elfenbeinrand und die Ziffernleiste des Films außerhalb des Rahmens liegen (wie im Kopf-Bogen mit 1.3). Je Film prüfen, dass kein Rand sichtbar ist. Plakette `ext.labels.film` oben links.
- **Vollaufnahme und Nahaufnahme:** `object-fit: cover` in 3:4, kein Hover-Zoom über 1.03.
- **Fehlt die Nahaufnahme:** zwei Rahmen je 4 Spalten, linksbündig.
- **Techniken ohne Packung (Tape-In, Keratin):** kein Dreierbild. Tafel in Spalten 1–5 (höchstens 520 px), Texte b bis d in Spalten 7–12 untereinander.

**c) Textband** (40 px unter dem Dreierbild, drei Spalten, jede unter einem Rahmen)

1. Mikro `ext.labels.how`, darunter `how` als Lesetext in `--af-ink`.
2. `<dl>` mit fünf Zeilen und Haarlinien: Mikro-Beschriftung (`who`, `fix`, `wear`, `heatGlue`, `best`), darunter Wert (`--af-sans` 1rem, Gewicht 550). Kein Kasten.
3. Mikro `ext.labels.pros` mit Häkchen-Liste (Goldhaken), Mikro `ext.labels.consider` mit Ring-Liste. Listen in 0.93rem.

**d) Packungen** (`xt-packs`, 48 px darunter, Haarlinie oben)

- Mikro `ext.labels.inShop`. Je Packung eine ruhige Zeile als Link: Bild 3:4 (72 px breit, Radius 10 px, ganzes Bild), Untertitel (Gewicht 550), Länge und Einheit (0.93rem, `--af-muted`), Preis in `--af-mono`. Vier je Reihe (je 3 Spalten), Haarlinie zwischen den Reihen, kein Kasten; Zeiger: Name in `--af-gold`, Pfeil rückt 4 px.
- Danach Unterstrich-Link `ext.labels.otherColors`.
- Ohne Packung: Lesetext `ext.labels.onRequest` und Goldknopf `ext.labels.requestCta`.

**e) Abschluss:** eine Zeile mit zwei Unterstrich-Links: links neu `ext.labels.toOverview` (`#techniken`), rechts neu `ext.labels.next` mit dem Namen der nächsten Technik; im letzten Kapitel entfällt der rechte.

**Handy (bis 760 px)**

- Reihenfolge: Kopf, Dreierbild, Angaben (c2), Text (c1), Listen (c3) in einem `<details>` (zugeklappt, `summary` neu `ext.labels.moreInfo`), Packungen, Abschluss.
- Dreierbild als waagerechter Wischbereich: jeder Rahmen 78 vw, Abstand 12 px, `scroll-snap-type: x mandatory`, als Bereich mit Namen (`role="region"`, `aria-label` aus `ext.labels.pairRegion`, `tabIndex={0}`).
- Packungen untereinander, je Zeile mindestens 72 px.
- Ziel: ein Kapitel höchstens zweieinhalb Bildschirme (2100 px), die ganze Seite unter 24 000 px.

**761–1080 px:** Dreierbild bleibt dreispaltig; Textband zweispaltig (c1 und c3 links, c2 rechts); Packungen zwei je Reihe.

### 3.4 Vergleich (`xt-compare`)

- Kopf wie bisher (Texte bleiben), in der neuen Schrift, linksbündig.
- Tabelle in einer Tafel (`.xe-plate`, Innenabstand 8 px): Spaltenköpfe nur Name der Technik als Link (Display 1.15rem) und „Auf Anfrage“ in Mikro. **Keine Bilder** im Kopf.
- Zeilennamen als Mikro 0.7rem, Zellen `--af-sans` 0.93rem. `Mark` bleibt (Zeichen und Wort). Nur Haarlinien waagerecht, keine Zeilenfärbung beim Zeiger.
- Erste Spalte klebt links. Mindestbreite der Tabelle 920 px.
- **Handy:** waagerecht wischbar mit `scroll-snap` je Spalte (148 px), erste Spalte 132 px klebend. Am rechten Rand ein 24 px breiter Schatten als Hinweis, solange weiterer Inhalt folgt (CSS, `background-attachment: local, scroll`).

### 3.5 Farbe (`.xe-color`)

- Linke Spalte (Texte, drei Schritte, Knöpfe) bleibt; Überschrift und Schritte in der neuen Schrift, Schrittziffern als Goldziffern I–III statt Kreisen.
- Rechts statt der gedrehten Pillen: **drei Fotorahmen 3:4** in einer geraden Reihe (Abstand 16 px, nicht gedreht, nicht versetzt) mit den Vollaufnahmen der lieferbaren Packungen 425, 431 und 424; fehlt eine, rückt die nächste lieferbare Packung mit anderer `color` nach. `alt=""`.
- **Handy:** waagerechter Wischbereich, Rahmen je 60 vw.

### 3.6 Packungen, Fragen

- „Sofort bestellbar“: Raster und `ProductCard` bleiben; Überschrift in der Titel-Schrift.
- Fragen: `<details>` wie bisher, Frage als Zeilenname (Display 1.3rem), Antwort als Lesetext, Plus in 44-px-Fläche.

### Zustände und Bewegung

- Erscheinen je Kapitel einmal (16 px, 600 ms) mit CSS `animation-timeline: view()` hinter `@supports`; sonst sofort sichtbar.
- Übersicht: Überblenden der Tafel 360 ms. Links: Unterstrich wächst, Pfeil rückt 4 px (`transform`).
- Filme laufen nur im Sichtbereich (`AmbientVideo`), stehen bei reduzierter Bewegung und Pause-Schalter.
- Fokusring `--af-focus` 2 px. `scroll-margin-top: calc(var(--af-nav-h) + 24px)` an allen Sprungzielen.

## 4. Bauteile

| Bauteil | Datei | Stand |
| --- | --- | --- |
| Seite | `extensions/page.tsx` | Abschnitte 2–8 neu nach 3.1–3.6. `MiniCard` wird zur Packungszeile (3.3 d). `PROOF_ICONS`, Kopf, JSON-LD, `Mark` bleiben. |
| `MethodDiagram`, `MethodLegend` | `MethodDiagram.tsx` | Unverändert (Vertrag). |
| `TechniqueFinder` | `TechniqueFinder.tsx` | Nur Klassen und Markup der Form, Logik unverändert (`finder.test.ts` bleibt grün). |
| `methodShowcases` | `src/data/methods.ts` | `detail` neu: `lead.secondImage ?? lead.extraImages?.[0] ?? null`. Alle übrigen Felder und `METHOD_FACTS` unverändert. |
| Stile | `extensions.css` | Neue Klassen mit Präfix `xt-`; Schriftwerte der Leitlinie als `xt-eyebrow`, `xt-title`, `xt-h3`, `xt-row`, `xt-lead`, `xt-text`, `xt-micro`. Wurzel `.xe` erhält `hyphens: manual`, Absätze `hyphens: auto`. |
| Entfällt | `extensions.css` | `.xe-nav*`, `.xe-navsec`, `.xe-ch*`, `.xe-minis`, `.xe-mini*`, `.xe-strands*`, `.xe-table*`, `.xe-badge`, `.xe-ticks`/`.xe-notes` (neu als `xt-`), die leere `@media (prefers-reduced-motion: no-preference)`. |
| Bleibt | `extensions.css` | `.xe-hero*`, `.xe-proof`, `.xe-kicker`, `.xe-display`, `.xf*` (angepasst), `.xe-color*` ohne `.xe-strands`, `.xe-consult`, `.xe-faq`, `.xe-fine`. |
| Wiederverwendet | – | `.xe-plate`, `.xd`, `.xd-legend` (aus `shop.css`), `AmbientVideo`, `ProductCard`, `CustomStrip`, `ExtensionsInquiry`, `Arrow`, `.af-cta-gold`, `.af-glass`. |

### Neue Texte (am Ende von `ext.labels` anhängen)

| Schlüssel | de | en | es | pt |
| --- | --- | --- | --- | --- |
| `ext.labels.pieceCaption` | Das Stück | The piece | La pieza | A peça |
| `ext.labels.plateCaption` | Die Tafel | The plate | La lámina | A prancha |
| `ext.labels.toOverview` | Zur Übersicht | Back to overview | Volver al resumen | Voltar à visão geral |
| `ext.labels.next` | Weiter: {name} | Next: {name} | Siguiente: {name} | A seguir: {name} |
| `ext.labels.moreInfo` | Vorteile und Hinweise | Benefits and notes | Ventajas y notas | Vantagens e observações |

## 5. Erlaubte Dateien

- `src/app/[locale]/extensions/**`
- `src/components/extensions/**`
- `src/data/methods.ts` (nur `methodShowcases`)
- `src/messages/{de,en,es,pt}.json`: nur `ext.*`

Nicht ändern: `shop.css`, `globals.css`, `Header.tsx`, `src/components/product/**`, `src/components/fx/**`, Katalog, Tafel-Dateien.

## 6. Abnahme

- [ ] `npm run verify` und `npm run build` ohne Fehler; `finder.test.ts` grün.
- [ ] Kopf mit Film-Bogen ist pixelgleich zum Stand vorher (erster Bildschirm, Desktop und Handy).
- [ ] Alle Sprungmarken `#technik-clip`, `-thin`, `-genius`, `-butterfly`, `-invisible`, `-tape`, `-keratin` und `#finder`, `#packungen` funktionieren (Menü und Produktseite verlinken darauf).
- [ ] Jedes Kapitel hat denselben Aufbau; bei 1440×900 sind Kopf und Dreierbild eines Kapitels zusammen in einem Bildschirm zu sehen.
- [ ] Die drei Rahmen eines Dreierbilds sind exakt gleich groß; die Vollaufnahme ist nirgends beschnitten.
- [ ] Platz 3 zeigt die Befestigung (nach Zusammenführen von D geprüft für Clip-in, Extra dünnes Tressenband, Genius, Butterfly, Invisible).
- [ ] In keinem Film ist Elfenbeinrand oder Ziffernleiste zu sehen.
- [ ] Kein gedrehtes, überlappendes oder als Kreis/Pille beschnittenes Produktfoto auf der Seite.
- [ ] Kein Text unter 0.93rem, Beschriftungen nicht unter 0.7rem.
- [ ] Kein getrenntes Wort in Titeln, Zeilen und Listen (de und pt, 390 px und 1440 px).
- [ ] Kein waagerechter Überlauf der Seite bei 390, 768, 1024, 1440 px in de, en, es, pt.
- [ ] Höhe der Seite: Desktop höchstens 19 000 px (heute 21 252), Handy höchstens 24 000 px (heute 30 262).
- [ ] Übersicht: mit Tabulator wechselt die Tafel je Zeile, Enter springt zum Kapitel; am Handy sieben Zeilen mit Medaillon.
- [ ] Wischbereiche sind mit der Tastatur erreichbar und benannt.
- [ ] axe ohne Verstöße (de und pt, beide Breiten).
- [ ] Bei reduzierter Bewegung und Pause-Schalter stehen Filme und Übergänge.

## 7. Offene Punkte

- Solange C nicht zusammengeführt ist, stehen die alten Tafeln in den neuen Rahmen; die Abnahme der Tafelwirkung erfolgt danach.
- Der Film zu Invisible Tape (432) zeigt ein Netzband mit Maschen (siehe `D-erstbilder.md`). Bis zur Klärung bleibt er an seinem Platz.
- Für Clip-in gibt es keine echte Clip-Nahaufnahme des Leitstücks 429 (Lücke in D); Platz 3 zeigt bis dahin die Tressenkanten.
- `Header.tsx` (Menü mit Medaillons) gehört keinem Strang und bleibt unverändert.
