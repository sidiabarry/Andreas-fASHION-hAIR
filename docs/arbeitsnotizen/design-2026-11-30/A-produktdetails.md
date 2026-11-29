# Strang A: Produktseite, Bereich „Details“

Zuerst lesen: `00-leitlinie.md` (Raster, Schrift, Flächen, Dateibesitz). Kaufbereich oben (Galerie, Glas-Preiskarte, Merkmal-Tafel, Kaufknopf, Beratungszeile) wird nicht angefasst.

## 1. Befund

Aufnahmen: Live-Seite, Desktop 1440×900 und Handy 390×844. Nachstellen mit Playwright (`deviceScaleFactor: 1`, ganze Seite).

- **A1** `/de/produkt/genius-weft-55-cm-blond-ombre-425`, Desktop, y 1450–2900
- **A2** dieselbe Seite, Desktop, y 2900–4350
- **A3** `/de/produkt/double-drawn-echthaar-45-cm-dunkelbraun-435`, Desktop, y 1450–4350
- **A4** Seite 425, Handy, y 1700–4200
- **A5** `/pt/produkt/clip-in-extensions-55-cm-kupferbraun-lockig-4-teile-431`, Desktop y 1350–3000 und Handy y 2500–4200

| Nr. | Was schlecht aussieht | Warum | Aufnahme |
| --- | --- | --- | --- |
| 1 | Der Bereich beginnt direkt unter der Glaskarte, deren Schatten fällt auf die erste Zeile. Einzige Überschrift ist „DETAILS“ in 11 px. | Kein Abstand, kein Kapitelanfang, keine Hierarchie. | A1, A3 |
| 2 | Zwei Textspalten über `columns: 2`. Die Reihenfolge hängt von der Textlänge ab: bei 425 steht „Pflege“ rechts oben, bei 435 links unten. | Mehrspaltensatz statt Raster, Spalten ungleich hoch, nichts ist wiederzufinden. | A1, A3 |
| 3 | Rund 600 Wörter grauer Text in 15 px, kein einziges Bild zwischen Kaufbereich und „Die Technik dahinter“. | Gegenüber dem Maßstab (ein großes Bild, wenige Zeilen) eine Textwand. | A1 |
| 4 | Zwischentitel („So funktioniert es“) sind kleiner als der Fließtext (0.82rem fett). Aufklapp-Zeichen stehen an Bereichen, die am Desktop offen sind. | Umgekehrte Hierarchie, Bedienzeichen ohne Funktion. | A1 |
| 5 | „Was Sie davon haben“: fetter Anfang läuft ohne Trennung in den Satz („Goldblond Ombré Ihr Haar wirkt …“). | Zwei Aussagen in einer Zeile, keine Gliederung. | A1 |
| 6 | „Eigenschaften“ wiederholt Länge, Farbe und Packung aus der Merkmal-Tafel; „Echthaar“ steht doppelt. | Wiederholung, sechs Haarlinien-Zeilen ohne Ordnung. | A1, A3 |
| 7 | „Versand, Rückgabe und Bezahlung“: drei Listenarten in einer Spalte (Ringpunkte in 0.8rem, Textknopf, loser Absatz). | Kein gemeinsames Muster. | A1 |
| 8 | „Die Technik dahinter“: Tafel 280 px breit, schwebt allein in einer 1240 px breiten Zeile. | Bild zu klein, kein Bezug zum Raster. | A2 |
| 9 | „Ihre Farbe ist nicht dabei?“: Fächer aus fünf gedrehten Pillen-Ausschnitten fremder Produktfotos. | Zufällige Ausschnitte, gedreht und überlappend (Tabu laut Leitlinie). | A2, A3 |
| 10 | „Wie die Spitzen fallen“: zwei Karten nehmen 45 % der Breite ein, rechts bleibt die Seite leer. Zeichnung als gleich dicke Kammstriche. | Kein Raster, Zeichnung nicht in der Strichsprache der Tafeln. | A3 |
| 11 | „Leicht auf dem Kopf“: Balkendiagramm gegen ein Smartphone. | Ein Messgeräte-Baustein im Atelier; das Gewicht steht schon in der Merkmal-Tafel. | A2, A3 |
| 12 | Jeder Block hat eine andere Breite, Ausrichtung und Überschriftengröße (`af-mono`, `af-h3`, `af-h2`). | Kein durchgehendes Raster, keine Schriftskala. | A2, A3 |
| 13 | Handy: vier gleich aussehende Aufklappzeilen ohne Bild; danach Tafel, Fächer, Balken. Lange Wörter werden getrennt („Investi-tion“, pt „experimen-tar“). | Kein Rhythmus, globale Silbentrennung in schmalen Spalten. | A4, A5 |

## 2. Maßstäbe (aus Kenntnis der Seiten, nicht tagesaktuell geprüft)

- **Hermès, Loro Piana:** unter dem Kauf nur wenige, klar benannte Abschnitte; große Bilder, kleine Versalien-Beschriftung, keine Kästen. Übernommen: Abschnitte als Kapitel mit Luft, Text direkt auf dem Grund.
- **Cartier:** Angaben als Liste mit Haarlinien, Bezeichnung links, Wert rechts. Übernommen für Technik-Angaben.
- **Aesop:** drei kurze Zeilen („Geeignet für“, „Anwendung“) neben einem ruhigen Bild. Übernommen für „So funktioniert es“ und „Für wen es passt“.
- **Bellami:** nennt je Set genau, was in der Packung liegt. Übernommen als Prinzip für das Merkblatt, aber nur mit Angaben aus dem Katalog.

## 3. Zielbild

Ein neuer Bereich mit der Wurzelklasse `.pd` ersetzt `PdpDetails` und die Blöcke `TechniqueSpotlight`, `ColorsBand`, `EndsCompare`, `WeightCompare`. Er steht in `.af-wrap`, direkt nach `.af-pdp`. Abstand zum Kaufbereich `clamp(88px, 10vw, 152px)`. Raster: 12 Spalten, 24 px.

Reihenfolge von oben nach unten. Ein Abschnitt erscheint nur, wenn es Inhalt dafür gibt.

### 3.1 Kopf (`pd-head`)

- Überzeile: `pdp.detailsTitle` („Details“).
- Titel h2: neuer Schlüssel `pdp.chapterTitle` („Das Stück *im Detail.*“), Sternchen werden zu `<em>`.
- Darunter Haarlinie über 12 Spalten. Spalten 1–8, linksbündig.

### 3.2 Über dieses Stück (`pd-about`)

- **Desktop:** Spalten 1–5 Fotorahmen 3:4 (klebt beim Scrollen: `position: sticky; top: calc(var(--af-nav-h) + 24px)`), Spalten 7–12 Text.
- **Bild:** `product.secondImage` (laut Vertrag die Technik-Nahaufnahme). Fehlt es: `atelierImages[0]`. Fehlt auch das: kein Bild, Text in Spalten 1–8.
- **Bildunterschrift (Pflicht):** derselbe Hinweis wie in der Galerie. Für `secondImage`: `product.imageNoteStaged` bzw. `product.imageNoteRelit` je nach `imageKindOf(product)`; für ein Atelierfoto `product.captionAtelier`. Mikro-Beschriftung unter dem Rahmen. `alt`: neuer Schlüssel `pdp.aboutImageAlt`.
- **Text:** h3 `pdp.aboutTitle`; `copy.story` als „Lesetext groß“ in `--af-ink`. Ohne `copy.story`: `text.description`.
- **Zwei ruhige Zeilen** darunter, je mit Haarlinie oben: Zeilenname (`product.copy.how`, `product.copy.good`) und Lesetext (`copy.howItWorks`, `copy.goodFor`).
- **Handy:** Bild zuerst (volle Breite), dann Titel und Geschichte offen. Die zwei Zeilen als `<details>`, zugeklappt.

### 3.3 Was Sie davon haben (`pd-gains`)

- h3 `pdp.benefitsFull`. Je Vorteil aus `copy.benefits` („Merkmal → Nutzen“): Goldziffer I, II, III … (Display kursiv, 1.6rem), Merkmal als Zeilenname, Nutzen als Lesetext darunter. Haarlinie über jedem Eintrag.
- **Desktop:** 3 Einträge je 4 Spalten; 2 Einträge je 6; 4 Einträge je 3; 5 Einträge: 3 + 2.
- **Handy:** ein `<details>` mit h3 als `summary`, Einträge untereinander.

### 3.4 Die Technik dahinter (`pd-tech`, nur Extensions mit `method`)

- **Desktop:** Spalten 1–5 Tafel (`figure.xe-plate` mit `MethodDiagram` und `MethodLegend`, Breite der Spalte, höchstens 480 px); Spalten 7–12 Text, senkrecht mittig.
- **Text:** Überzeile `pdp.techKicker`; h3 in Titelgröße `clamp(2rem, 3.6vw, 3.2rem)` mit `ext.methods.<id>.name`; Leitsatz `ext.methods.<id>.tagline`.
- **Angaben** als `<dl>` mit fünf Zeilen und Haarlinien: links Mikro-Beschriftung (`ext.labels.who`, `fix`, `wear`, `heatGlue`, `best`), rechts Wert (`ext.methods.<id>.who` usw., `--af-sans` 1rem, Gewicht 550). Kein Kasten.
- Link `pdp.techLink` zu `/extensions#technik-<id>` (Unterstrich-Link, 44 px hoch).
- **Handy:** Tafel zuerst (höchstens 420 px, mittig), dann Text. Zeilen der `<dl>`: Beschriftung über dem Wert.

### 3.5 Merkblatt (`pd-sheet`)

- Eine Tafel (`.xe-plate`, Innenabstand `clamp(24px, 4vw, 48px)`) über Spalten 1–12 mit zwei Spalten: links h3 `pdp.specsTitle` und Liste aus `text.specs`; rechts h3 `product.copy.care` und Liste aus `copy.care`. Ohne Pflege: eine Spalte, Tafel in Spalten 1–8.
- Listen: Zeilen mit Haarlinie, `--af-sans` 1rem in `--af-ink`, kein Aufzählungszeichen.
- **Doppelte Einträge:** Ein Eintrag entfällt in der Anzeige, wenn sein Text vollständig in einem anderen Eintrag desselben Stücks enthalten ist („Echthaar“ neben „100 % Echthaar aus Vietnam, besonders fein“). Sonst wird nichts gekürzt oder ergänzt.
- **Handy:** Spalten untereinander, offen.

### 3.6 Wie die Spitzen fallen (`pd-ends`, nur mit `product.ends`)

- **Desktop:** Spalten 1–4 h3 `pdp.endsTitle`, Lesetext `pdp.endsLead`, Mikro-Hinweis `pdp.endsNote`. Spalten 6–12 zwei gleich große Tafeln (`.xe-plate`, Zeichnung 3:4) nebeneinander.
- Unter jeder Zeichnung: Zeilenname (`endsTaperedLabel`, `endsFullLabel`) und Lesetext. Die Tafel des eigenen Stücks trägt `.pdp-seal` mit `pdp.endsThis` und eine zweite Goldlinie (`outline: 1px solid var(--af-gold); outline-offset: 4px`).
- **Zeichnung neu** nach den Federregeln: Band oben als Kontur (2.4), 28 Strähnen als gefüllte, an- und abschwellende Linien (0.9–1.5) in Tusche, Grundlinie als Goldlinie (1.1). Längenverteilung wie bisher (gleiche Formeln und Startwerte 434/428). Bausteine in `hairDraw.ts` ergänzen.
- **Handy:** Text, dann die zwei Tafeln nebeneinander (je halbe Breite); unter 360 px untereinander.

### 3.7 Häufige Fragen (`pd-faq`)

- **Desktop:** Spalten 1–4 h3 `pdp.faqTitle`; Spalten 6–12 Liste aus `<details>`.
- `summary`: Frage als Zeilenname (Display 1.3rem), rechts Plus-Zeichen 14 px in einer 44-px-Fläche; Antwort als Lesetext, höchstens 62ch. Haarlinien zwischen den Fragen. Auf allen Breiten zugeklappt.
- Letzter Eintrag derselben Liste: `pdp.trustFold` mit dem bisherigen Inhalt (`TrustFacts compact`, `ReturnPreview`, Satz `objections.payA`). Ab 901 px geöffnet, am Handy zugeklappt (wie bisher). Text darin mindestens 0.93rem; Stile nur über `.pd-faq …` in `details.css`.

### 3.8 Ihre Farbe ist nicht dabei? (`pd-colors`, nur Extensions)

- Ruhiges Band mit Haarlinie oben und unten, kein Kasten, keine Bilder. Spalten 1–7 h3 `pdp.colorsTitle` und Lesetext `pdp.colorsText`; Spalten 9–12 untereinander Goldknopf (`af-cta-gold af-glass af-glass--gold`, `pdp.colorsWhatsapp`) und Unterstrich-Link `pdp.colorsAsk`.
- Unter dem Text eine Reihe von höchstens sechs Farbscheiben (32 px, Goldring 1 px, `aria-hidden`): `swatch` der übrigen lieferbaren Packungen als Verlauf, wie in `ColorRow`. Packungen ohne `swatch` werden übersprungen; ohne Scheiben entfällt die Reihe.
- **Handy:** alles untereinander, Knopf volle Breite.

### 3.9 Darunter (bestehende Bausteine)

`PartingCompass`, `CustomStrip`, `RecentlyViewed`, „Weitere Packungen“, Zubehör bleiben in dieser Reihenfolge. Nur angleichen: Überschriften „Weitere Packungen“ und Zubehör als h2 in der Titel-Schrift (`pd-title`, Größe `clamp(2rem, 3.6vw, 3.2rem)`), Abstand davor wie zwischen Kapiteln.

### Zustände und Bewegung

- Jeder Abschnitt erscheint einmal beim Hineinscrollen (16 px, 600 ms), umgesetzt mit CSS `animation-timeline: view()` hinter `@supports`; ohne Unterstützung sofort sichtbar. Aus bei reduzierter Bewegung und Pause-Schalter.
- `details`: Plus dreht zu Minus (`transform`, 360 ms). Fokusring `--af-focus`, 2 px, Abstand 3 px.
- Kein Hover-Zoom außer am Fotorahmen (`scale(1.03)`, 1.2 s).
- Ohne Transparenz, bei „mehr Kontrast“ und in erzwungenen Farben: Tafeln und Linien mit `CanvasText`-Rahmen.

## 4. Bauteile

| Bauteil | Datei | Stand |
| --- | --- | --- |
| `PdpDetails` | `PdpBlocks.tsx` | Neu aufgebaut: rendert 3.1–3.8 in dieser Reihenfolge. Neue Parameter: `product`, `text`, `method`, `swatches`. Darf in neue Datei `PdpChapters.tsx` wandern, Export bleibt. |
| `TechniqueSpotlight` | `PdpBlocks.tsx` | Wird zu 3.4, Aufruf aus `PdpDetails`. |
| `ColorsBand` | `PdpBlocks.tsx` | Wird zu 3.8; Parameter `images` entfällt, neu `swatches: string[][]`. |
| `EndsCompare` | `EndsCompare.tsx` | Neu gezeichnet (3.6). |
| `WeightCompare` | `WeightCompare.tsx` | **Entfällt:** Aufruf und Datei löschen. Schlüssel `pdp.weight*` bleiben in den Textdateien. |
| `OpenDetailsOnWide` | `OpenDetailsOnWide.tsx` | Bleibt. Ergänzen: auf breiten Bildschirmen öffnet ein `toggle`-Ereignis den Bereich wieder, damit er dort nicht zuklappt. |
| `ColorRow`, `QuickBenefits`, `Assurance`, `localizedColor` | `PdpBlocks.tsx` | Unverändert (Kaufbereich). |
| Stile | neu `src/components/pdp/details.css` | Alle Klassen mit Präfix `pd-`. Import in `produkt/[slug]/page.tsx`. Schriftwerte der Leitlinie als eigene Klassen (`pd-eyebrow`, `pd-title`, `pd-h3`, `pd-row`, `pd-lead`, `pd-text`, `pd-micro`). |
| Wiederverwendet | – | `.xe-plate`, `.xd`, `.xd-legend`, `.pdp-seal`, `.af-cta-gold`, `.af-glass`, `.af-link`, `MethodDiagram`, `MethodLegend`, `TrustFacts`, `ReturnPreview`, `Arrow`. |
| Nicht mehr benutzt | – | `.pdp-details*`, `.af-faq--compact` auf dieser Seite, `.pdp-tech*`, `.pdp-colors*`, `.af-ends*`, `.af-weight*`. Die Regeln bleiben in `shop.css` und `globals.css` stehen. |

`page.tsx`: Der Wrapper `.af-pdp__after` bleibt für `PartingCompass` bis Zubehör. `otherPacks` wird durch die `swatch`-Listen der übrigen lieferbaren Packungen ersetzt.

### Neue Texte (am Ende von `pdp` anhängen)

| Schlüssel | de | en | es | pt |
| --- | --- | --- | --- | --- |
| `pdp.chapterTitle` | Das Stück *im Detail.* | The piece *in detail.* | La pieza *en detalle.* | A peça *em detalhe.* |
| `pdp.aboutImageAlt` | {name}, {subtitle}: Nahaufnahme | {name}, {subtitle}: close-up | {name}, {subtitle}: primer plano | {name}, {subtitle}: detalhe |

## 5. Erlaubte Dateien

- `src/components/pdp/**` (einschließlich neuer Dateien)
- `src/app/[locale]/produkt/[slug]/page.tsx`: nur Importe und alles ab `<PdpDetails` bis vor `<StickyBuyBar`
- `src/messages/{de,en,es,pt}.json`: nur `pdp.*` und `product.*`

Nicht ändern: `shop.css`, `globals.css`, `src/components/product/**`, `src/components/extensions/**`, Katalog, alles oberhalb von `<PdpDetails` in `page.tsx`.

## 6. Abnahme

- [ ] `npm run verify` und `npm run build` ohne Fehler.
- [ ] Geprüft auf 425, 431, 435 (Extensions), 422 (Topper) und einem Stück ohne `copy`, je de und pt, 1440×900 und 390×844: kein waagerechter Überlauf (`scrollWidth <= innerWidth`).
- [ ] Kaufbereich und Galerie sind pixelgleich zum Stand vorher (Bildvergleich des ersten Bildschirms).
- [ ] Zwischen Glaskarte und Kapitelkopf liegen am Desktop mindestens 88 px.
- [ ] Reihenfolge der Abschnitte ist bei allen Produkten gleich (3.1 bis 3.8).
- [ ] Kein Text im Bereich unter 0.93rem, Beschriftungen nicht unter 0.7rem (in den Entwicklerwerkzeugen gemessen).
- [ ] Kein getrenntes Wort in Titeln, Zeilennamen und Listen, auch nicht auf pt bei 390 px.
- [ ] Bild in „Über dieses Stück“ trägt den KI- bzw. Atelier-Hinweis.
- [ ] Kein Fächer, kein Balkendiagramm, kein gedrehtes oder überlappendes Element mehr.
- [ ] Höchstens die drei Flächen der Leitlinie; nirgends Kasten im Kasten.
- [ ] Tastatur: alle `details` mit Enter und Leertaste bedienbar, sichtbarer Fokus, Zielgröße mindestens 44 px.
- [ ] axe ohne Verstöße auf den fünf Seiten (`npm run test:e2e` oder axe-core über Playwright).
- [ ] Bei reduzierter Bewegung und Pause-Schalter bewegt sich nichts.
- [ ] Handy: Abstand vom Seitenanfang bis zum Kaufknopf unverändert.

## 7. Offene Punkte

- Texte „Leicht auf dem Kopf“ (`pdp.weight*`) werden nicht mehr gezeigt. Später aus den Textdateien entfernen.
- Unbenutzte Regeln in `shop.css` und `globals.css` (siehe Bauteile) in einem eigenen Aufräumschritt löschen.
- `PartingCompass`, `HeightSimulator`, `MicroHelpers` (Haarteile) sind nicht Teil dieses Strangs und folgen der neuen Skala noch nicht.
- Ältere Stücke ohne `copy` zeigen nur Beschreibung, Merkblatt, Fragen. Ob sie Geschichte und Vorteile bekommen, ist eine Textaufgabe.
