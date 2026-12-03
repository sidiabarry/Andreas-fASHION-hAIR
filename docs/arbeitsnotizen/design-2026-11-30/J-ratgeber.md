# J – Ratgeber, Themenseiten und Fragen

Gestaltungsvorgabe für die Umsetzung. Stand 3.12.2026. Gilt für

- `/[locale]/ratgeber` (Übersicht)
- `/[locale]/ratgeber/[thema]` (sieben Techniken und Double Drawn)
- `/[locale]/fragen` (17 Fragen in 6 Gruppen)

Inhalt, Reihenfolge der Aussagen, `generateMetadata` und JSON-LD von Strang H bleiben, wie sie sind. Diese Vorgabe ändert nur, wie die Seiten aussehen und sich lesen. Sie enthält keinen fertigen Code, nur Gerüste, die Maße festlegen.

**Leitsatz: Links wird gelesen, rechts wird gezeigt.** Der Text steht auf allen drei Seiten links, Bild, Tafel und Film rechts. Am Handy: erst der Text, dann das Bild. Wer nur liest, verliert nichts; wer schaut, sieht echtes Haar.

## Zuerst lesen

1. `00-leitlinie.md` – Raster, drei Flächen, Schrifttabelle, Tabus. Gilt vollständig.
2. `docs/arbeitsnotizen/besucher.md` – vier Fragen des ersten Bildschirms, eine Hauptaktion je Bildschirm.
3. `B-extensions-techniken.md` (Dreierbild, Film im Rahmen) und `C-technik-tafeln.md` (Tafel, Siegel, Legende).
4. `scripts/seo-check.mjs` – die Prüfungen zu Ratgeber und Fragen. Sie sind harte Grenzen (Abschnitt 3.11).

## 1 Befund

Gemessen an Bildschirmfotos des Stands von Strang H (1440×900 und 390×844, Deutsch).

| Nr. | Was | Wo | Folge |
| --- | --- | --- | --- |
| 1 | Eine Spalte mit 820 px, Überschriften in Geist 600, keine Display-Schrift, kein Goldwort, kein Raster | alle drei Seiten | Die Seiten sehen wie Rechtstexte aus, nicht wie das Atelier. |
| 2 | Erster Bildschirm ohne Foto, ohne Preis, ohne Weg zur Anfrage | Themenseite | Drei der vier Fragen aus `besucher.md` bleiben offen. Am Handy kommt die Tafel bei y ≈ 1050, das erste Produktfoto im dritten Bildschirm. |
| 3 | Vier zusätzliche Flächen: weiße Karte Radius 22 (`.rg-plate`), `.rg-box`, Tabellenrahmen Radius 18, Sandkasten Radius 22 | alle | Verstoß gegen „drei Flächen“. |
| 4 | `ProductCard`-Raster in 820 px: vier Spalten zu etwa 180 px, Bild 172 px breit, Name bricht dreizeilig | Themenseite | Bilder unter der Mindestbreite von 300 px. |
| 5 | Getrennte Wörter: „Klebestrei-fen“, „In-vestition“, „Ate-lier“, „vergli-chen“, „zuschnei-den“ | Fließtext, Titel | Tabu der Leitlinie. |
| 6 | Vergleich im Scrollrahmen mit 640 px Mindestbreite, sichtbar sind Technik und eine Spalte, kein Wischhinweis | Übersicht, Handy | Der Vergleich ist am Handy nicht benutzbar. |
| 7 | Alle 17 Antworten offen: 6508 px (7,7 Bildschirme). Sprungleiste aus sechs Pillen in drei Zeilen vor der ersten Frage | Fragen, Handy | Wer wenig Zeit hat, findet ihre Frage nicht. |
| 8 | Überschrift „Sofort bestellbar“ über dem Satz „Auf Anfrage …“ | Tape-In, Keratin | Widerspruch. |
| 9 | Legende der Tafel in 1rem Mono-Versalien | Themenseite | Wirkt grob neben der feinen Zeichnung. |
| 10 | Kein Bild und kein Film auf Übersicht und Fragen | – | Für die Fragen-Seite gewollt (3.5), für die Übersicht zu wenig. |
| 11 | Bei 320 px rollt die Seite 38 px seitwärts (`af-grid` mit `ProductCard`, Breite 358 px) | Themenseite | Entfällt mit den Stückzeilen aus 3.6. |
| 12 | Autorinnenzeile und Datum als graue Kleinzeile ganz am Seitenende | Übersicht, Themenseite | Die freigegebene Autorin ist kaum zu sehen (3.8). |

Seitenhöhen heute: Übersicht 5653 px (1440) und 7502 px (390), Themenseite 3837 und 5316, Fragen 4707 und 6508.

## 2 Maßstäbe

- **Kommen Sie näher.** Jede Technik zeigt ein scharfes Foto eines echten Stücks, die Tafel und, wo vorhanden, den Film – im ersten Bildschirm.
- **Antwort zuerst.** Die Frage ist die `h1`, der Satz direkt darunter die Antwort. Daran wird nichts verschoben.
- **Überfliegbar, Tiefe auf Abruf.** Am Handy steht das Wichtige kurz da, das Ganze liegt einen Fingertipp dahinter.
- **Kaufen ohne Druck.** Preis „ab“ aus dem Katalog, ein ruhiger Weg zu den Stücken, ein Goldknopf je Seite – und der gehört der Foto-Beratung.
- **Nichts Neues behaupten.** Keine Zahl, kein Zitat, kein Foto, das es nicht gibt.

## 3 Zielbild

### 3.1 Gemeinsames

Präfix `rg-`, alles in `src/components/ratgeber/ratgeber.css` (Datei neu schreiben). Die drei Seiten tragen am äußeren Element die Klasse `rg`.

```css
.rg {
  --rg-gap: clamp(88px, 10vw, 152px);       /* Kapitelabstand */
  --rg-head-gap: clamp(32px, 4vw, 56px);    /* Kopf → Inhalt */
  --rg-frame-r: 28px;                       /* Fotorahmen, ≤ 760: 22px */
  --rg-paper: #fffdf8;                      /* nur als Wert der Tafel, keine neue Fläche */
  hyphens: manual;
  overflow-x: clip;
  padding-top: calc(var(--af-nav-h) + clamp(20px, 4vw, 56px));
}
.rg [id] { scroll-margin-top: calc(var(--af-nav-h) + 24px); }
```

- **Breite:** `.rg-wrap` nutzt die volle `--af-wrap` (die 820 px entfallen). Raster: 12 Spalten, 24 px (ab 1081); 8 Spalten, 20 px (761–1080); 1 Spalte (bis 760).
- **Abstände:** zwischen Kapiteln `--rg-gap`, Kopf zu Inhalt `--rg-head-gap`, sonst nur 8, 16, 24, 32, 48 (`--af-space-2/4/5/6/7`). 12 px (`--af-space-3`) nur zwischen Rahmen und Bildunterschrift und als Lücke in Wischleisten.
- **Flächen:** Fotorahmen (3:4, Radius `--rg-frame-r`, `--af-shadow-l`), Tafel (`.xe-plate`, global vorhanden), Glas (nur der Kaufbereich, 3.6). Sonst Haarlinien `--af-line`. Kein Kasten im Kasten. `.rg-plate`, `.rg-box`, die Tabellen- und die Sandkarte entfallen.
- **Silbentrennung:** `hyphens: manual` in allen Titeln und ab 761 px auch im Text. Bis 760 px im Fließtext `hyphens: auto`, nie in Titeln, Zeilennamen, Knöpfen, Pillen und Mikrozeilen.

**Schrift**

| Klasse | Wofür | Schrift | Größe / Zeile | Farbe |
| --- | --- | --- | --- | --- |
| `rg-eyebrow` | Überzeile | Mono, Versalien, 0.2em | 0.74rem, Goldpunkt 7 px davor | `--af-muted` |
| `rg-title--page` | `h1` Übersicht, Fragen | `--af-display` 500, −0.022em | `clamp(2.4rem, 4.6vw, 4.2rem)` / 1.0 | `--af-ink`, `em` kursiv in `--af-gold` |
| `rg-title` | `h1` Themenseite (die Frage) | `--af-display` 500, −0.02em | `clamp(2.1rem, 3.7vw, 3.3rem)` / 1.04; bis 760: `clamp(1.9rem, 8.4vw, 2.3rem)` | `--af-ink`, kein Goldwort |
| `rg-answer`, `rg-lead` | Antwort, Vorspann | Sans 400 | `clamp(1.0625rem, 1.35vw, 1.24rem)` / 1.6, höchstens 52ch | `--af-ink` |
| `rg-h2` | Kapiteltitel | `--af-display` 500, −0.018em | `clamp(1.75rem, 2.8vw, 2.6rem)` / 1.05 | `--af-ink` |
| `rg-h3` | Zwischentitel | `--af-display` 500 | `clamp(1.4rem, 1.9vw, 1.75rem)` / 1.1 | `--af-ink` |
| `rg-row` | Zeilenname (Technik, Begriff) | `--af-display` 500 | 1.45rem / 1.15; bis 760: 1.2rem | `--af-ink` |
| `rg-q` | Frage im Akkordeon | `--af-display` 500 | 1.3rem / 1.25; bis 760: 1.2rem | `--af-ink` |
| `rg-text` | Lesetext, Antworten | Sans 400 | 1.0625rem / 1.6, höchstens 62ch | `--af-ink` |
| `rg-small` | Nebentext, Einheit, Grundpreis | Sans 400 | 0.93rem / 1.5 | `--af-muted` |
| `rg-micro` | Beschriftung, Bildunterschrift, Legende | Mono, Versalien, 0.18em | 0.7rem / 1.4 | `--af-muted` |
| `rg-num` | Ziffern I–VII | `--af-display` kursiv | wie der Text daneben, im Kopf 1.75rem | `--af-gold` |

Bewusste Abweichung von der Leitlinie: Lesetext auf diesen Seiten 17 px in Tinte statt 16 px in Grau. Es sind Leseseiten, die Leserinnen sind 35 bis 65 (`besucher.md`: am Handy besser 17 px).

**Zwei Linkformen, sonst keine**

- `rg-link`: Text mit Haarlinie darunter, Pfeil dahinter. Hover und Fokus: Linie wird Gold (`transform: scaleX`), Pfeil 4 px nach rechts. Mindesthöhe 44 px.
- `rg-pill`: Pille mit Goldrand (1 px `--af-gold`), `rg-micro`, nur für den Hinweis „Auf Anfrage“ und die Sprungleisten. Nie gefüllt.

Goldfläche (`--af-gold-fill`) trägt nur der eine Knopf der Foto-Beratung (3.7).

### 3.2 Themenseite

Reihenfolge im Dokument – sie ist auch die Lesereihenfolge am Handy:

```
<article class="af-wrap rg-wrap">
  <div class="rg-top">
    <header class="rg-hero">   Pfad · Kennzeile · h1 · Antwort · Kaufzeile
    <div class="rg-pair">      Foto/Film des Stücks + Tafel
    <section class="rg-glance"> „Auf einen Blick“ + Vorteile + Zu bedenken
    <footer class="rg-sign">   Signatur der Autorin + Stand (3.8)
    <figure class="rg-detail"> Nahaufnahme
  </div>
  <section class="rg-shop" id="stuecke">
  <nav class="rg-next">
  <GuideAsk id="beratung">
</article>
```

`rg-foot` entfällt; Datum und Autorinnenzeile stehen in `rg-sign`.

**Raster ab 1081 px**

```css
.rg-top    { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); column-gap: 24px; }
.rg-hero   { grid-column: 1 / span 5; grid-row: 1; align-self: center; padding-right: 24px; }
.rg-pair   { grid-column: 6 / span 7; grid-row: 1; display: grid; grid-template-columns: 1fr 1fr; gap: 24px; }
.rg-glance { grid-column: 1 / span 7; grid-row: 2; margin-top: var(--rg-gap); }
.rg-sign   { grid-column: 1 / span 7; grid-row: 3; margin-top: var(--af-space-7); }
.rg-detail { grid-column: 9 / span 4; grid-row: 2 / span 2; margin-top: var(--rg-gap);
             align-self: start; position: sticky; top: calc(var(--af-nav-h) + 24px); }
```

Am Probeaufbau gemessen (1440): Textspalte 503 px, Bildpaar 713 px, zwei Rahmen je 345×460, Nahaufnahme 397×529. Beim längsten Thema (Tressenband) ist der Kopf 526 px hoch; der erste Bildschirm ist bei y ≈ 690 vollständig, also Frage, Antwort, Preis, Foto, Tafel und der Weg zur Beratung ohne Scrollen. Die verworfene Variante (Kopf über volle Breite, darunter drei Rahmen) schnitt die Rahmen am unteren Rand ab und ließ rechts ein Drittel leer.

**Kopf `rg-hero`, von oben nach unten**

1. Pfad (`common.breadcrumb`), `rg-micro`, Ziele 44 px hoch.
2. Kennzeile: Goldziffer der Technik (`rg-num`, 1.75rem), Gold-Haarlinie 56 px, dann `ext.labels.count` in `rg-micro`. Ist die Technik nur auf Anfrage zu haben: dahinter `rg-pill` mit `ext.labels.onRequestBadge`. Double Drawn hat keine Ziffer: stattdessen `rg-eyebrow` mit `guide.kicker`.
3. `h1.rg-title` – die Frage, Wortlaut unverändert.
4. `p.rg-answer` – unmittelbar nach der `h1`, nichts dazwischen (Prüfskript).
5. `div.rg-buy` – Kaufzeile, 24 px Abstand, Haarlinie darüber (3.6).

**Bildpaar `rg-pair`** in `SwipeRegion` (Name: `ext.labels.pairRegion`)

| | Rahmen 1: das Stück | Rahmen 2: die Tafel |
| --- | --- | --- |
| Fläche | Fotorahmen 3:4, Radius `--rg-frame-r`, `--af-shadow-l` | `.xe-plate` im Kasten 3:4, Zeichnung mittig, Legende unten |
| Inhalt | `next/image` mit `priority`: scharfe Vollaufnahme des Leitstücks (`lead.image`), Alt `product.imageAlt` | `MethodDiagram` (`variant="full"`, `loading="eager"`, Titel `ext.labels.diagram`) und `MethodLegend` in `rg-micro` |
| Film | hat das Leitstück einen Film: `AmbientVideo` liegt über dem Foto und blendet ein. Nur am `video`: `transform: scale(1.26); transform-origin: 50% 38%` (schneidet den Elfenbeinrand des Films weg) | – |
| Zutaten | Marke `ext.labels.film` oben links (Elfenbein-Pille, `rg-micro`, kein Glas); `FilmSwitch` unten rechts (`ext.labels.motionPause`, 44 px) | – |
| Unterschrift | `ext.labels.pieceCaption` | `ext.labels.plateCaption` |

- Leitstück, Nahaufnahme und Film kommen aus `methodShowcases(available).find((m) => m.id === method)` – dieselbe Quelle wie die Extensions-Seite.
- **Standbild ist das Produktfoto, nicht das Filmposter.** Die Poster sind unscharf (576 px Quelle); das Foto ist scharf und ist zugleich die vollwertige Fassung ohne Bewegung.
- Ein Filmrahmen wird nie breiter als etwa 400 px dargestellt.
- `FilmSwitch` setzt fest die Klasse `xt-filmswitch`; deren Aussehen steht nur in `extensions.css`. In `ratgeber.css` deshalb `.rg .xt-filmswitch` eigens setzen (44×44, Elfenbein-Kreis, Tinte), `extensions.css` nicht laden und nicht ändern.

**`rg-glance` – „Auf einen Blick“**

- `h2` (`guide.factsTitle`, `rg-h2`), darunter `dl.rg-facts` mit den sechs Zeilen von `GuideFacts`. Es muss die **erste `dl` in `main`** bleiben und genau sechs `dt` haben.
- Zeile: Beschriftung (`dt`, `rg-micro`, Spalte 9.5rem) | Wert (`dd`, Sans 550, 1.0625rem, Tinte). Haarlinie zwischen den Zeilen, Zeilenhöhe mindestens 56 px. Bis 760 px: Beschriftung über dem Wert, eine Spalte.
- Darunter, 48 px Abstand, zwei Blöcke nebeneinander (je die halbe Breite, bis 760 px untereinander): `ext.labels.pros` mit Häkchen, `ext.labels.consider` mit Strich. Die Titel bleiben `h2` (Gliederung von H), sehen aber aus wie `rg-h3`. Listenpunkte `rg-text`, Zeichen in `--af-gold` als Kontur, `aria-hidden`.

**`rg-detail` – Nahaufnahme**: Fotorahmen 3:4 mit `showcase.detail`, Alt leer, Unterschrift `ext.labels.detailCaption`, `loading="lazy"`. Bleibt beim Lesen der Liste stehen (sticky) und endet mit `rg-top`.

**`rg-next` – andere Techniken**: `rg-eyebrow` `ext.nav.label`, `h2` `guide.othersTitle` (bei Double Drawn `guide.techniquesTitle`). Liste in zwei Spalten (bis 760 px eine). Zeile: Siegel 64 px (`MethodDiagram variant="detail"`, lazy) | Goldziffer mit der festen Nummer I–VII der Technik | Name (`rg-row`) und Kurzzeile (`rg-small`) | Pfeil. Die ganze Zeile ist der Link, mindestens 96 px hoch, Haarlinie darunter. Am Ende `rg-link` mit `guide.compareLink` nach `/extensions`.

**Varianten**

| Fall | Kopf | Rest |
| --- | --- | --- |
| Technik nur auf Anfrage (Tape-In, Keratin) oder kein freies Stück | Kein Foto. `rg-hero` Spalten 1–7, die Tafel allein in natürlicher Größe in Spalten 8–12 (höchstens 520 px). Kaufzeile ohne Preis: Satz `ext.labels.onRequest`, `rg-link` `ext.labels.requestCta`, darunter `guide.askJump`. | `rg-glance`: `dl` Spalten 1–6, die zwei Listen Spalten 8–12, kein `rg-detail`. `rg-shop`: Titel `ext.labels.onRequestBadge` statt `ext.labels.inShop` (behebt Befund 8), kein Glas, keine Stückzeilen – nur Satz und Link. |
| Double Drawn | Bildpaar aus zwei Fotorahmen: `lead.image` und `lead.secondImage ?? lead.extraImages[0]` des ersten freien Stücks mit `ends === "full"`. Unterschriften `ext.labels.pieceCaption`, `ext.labels.detailCaption`. | `rg-glance`: `h2` `pdp.endsTitle`, Vorspann `pdp.endsLead`, zwei Spalten ohne Kasten (verjüngt / voll: `h3` und Text, Haarlinie dazwischen). Kein `rg-detail`. Die erste `dl` gibt es hier nicht – wie heute. |

### 3.3 Übersicht

```
<div class="af-wrap rg-wrap">
  <div class="rg-cover">
    <header class="rg-head">        Überzeile · h1 · Vorspann · Sprungleiste
    <section class="rg-index">      h2#rg-techniques · sieben Zeilen
    <div class="rg-index__stage">   Tafel, wechselt mit der Zeile
  </div>
  <section class="rg-cmp" id="rg-table">   Vergleich (3.4)
  <section class="rg-more" id="rg-more">   Double Drawn · Fragen
  <section class="rg-lex">                 h2#begriffe · Begriffe A–Z
  <footer class="rg-sign">
  <GuideAsk id="beratung">
</div>
```

Anker `rg-techniques`, `rg-table`, `rg-more`, `begriffe` und die `id` der Begriffe bleiben.

**Kopf (Spalten 1–7):** `rg-eyebrow` `guide.kicker`; `h1.rg-title--page` aus dem neuen Schlüssel `guide.titleEm` (`*…*` wird `em` in Gold-Kursiv); `guide.lead`; `nav.rg-jump` (Name `guide.onPage`) mit vier Pillen in einer Zeile: `ext.nav.label` → `#rg-techniques`, `ext.compare.kicker` → `#rg-table`, `guide.termsTitle` → `#begriffe`, `footer.faq` → `/fragen`. Bis 760 px rollt die Leiste in sich, mit Verlauf am rechten Rand.

**Sieben Techniken (`rg-index`, Spalten 1–7)** – Zeile:

- Goldziffer in 44 px Spalte | Name als `h3` (`rg-row`), der Link ist über die ganze Zeile gespannt (`::after { inset: 0 }`) nach `/ratgeber/<slug>` | Pfeil.
- Darunter der erste Satz der Antwort (`rg-text`) – wie heute.
- Darunter eine Kennzeile (`rg-small`): `guide.buyFrom` oder `guide.buyAt` mit dem Preis des günstigsten freien Stücks, dahinter Einheit und Grundpreis desselben Stücks. Gibt es kein freies Stück: `rg-pill` `ext.labels.onRequestBadge`.
- Mindesthöhe 96 px, Haarlinie darunter. Hover und Fokus: ein weißer Grund blendet hinter der Zeile ein (`opacity`, 360 ms), Name in Gold, Pfeil 4 px.
- Unter der Liste einmal `PriceNote` (ohne `unit`).

**Bühne (`rg-index__stage`, Spalten 9–12, über beide Zeilen des Rasters, sticky):** eine `.xe-plate` (397 px breit bei 1440), darin sieben `MethodDiagram` übereinander, das erste `eager`, dazu Legende und `ext.labels.count`. Die Zeichnung der Zeile unter dem Zeiger oder im Fokus blendet ein. Ganz `aria-hidden` – die Bühne wiederholt nur, was die Zeile sagt.

```css
.rg-index__stage .rg-fig { opacity: 0; transition: opacity var(--af-dur) var(--af-ease); }
.rg-index__stage .rg-fig:first-child { opacity: 1; }
.rg-cover:has(.rg-index li:is(:hover, :focus-within)) .rg-fig:first-child { opacity: 0; }
.rg-cover:has(.rg-index li:nth-child(1):is(:hover, :focus-within)) .rg-fig:nth-child(1) { opacity: 1; }
/* … bis nth-child(7); gleiches Muster wie .xt-index in extensions.css */
```

Die Bühne gibt es nur bei `@media (min-width: 901px) and (hover: hover)`. Sonst entfällt sie, und jede Zeile trägt vorn ihr Siegel (56 px, `MethodDiagram variant="detail"`): Siegel, Ziffer und Name in der ersten Zeile, Satz und Kennzeile über die volle Breite. 901–1080 px: Liste Spalten 1–5, Bühne Spalten 6–8 (353 px).

**`rg-more`:** `h2` `guide.moreTitle`. Spalten 1–7: zwei Zeilen im selben Zeilenmuster – Double Drawn (Frage und erster Satz der Antwort) und die Fragen-Seite (`faqPage.title` und `faqPage.metaDescription`). Spalten 9–12: Fotorahmen 3:4 mit `secondImage` des freien Double-Drawn-Leitstücks, Alt leer, Unterschrift `pdp.endsFullLabel`. Kein freies Stück: kein Bild, die Zeilen laufen über Spalten 1–8.

**Begriffe (`rg-lex`):** `h2#begriffe` `guide.termsTitle`. `dl.rg-terms` in zwei CSS-Spalten ab 901 px (`break-inside: avoid` je Eintrag). Der erste Begriff jedes Buchstabens trägt links in einer 56 px breiten Rinne die Initiale in Gold-Kursiv (`span aria-hidden` im `dt`) – wie in einem alten Lexikon. `dt#id` in `rg-row`, `dd` in `rg-text`, Link im Satz mit 44 px Zielhöhe.

Bewusste Ausnahme: Der erste Bildschirm der Übersicht zeigt kein Foto, sondern die Tafel. Die Seite ist ein Inhaltsverzeichnis; das Foto steht in `rg-more` und auf jeder Themenseite.

### 3.4 Vergleich

`section.rg-cmp#rg-table`, `h2` `guide.tableTitle`, darunter `guide.tableCaption` als Vorspann. Die Seite selbst rollt nie seitwärts.

**Ab 761 px: echte Tabelle auf der Tafel.** `<table>` auf `.xe-plate` (Innenabstand 8 px) in `SwipeRegion` (`ext.labels.compareRegion`). Mindestbreite der Tabelle 720 px, erste Spalte sticky mit Schattenkante rechts als Hinweis, `overscroll-behavior-x: contain`. Zeilenkopf: Siegel 44 px und Name als Link zur Themenseite. Spaltenköpfe `rg-micro`. Zellen für Hitze, Kleber, tägliches Abnehmen: Zeichen (Häkchen oder Strich) **und** Wort (`ext.compare.yes` / `no`) – nie nur Farbe. Nur waagerechte Haarlinien, Zeilen mindestens 64 px. `caption` bleibt (sichtbar oder `af-sr`, wie heute).

**Bis 760 px: vier Blöcke statt Tabelle.** `div.rg-cmp__groups` – je Kriterium ein Block, in dieser Reihenfolge: `ext.compare.who`, `ext.compare.heat`, `ext.compare.glue`, `ext.compare.daily`.

- Kriterium als `h3` in `rg-micro`.
- Darunter eine `dl`: Antwort als `dt` (Spalte 9.25rem; bei Ja/Nein-Kriterien mit Zeichen), die Techniken mit dieser Antwort als `dd` – schlichter Text mit Kommas, in der Reihenfolge I–VII. Namen ohne Leerzeichen brechen nicht um (`white-space: nowrap`).
- Antworten in der Reihenfolge ihres ersten Auftretens.
- Am Probeaufbau gemessen: etwa 830 px, also ein Bildschirm; in Deutsch und Portugiesisch ohne Querscrollen. Eine fünfte Gruppe „Befestigung“ machte daraus 1534 px und entfällt.
- Darunter `<details class="rg-cmp__all">` mit `summary` aus dem neuen Schlüssel `guide.tableAll` (Zeile 56 px hoch, Plus rechts). Darin die volle Tabelle in ihrem eigenen Scrollrahmen.

```css
@media (min-width: 761px) {
  @supports selector(::details-content) {
    .rg-cmp__groups { display: none; }
    .rg-cmp__all > summary { display: none; }
    .rg-cmp__all::details-content { content-visibility: visible; height: auto; }
  }
}
```

Dazu `<OpenDetailsOnWide selector=".rg-cmp__all" minWidth={761} keepOpen />`, damit ab 761 px auch der echte Zustand „offen“ ist. Browser ohne `::details-content`: Die Blöcke bleiben sichtbar (2×2), die Tabelle liegt hinter dem Schalter. Nichts geht verloren.

Die Tabelle steht immer im HTML – für Suchmaschinen ändert sich nichts.

### 3.5 Fragen-Seite

Bewusst nur Schrift: kein Bild, kein Film. Wer hier ist, sucht eine Antwort.

**Kopf:** `rg-eyebrow` `faqPage.kicker`; `h1.rg-title--page` aus dem neuen Schlüssel `faqPage.titleEm`; `faqPage.lead`; ein `rg-link` `guide.askJump` → `#beratung`.

**Aufbau `div.rg-faq__body`**

| Breite | Sprungnavigation `nav.rg-jump` (Name `faqPage.jump`) | Gruppen |
| --- | --- | --- |
| ab 1081 | Spalten 1–3, sticky (`top: calc(var(--af-nav-h) + 24px)`), senkrechte Liste: Goldziffer I–VI und Gruppenname, Zeilen 44 px | Spalten 5–11 (713 px), **Antworten offen** |
| 761–1080 | eine Zeile Pillen über dem Inhalt | eine Spalte, höchstens 62ch, Antworten offen |
| bis 760 | eine Zeile Pillen, rollt in sich, Verlauf rechts, nicht sticky | **Akkordeon** |

**Gruppe:** `section.rg-group#<id>`, `h2` (`rg-h2`, Goldziffer davor als `aria-hidden`), Abstand zwischen Gruppen `--rg-gap`, am Handy 48 px.

**Frage:** das vorhandene `.af-faq`-Muster, mit Regeln unter `.rg-faq .af-faq`:

```html
<details>
  <summary><h3 class="af-faq__q rg-q">Frage</h3><i aria-hidden="true"></i></summary>
  <p class="rg-text">Antwort</p>
</details>
```

- `summary` mindestens 64 px hoch (Handy 56); die ganze Zeile ist das Ziel. Das Plus aus zwei Gold-Haarlinien bleibt, wie `.af-faq` es zeichnet (beim Öffnen dreht ein Strich per `transform`, aus Plus wird Minus). Haarlinie zwischen den Fragen.
- Antwort in `rg-text`, Tinte statt Grau, höchstens 62ch, 24 px Abstand nach unten.
- `.af-faq` bringt `margin-top: 44px` und `max-width: 860px` mit: unter `.rg-faq` beides aufheben (Abstand kommt vom Raster).
- Kein `name`-Attribut: Es dürfen mehrere Antworten zugleich offen sein.
- Die erste Frage der ersten Gruppe trägt `open` – so sieht man am Handy sofort, wie die Seite arbeitet.
- **Ab 761 px sind alle Antworten offen** (lesen, vergleichen, suchen im Text): per CSS wie im Vergleich (`summary` ohne Plus und ohne Zeigerhand, `::details-content` sichtbar), dazu `<OpenDetailsOnWide selector=".rg-faq details" minWidth={761} keepOpen />`. Ohne JavaScript arbeitet das Akkordeon überall.
- Es bleiben genau 17 `h3` in `main` (Prüfskript). Deshalb auf dieser Seite kein weiteres `h3` – auch nicht in `GuideAsk`.

**Ein leiser Weg je Gruppe** (unter der letzten Frage, `rg-link`, nur vorhandene Texte): Beratung → `#beratung` (`guide.askJump`); Extensions → `/ratgeber#rg-table` (`guide.tableTitle`); Stücke → `/kollektion?kategorie=topper` (`categories.topper.label`); Versand → `/versand-und-zahlung` (`footer.shipping`); Rückgabe → `/widerruf` (`footer.withdrawal`); Zahlung: keiner.

Erwartete Höhe am Handy mit geschlossenen Antworten: etwa 2300 px statt 6508 px. Ein Fingertipp bis zur Antwort.

Optional, hinter `@supports`: aktive Gruppe in der Sprungliste per `scroll-target-group` und `:target-current` hervorheben (Name in Tinte, Gold-Haarlinie links). Ohne Unterstützung bleibt die Liste, wie sie ist.

### 3.6 Brücke zum Kauf

Regel: **Der Preis führt zu den Stücken, das Gold führt zur Beratung.** Kein „In den Warenkorb“ auf diesen Seiten, keine Stückzahl, kein Countdown, kein Streichpreis.

**Kaufzeile im Kopf (`rg-buy`)**

```
<div class="rg-buy">
  <a class="rg-buy__price" href="#stuecke"><b>Sofort bestellbar ab 54,00 €</b> →</a>
  <PriceNote locale unit={unitInfo(günstigstes Stück)} />   Einheit · Grundpreis · MwSt. und Versand
  <a class="rg-link" href="#beratung">Foto senden und Empfehlung erhalten</a>
</div>
```

- Der fette Satz ist selbst der Link (Sans 600, 1.0625rem, Tinte, 44 px hoch). `guide.buyFrom`, wenn die freien Stücke mindestens zwei verschiedene Preise haben, sonst `guide.buyAt`. Preis: günstigstes freies Stück der Technik, serverseitig aus dem Katalog, `formatPrice`.
- Einheit und Grundpreis gehören zu genau diesem Stück und stehen unmittelbar darunter (PAngV).
- Kein Goldknopf im Kopf.

**Kaufbereich (`section.rg-shop#stuecke`)** – die eine Glasfläche der Seite.

- Klasse `rg-glass`: das Rezept der Preiskarte aus `shop.css` („Kaufbereich im Atelier-Glas“) abschreiben, nicht importieren – Verlauf, Innenlicht, Goldrand `rgba(140, 94, 6, 0.16)`, Schatten, `backdrop-filter: blur(18px) saturate(170%)`; Radius 28 (Handy 22); Innenabstand `clamp(24px, 3vw, 48px)`. Dazu dieselben deckenden Rückfälle bei `prefers-reduced-transparency: reduce`, `prefers-contrast: more` und `forced-colors`.
- Links (Spalten 1–4): `h2` `ext.labels.inShop` (`rg-h2`), `rg-link` `ext.labels.otherColors` → `/anfrage?thema=extensions&produkt=…`, einmal `PriceNote` ohne `unit`.
- Rechts (Spalten 6–12): die freien Stücke als Zeilen `a.rg-piece` nach `/produkt/<slug>`: Bild 96×128 (3:4, Radius 12, Alt leer) | `<b>` Untertitel des Stücks und darunter Länge · Einheit (`rg-small`) | rechts Preis (Mono, Tinte) und darunter Grundpreis (`rg-small`) | Pfeil. Mindesthöhe 144 px, Haarlinie zwischen den Zeilen. Am Handy: Bild 72×96, Mindesthöhe 112 px, Preis unter dem Namen.
- Hover und Fokus: Name Gold, Pfeil 4 px. Keine Karte in der Karte.
- Alle freien Stücke der Technik, günstigstes zuerst. Der Link zu `/produkt/…` in `main` bleibt (Prüfskript).
- Bis 760 px: Kopf des Bereichs oben, Zeilen darunter, eine Spalte.

Die kleinen Bilder sind hier erlaubt, weil sie Zeilen kennzeichnen, nicht zeigen: Das große Foto desselben Stücks steht im Kopf.

### 3.7 Foto-Beratung (`GuideAsk`, `id="beratung"`)

Letztes Kapitel jeder der drei Seiten, Haarlinie darüber, kein Kasten.

- Spalten 1–6: `rg-eyebrow` `nav.consultation`; `h2` `guide.askTitle`; `guide.askText`; **der eine Goldknopf der Seite** (WhatsApp, `contact.whatsapp`, vorhandene Knopfklassen) und daneben `rg-link` `guide.askForm`; darunter `contact.whatsappNote` in `rg-small`. Ohne WhatsApp-Nummer wird der Formular-Link zum Goldknopf.
- Spalten 8–12: die drei Schritte `extensions.colorSteps.light / photo / answer` mit Goldziffern I–III, Titel in `<b>` (nie `h3`), Text in `rg-small`.
- Bis 760 px: Schritte unter den Knöpfen.

### 3.8 Autorinnenzeile als Signatur (`rg-sign`)

Andréia ist als Autorin freigegeben; der Satz `guide.source` nennt sie mit Link auf „Über Andréia“, und `Article.author` ist die Person. Die Gestaltung macht daraus eine Signatur – so, wie eine Meisterin ihr Werkstück zeichnet: klein, am Ende, mit dem Zeichen des Hauses.

**Wo:** direkt unter dem Text, den sie verantwortet, und vor allem, was verkauft.

- Themenseite: unter „Auf einen Blick“ und den zwei Listen, Spalten 1–7, 48 px Abstand. Am Handy: nach den Listen, vor der Nahaufnahme.
- Übersicht: nach den Begriffen, vor der Foto-Beratung, Spalten 1–7.
- Fragen-Seite: keine Signatur. Strang H führt dort keine Autorin (offener Punkt 7.3).

**Zwei Fassungen am Bildschirm verglichen** (1440, 390 und 320 px; de, en, es, pt):

- A, Verfasserzeile: der Satz in einer Zeile, nur der Name in Display-Kursiv. Am Schreibtisch hübsch, am Handy drei ungleiche Zeilen („Written by Name, / Atelier Andréia's Fashion Hair, / Iserlohn.“).
- **B, Signatur – gewählt:** derselbe Satz, in drei Stufen gesetzt. Ruhig bei jeder Breite, der Name trägt.

```
────                                         Gold-Haarlinie, 56 px
[Phönix]  TEXT:                              rg-micro
          Andréia Pereira Da Costa           Display kursiv, Link
          Atelier Andréia's Fashion Hair, Iserlohn.     rg-small
          STAND: 2. DEZEMBER 2026            rg-micro, <time>
```

**Aufbau**

```
<footer class="rg-sign">
  <span class="rg-sign__rule" aria-hidden="true"></span>
  <Logo variant="mark" size={40} />                       Phönix, Alt leer
  <div>
    <p class="rg-sign__by">{t.rich("guide.source", { label, link, place })}</p>
    <p class="rg-sign__date rg-micro"><time dateTime={GUIDE_UPDATED}>…</time></p>
  </div>
</footer>
```

Es bleibt **ein Satz** im Dokument – für Vorleseprogramme, Suchmaschinen und beim Kopieren lautet er wie heute. Nur die Auszeichnung in `guide.source` wächst um zwei Marken, der Wortlaut bleibt:

| Sprache | `guide.source` |
| --- | --- |
| de | `<label>Text:</label> <link>Andréia Pereira Da Costa</link>, <place>Atelier Andréia's Fashion Hair, Iserlohn.</place>` |
| en | `<label>Written by</label> <link>Andréia Pereira Da Costa</link>, <place>Atelier Andréia's Fashion Hair, Iserlohn.</place>` |
| es | `<label>Texto:</label> <link>Andréia Pereira Da Costa</link>, <place>taller Andréia's Fashion Hair, Iserlohn.</place>` |
| pt | `<label>Texto:</label> <link>Andréia Pereira Da Costa</link>, <place>ateliê Andréia's Fashion Hair, Iserlohn.</place>` |

`label` und `place` werden `span`, `link` bleibt der `Link` auf `/ueber-andrea` (Klasse `rg-sign__name` statt `af-link`).

```css
.rg-sign        { display: grid; grid-template-columns: 40px minmax(0, 1fr); gap: 16px; }
.rg-sign__rule  { grid-column: 1 / -1; width: 56px; height: 1px; background: var(--af-gold); }
.rg-sign__by    { display: flex; flex-wrap: wrap; font-size: 0; line-height: 0; margin: 0; }  /* Komma und Leerzeichen zwischen den Stufen bleiben im Text, sind aber nicht zu sehen */
.rg-sign__label { flex: 0 0 100%; }                       /* rg-micro */
.rg-sign__name  { font: italic 500 clamp(1.35rem, 2.2vw, 2rem) / 1.2 var(--af-display); color: var(--af-ink);
                  text-decoration: underline 1px var(--af-gold); text-underline-offset: 0.2em;
                  white-space: nowrap; padding-block: 10px; }
.rg-sign__place { flex: 0 0 100%; }                       /* rg-small */
.rg-sign__place::first-letter { text-transform: uppercase; }  /* „taller“, „ateliê“ beginnen als eigene Zeile groß */
@media (max-width: 359px) { .rg-sign__name { white-space: normal; } }
```

- Weil der Absatz `font-size: 0` trägt, stehen die Größen der drei Stufen in `rem` (nie `em`). Zeigt ein Browser mit erzwungener Mindestschrift das Komma doch, steht es hinter dem Namen – harmlos.
- Die 56-px-Haarlinie ist dieselbe wie in der Kennzeile des Kopfes: Sie öffnet den Text und schließt ihn.
- Phönix 40 px, oben bündig mit der ersten Zeile. Er ist das Zeichen des Hauses und läuft nur über `Logo`.
- Gemessen am Probeaufbau: Name 291 px breit und als Ziel 58 px hoch bei 1440; 198 px breit und 46 px hoch bei 390 und 320 (dort sind 216 px Platz). Kein Querscrollen.
- Hover und Fokus: Name in `--af-gold`. Sonst keine Bewegung.
- `rg-sign__date`: `guide.updated` mit dem `<time>` von heute. Das sichtbare Datum zieht aus dem Seitenfuß hierher; `dateTime` bleibt gleich `Article.dateModified`.
- Mikrozeilen (`rg-micro`) werden nie getrennt – im Probeaufbau brach sonst „DE-ZEMBRO“.

**Was die Signatur nicht ist:** kein Porträt (es gibt kein freigegebenes), kein Zitat, keine nachgemachte Handschrift und kein Schriftzug als Bild, keine Jahreszahlen, Titel oder Auszeichnungen, keine Sterne. Der Name ist echter Text und echter Link.

Rückfall: Soll `guide.source` unverändert bleiben, gilt Fassung A – `p.rg-sign__by` als `rg-text`, der Name darin wie oben, aber `clamp(1.35rem, 1.8vw, 1.6rem)` und `display: inline-block`. Beide Fassungen sind geprüft; B ist die bessere.

### 3.9 Zustände je Breite

| Bauteil | 1440 | 1024 | 390 |
| --- | --- | --- | --- |
| Themenseite Kopf | Text Spalten 1–5 (503 px), Bildpaar Spalten 6–12 (2 × 345×460), erster Bildschirm bei y ≈ 690 vollständig | Kopf über volle Breite (höchstens 62ch); darunter Dreierreihe: Stück, Tafel, Nahaufnahme je 312×416 | Kopf als Block; Bildpaar als Wischleiste, Rahmen 78vw (304×406), Lücke 12 px, randlos bis zur Bildschirmkante, `scroll-snap`; das Foto ragt ab y ≈ 600 in den ersten Bildschirm |
| „Auf einen Blick“ | Spalten 1–7, Nahaufnahme Spalten 9–12 sticky (397×529) | volle Breite: `dl` 5/8, Listen 3/8 | Beschriftung über Wert; Listen untereinander; dann Signatur; dann Nahaufnahme über volle Breite |
| Kaufbereich | Glas, Kopf Spalten 1–4, Zeilen Spalten 6–12 | Kopf oben, Zeilen darunter | wie 1024, Bild 72×96 |
| Andere Techniken | zwei Spalten | zwei Spalten | eine Spalte |
| Übersicht Titelseite | Liste Spalten 1–7, Bühne Spalten 9–12 | Liste Spalten 1–5, Bühne Spalten 6–8; ohne Zeiger (`hover: none`): keine Bühne, Siegel in den Zeilen | keine Bühne, Siegel 56 px in jeder Zeile |
| Vergleich | Tabelle auf Tafel, passt ohne Rollen | Tabelle auf Tafel, passt ohne Rollen | vier Blöcke (etwa 830 px), ganze Tabelle hinter `guide.tableAll` |
| Begriffe | zwei Spalten | zwei Spalten (ab 901) | eine Spalte, Initiale in der Rinne |
| Fragen | Liste links sticky, Antworten offen | Pillenzeile, Antworten offen | Pillenzeile, Akkordeon, erste Frage offen |
| Foto-Beratung | Text Spalten 1–6, Schritte Spalten 8–12 | untereinander | untereinander |

Gerüst der Themenseite bei 761–1080 px:

```css
.rg-top    { grid-template-columns: repeat(3, minmax(0, 1fr)); column-gap: 20px; }
.rg-hero   { grid-column: 1 / -1; grid-row: 1; max-width: 62ch; padding-right: 0; }
.rg-pair   { grid-column: 1 / span 2; grid-row: 2; gap: 20px; margin-top: var(--rg-head-gap); }
.rg-detail { grid-column: 3; grid-row: 2; position: static; margin-top: var(--rg-head-gap); }
.rg-glance { grid-column: 1 / -1; grid-row: 3; }
.rg-sign   { grid-column: 1 / -1; grid-row: 4; }
```

Bis 760 px: `.rg-top { display: block }`; die Wischleiste: `display: flex; gap: 12px; overflow-x: auto; scroll-snap-type: x mandatory; margin-inline: -24px; padding-inline: 24px; scroll-padding-inline: 24px`, Rahmen `flex: 0 0 78vw`.

### 3.10 Bewegung

Nur `opacity` und `transform`:

- Bühne der Übersicht blendet um (360 ms).
- Zeilengrund blendet ein, Pfeil 4 px, Linie unter `rg-link` wächst (`scaleX`), Plus dreht.
- Film blendet über das Foto (vorhandenes Verhalten von `AmbientVideo`).
- Optional einmaliges Aufsteigen der Kapitel um 16 px in 600 ms über `animation-timeline: view()` – nur hinter `@supports`, nur bei `prefers-reduced-motion: no-preference`, nicht bei `html[data-motion="paused"]`.

Kein Zoom beim Überfahren, kein Parallax, kein automatischer Wechsel, kein Film auf Übersicht und Fragen-Seite. Ein Film je Themenseite.

Bei `prefers-reduced-motion: reduce` und `html[data-motion="paused"]`: alle Übergänge aus, der Film wird nicht geladen, Filmmarke und `FilmSwitch` verschwinden. Übrig bleibt das scharfe Foto – eine vollwertige Fassung, kein Ersatz.

### 3.11 Barrierefreiheit, Leistung, feste Grenzen

- **Ziele** mindestens 44 px (Pillen, Pfad, Schalter, Links im Satz); Zeilen 56 bis 144 px.
- **Kontrast:** Tinte auf Grund 16,5:1, Grau 6,2:1, Goldtext 5,3:1. Gold nie für Fließtext kleiner als 0.93rem außer in Ziffern und Zeichen, die `aria-hidden` sind.
- **Fokus:** 2 px `--af-focus`, 3 px Abstand, auf jeder Zeile, jedem Link, jedem `summary`. Bei gespannten Links liegt der Ring um die ganze Zeile.
- **Nie nur Farbe:** Ja/Nein immer Zeichen und Wort.
- **Wischleisten** über `SwipeRegion` (benannt, per Tastatur erreichbar).
- **Überschriften:** eine `h1`; Kapitel `h2`; Zeilennamen, Kriterien und Fragen `h3`. Schritte der Beratung `<b>`.
- **Bilder:** Kopfbild der Themenseite mit `priority` (LCP), Tafel `eager`, alles andere `lazy`. Jeder Rahmen hat `aspect-ratio: 3 / 4` – kein Verrutschen. `sizes` passend: Kopf `(min-width: 1081px) 345px, (min-width: 761px) 31vw, 78vw`.
- **Film:** `preload="none"`, startet erst im Sichtfeld, stumm, mit Schalter (WCAG 2.2.2).
- **Kein Drittanbieter, keine Inline-Skripte.** Alles Server Components außer `SwipeRegion`, `FilmSwitch`, `AmbientVideo`, `OpenDetailsOnWide`.

**Feste Grenzen aus `scripts/seo-check.mjs`**

- `/ratgeber/<thema>`: Text der `h1` ist genau die Frage; das `p` direkt nach `</h1>` ist die Antwort; die erste `dl` in `main` hat genau sechs `dt`; `main` enthält einen Link auf `/produkt/…`, wo es freie Stücke gibt; sichtbares `<time dateTime>` gleich `Article.dateModified`.
- `/fragen`: genau 17 `h3` in `main` (16, wenn eine Frage entfällt).
- `/ratgeber`: `DefinedTermSet` bleibt.
- `generateMetadata` und die JSON-LD-Aufrufe werden nicht angefasst. `guide.title` und `faqPage.title` bleiben für Metadaten und JSON-LD; die neuen `…titleEm` sind nur die sichtbare Fassung mit Hervorhebung.

## 4 Bauteile

| Bauteil | Datei | Aufgabe |
| --- | --- | --- |
| `ratgeber.css` | `src/components/ratgeber/ratgeber.css` | neu schreiben nach 3.1–3.11 |
| `GuideFacts` | vorhanden | Markup `dl.rg-facts` nach 3.2, sechs Zeilen bleiben |
| `GuideTable` | vorhanden | Tabelle auf Tafel, Siegel im Zeilenkopf, Zeichen und Wort |
| `GuideAsk` | vorhanden | Aufbau nach 3.7, neue Eigenschaft `id` |
| `GuideFrame` | neu | Fotorahmen 3:4 mit Unterschrift; optional Film (`AmbientVideo`, Marke, `FilmSwitch`) |
| `GuidePieces` | neu | Glas-Kaufbereich mit Stückzeilen (3.6) |
| `GuideBuy` | neu | Kaufzeile im Kopf; wählt `buyFrom` / `buyAt` / Auf Anfrage |
| `GuideCompareGroups` | neu | vier Blöcke für das Handy aus denselben Daten wie `GuideTable` |
| `GuideJump` | neu | Sprungleiste (Pillen) und senkrechte Liste der Fragen-Seite |
| `GuideSign` | neu | Signatur nach 3.8 |

Alle neuen Bauteile sind Server Components.

Über öffentliche Schnittstellen nutzen, nicht ändern: `MethodDiagram`, `MethodLegend`, `SwipeRegion`, `FilmSwitch`, `AmbientVideo`, `PriceNote`, `OpenDetailsOnWide`, `Logo`, `Arrow`, `methodShowcases`, `unitInfo`, `productText`, `formatPrice`, `Link` aus `@/i18n/navigation`.

**Neue Texte** (sieben Schlüssel, alle vier Sprachen; `i18n` liest gegen)

| Schlüssel | de | en | es | pt (pt-BR) |
| --- | --- | --- | --- | --- |
| `guide.titleEm` | Extensions und Haarteile, \*kurz erklärt\* | Hair extensions and hairpieces, \*briefly explained\* | Extensiones y postizos, \*explicados en breve\* | Extensões e peças capilares, \*explicadas em poucas palavras\* |
| `faqPage.titleEm` | Ihre Fragen, \*kurz beantwortet\* | Your questions, \*briefly answered\* | Sus preguntas, \*respondidas en breve\* | Suas perguntas, \*respondidas em poucas palavras\* |
| `guide.buyFrom` | Sofort bestellbar ab {price} | Ready to order from {price} | Disponible ya desde {price} | Pronta entrega a partir de {price} |
| `guide.buyAt` | Sofort bestellbar für {price} | Ready to order for {price} | Disponible ya por {price} | Pronta entrega por {price} |
| `guide.askJump` | Foto senden und Empfehlung erhalten | Send a photo and get a recommendation | Enviar una foto y recibir una recomendación | Enviar uma foto e receber uma recomendação |
| `guide.tableAll` | Ganze Tabelle zeigen | Show the full table | Ver la tabla completa | Ver a tabela completa |
| `guide.onPage` | Auf dieser Seite | On this page | En esta página | Nesta página |

Die beiden `…titleEm` wiederholen wörtlich `guide.title` und `faqPage.title`, nur mit Sternchen um die hervorgehobenen Wörter.

Dazu eine Änderung an einem vorhandenen Schlüssel: `guide.source` erhält in allen vier Sprachen die Marken `<label>` und `<place>` (Tabelle in 3.8). Kein Wort ändert sich. Beide Seiten, die den Schlüssel nutzen, gehören zu J und werden zusammen umgestellt.

Alles andere kommt aus vorhandenen Schlüsseln (`guide.*`, `faqPage.*`, `ext.labels.*`, `ext.compare.*`, `ext.nav.label`, `extensions.colorSteps.*`, `product.*`, `price.*`, `pdp.ends*`, `contact.*`, `nav.consultation`, `footer.*`, `categories.topper.label`, `common.*`).

## 5 Erlaubte Dateien

Ändern:

- `src/app/[locale]/ratgeber/page.tsx`, `src/app/[locale]/ratgeber/[thema]/page.tsx`, `src/app/[locale]/fragen/page.tsx` – nur den Rumpf der Seite, nicht `generateMetadata`, nicht die JSON-LD-Aufrufe.
- `src/components/ratgeber/**`.
- `src/messages/{de,en,es,pt}.json` – nur die sieben neuen Schlüssel und die zwei Marken in `guide.source`.

Nicht ändern: `src/app/[locale]/extensions/page.tsx` (Strang F arbeitet darin), `src/components/extensions/**`, `src/components/shop.css`, `globals.css`, `src/data/guide.ts`, `src/data/methods.ts`, `src/lib/**`, `src/components/pdp/**`, `src/components/fx/**`, `src/components/Logo.tsx`, Katalog, `scripts/**`.

## 6 Abnahme

- [ ] `npm run verify` grün; `npm run seo:check` grün (gegen den gebauten Server: `npm run build`, `AFH_DEMO=1 npx next start -p <PORT>`, dann `BASE=http://localhost:<PORT> npm run seo:check`).
- [ ] Themenseite 1440×900: Frage, Antwort, Preis mit Grundpreis, Foto, Tafel und der Weg zur Beratung ohne Scrollen sichtbar (Probe: `tressenband`, `genius-weft`).
- [ ] Themenseite 390×844: Frage, Antwort und Preiszeile im ersten Bildschirm, das Foto ragt hinein.
- [ ] `tape-in-extensions` und `keratin-bondings`: nirgends „Sofort bestellbar“, kein Preis, Tafel allein im Kopf.
- [ ] `double-drawn`: zwei Fotos im Kopf, kein Siegel, keine Ziffer.
- [ ] Bei 320, 390, 1024, 1440 px rollt keine Seite seitwärts (`scrollWidth === clientWidth` am `html`).
- [ ] Vergleich am Handy: vier Blöcke in einem Bildschirm; die ganze Tabelle öffnet sich und rollt nur in ihrem Rahmen. In de, en, es, pt geprüft.
- [ ] Fragen am Handy: geschlossen höchstens etwa 2600 px; 17 `h3`; ab 761 px alle Antworten offen, auch ohne JavaScript lesbar.
- [ ] Signatur auf Übersicht und jeder Themenseite: Phönix, drei Stufen, Name als Link auf `/ueber-andrea` (Ziel mindestens 44 px hoch), Datum als `<time>`; kein Porträt, kein Zitat. Der Text des Absatzes lautet in allen vier Sprachen wie vor der Umstellung (`textContent` vergleichen).
- [ ] Kein getrenntes Wort in Titeln; ab 761 px auch nicht im Text.
- [ ] Nur drei Flächen: Fotorahmen, Tafel, Glas (einmal je Themenseite). Kein Kasten im Kasten.
- [ ] Genau ein Goldknopf je Seite (Foto-Beratung).
- [ ] Jedes Ziel mindestens 44 px; Fokus auf jeder Zeile sichtbar; Tastatur erreicht alle Wischleisten.
- [ ] `prefers-reduced-motion: reduce` und Pause-Schalter: kein Film, keine Übergänge, Foto steht.
- [ ] Bildschirmfotos 1440×900, 1024×768, 390×844 und reduzierte Bewegung für alle drei Seitentypen selbst angesehen.
- [ ] Kein Preis ohne Einheit und Grundpreis desselben Stücks; `PriceNote` je Preisliste einmal.

## 7 Offene Punkte und Risiken

**Offene Punkte**

1. **Preisangaben (legal-compliance):** Reicht die Kaufzeile mit `PriceNote` samt Grundpreis im Kopf, und reicht bei der Übersicht eine `PriceNote` unter der Liste? Beobachtung außerhalb von J: `PackRow` auf der Extensions-Seite zeigt Preise ohne Grundpreis.
2. **Standbild statt Filmposter (Inhaberin, Orchestrator):** Diese Vorgabe zeigt als Standbild das scharfe Produktfoto und lässt den Film darüber einblenden. Das weicht von B ab (dort Poster). Soll das auch für die Extensions-Seite gelten?
3. **Signatur auf der Fragen-Seite (Strang H, Inhaberin):** Heute führt die Fragen-Seite keine Autorin. Soll sie dieselbe Signatur tragen? Dann müsste H `FAQPage` und den sichtbaren Satz ergänzen.
4. **Porträt (Inhaberin):** Gibt es ein freigegebenes Foto von Andréia, kann die Signatur es später neben dem Phönix tragen (rund, 56 px). Bis dahin bleibt es beim Zeichen des Hauses.
5. **Double-Drawn-Zeichnung (Strang A):** `Bundle` in `EndsCompare.tsx` ist nicht exportiert. Mit Export könnte die Themenseite die Zeichnung als Tafel zeigen; bis dahin zwei Fotos.
6. **`FilmSwitch` (Strang B):** Wunsch nach optionaler `className`, damit J nicht `.rg .xt-filmswitch` überschreiben muss.
7. **`OpenDetailsOnWide` (Strang A)** liegt unter `pdp/`; J nutzt es als fremdes Bauteil. Ein Umzug nach `components/` wäre sauberer.
8. **Nahaufnahme 426 (Tressenband):** zeigt dunkles Haar im Querformat neben blondem Leitstück; Auswahl liegt bei Strang D.
9. **Übersetzungen (i18n, Strang H):** sieben Schlüssel gegenlesen; die zwei Marken in `guide.source` abnicken (sonst Fassung A, siehe 3.8); die Frage als `h1` bleibt ohne Goldwort.
10. **Kopfmenü:** verlinkt den Ratgeber nicht; nur der Fuß. Nicht Sache von J.
11. **Leitlinie:** Zeile für Strang J in der Zuständigkeitstabelle von `00-leitlinie.md` trägt der Orchestrator nach.

**Risiken**

- `:has()` und `::details-content` fehlen in älteren Browsern: Die Bühne bleibt dann bei Tafel I, der Vergleich zeigt Blöcke und Schalter, die Fragen bleiben ein Akkordeon. Alles lesbar.
- Ältere Browser ohne `::details-content` öffnen die Antworten ab 761 px erst durch `OpenDetailsOnWide`: einmaliges Verrutschen beim Laden möglich. In aktuellen Browsern keines.
- `backdrop-filter` kostet Leistung auf schwachen Handys: nur eine Glasfläche je Seite, mit deckendem Rückfall.
- Mehr Bilder als heute: Die Themenseite wird am Handy länger (Probeaufbau etwa 6800 px statt 5316 px). Der Gewinn liegt im ersten Bildschirm; die Signatur und der Kaufbereich kommen früher als heute.
- Preise und freie Stücke ändern sich mit dem Katalog: Jede Zeile muss den Fall „kein freies Stück“ beherrschen (Variante „Auf Anfrage“).

## 8 Referenzen

Aus Kenntnis der Häuser, nicht tagesaktuell geprüft; keine Vorlage wird kopiert.

- **Eigene Seite:** „Kommen Sie näher.“ der Startseite, Dreierbild und Tafeln der Extensions-Seite, Glas-Preiskarte der Produktseite – die drei Flächen und die Ziffern I–VII stammen von dort.
- **Aesop:** Beschriftung klein, Wert groß, Haarlinien statt Kästen, kurze Antworten.
- **Hermès:** ein Bild je Gedanke; Zeichnung neben Foto – daher das Bildpaar aus Stück und Tafel.
- **Great Lengths:** Vergleich der Methoden getrennt von der Erklärung; jede Methode an ihrer Form erkennbar – daher die Siegel.
- **Kupferstich-Tafelwerke (Encyclopédie):** Tafel neben dem erklärenden Text, Ziffern, Initialen im Lexikon.
- **Kinfolk, Cereal:** große Frage in Serifen, Vorspann, Weißraum, Verfasserzeile in Kursiv – daher die Signatur.
- **Baymard-Befunde zu Akkordeons:** am Schreibtisch offen, am Handy zugeklappt (im Code von `OpenDetailsOnWide` bereits genannt).
