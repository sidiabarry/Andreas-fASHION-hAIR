# Strang G: Filterleiste der Kollektion

Zuerst lesen: `00-leitlinie.md` (Schrift, Flächen, Bewegung). Auftrag der Auftraggeberin, mit Bildschirmfoto der Leiste: „Das will ich auch ein bisschen cooler gestalten und ein bisschen besser einfach.“

Seite: `/kollektion` (`src/app/[locale]/kollektion/page.tsx`), Werkzeuge in `src/components/catalog/**`, Sortierung `src/components/product/SortSelect.tsx`, Filterlogik `src/lib/collection.ts`.

## 1. Befund

Aufnahmen und Messung: Live-Seite, Desktop 1440×900 und Handy 390×844.

- **G1** `/de/kollektion`, Desktop und Handy, oberer Teil
- **G2** `/de/kollektion?kategorie=extensions&methode=clip&farbe=braun`, Desktop und Handy (dort gemessen)
- **G3** `/pt/kollektion?kategorie=extensions`, Handy

| Nr. | Was schlecht ist | Warum | Aufnahme |
| --- | --- | --- | --- |
| 1 | **Gewählte Filter sind nicht zu erkennen.** In G2 tragen „Extensions“, „Clip-in“ und „Braun“ `aria-current`, sehen aber aus wie alle anderen: gleiche Fläche `rgba(255, 253, 249, 0.66)`, gleiche Schriftfarbe. | Die Glas-Fläche (`.af-glass`) übersteuert den gewählten Zustand. Größter Mangel der Leiste. | G2 |
| 2 | Rund 25 gleich laute Knöpfe: sechs Kategorien (50 px hoch) und bis zu 17 Filter-Pillen (44 px), alle weißes Glas mit Schatten. | Keine Rangfolge zwischen „Was suche ich“ und „Verfeinern“. Wirkt wie ein Formular. | G1 |
| 3 | Erste Zeile ist der Licht-Schalter (dunkle Pille), ein Werkzeug für die Bilder. | Das Auffälligste ist das Unwichtigste. Seine Knöpfe sind 40 px hoch (unter 44 px). | G1 |
| 4 | Höhe vom Licht-Schalter bis zur ersten Karte: **508 px** am Desktop, **706 px** am Handy. | Am Handy fast ein ganzer Bildschirm Bedienung vor dem ersten Stück. | G2 |
| 5 | Zahl an jeder Pille (14 Zahlen in Mono). Sie zählt die Kategorie, nicht die Kombination: Mit „Clip-in“ zeigt „Blond 4“, die Kombination ergibt aber 0 Stücke. | Unruhe und Sackgassen. | G2 |
| 6 | Zwei Zahlen für dasselbe: oben „59 Stücke verfügbar“, unten „60 Stücke in dieser Auswahl“. Die untere Zeile mischt Zahl, Verkauft-Hinweis und KI-Hinweis in einem grauen Satz. | Ergebnis ist nicht an einer Stelle; der Pflichthinweis geht unter. | G1 |
| 7 | „Sortieren“ steht rechts oben für sich, am Handy zwischen Kategorien und Filtern. | Gehört zur Ergebniszahl. | G1 |
| 8 | Viermal „Alle“ (Kategorie und drei Filter). Gewählte Filter lassen sich nur über das jeweilige „Alle“ oder gesammelt über „Filter zurücksetzen“ lösen. | Wiederholung; kein Überblick, was gewählt ist. | G2 |
| 9 | Handy: vier waagerecht scrollende Zeilen mit abgeschnittenen Pillen, ohne Hinweis, dass es weitergeht. | Schwer zu bedienen. | G1 |
| 10 | pt: der Licht-Schalter bricht in zwei Zeilen um („Luz natural“, „Luz de escritório“). | Längere Wörter. | G3 |
| 11 | Beschriftungen in 11,2 px Mono; keine Serifenschrift in der Leiste. | Nicht die ruhige Schrift des Maßstabs. | G1 |

## 2. Maßstäbe (aus Kenntnis der Seiten, nicht tagesaktuell geprüft)

- **Hermès, Loro Piana, Aesop:** Kategorie als ruhige Textzeile; darunter eine einzige schmale Zeile mit „Filter“ und „Sortieren“ neben der Stückzahl; Optionen erst nach dem Öffnen. Übernommen.
- **Cartier:** gewählte Filter als kleine Marken mit Kreuz, einzeln lösbar. Übernommen.
- **„Kommen Sie näher.“** (eigene Seite): Serifen-Namen, Haarlinie, Gold für das Gewählte. Übernommen für die Kategorie-Zeile.

## 3. Zielbild

Rangfolge: **1 Kategorie** (was suche ich) → **2 Verfeinern und Ergebnis** (eine Zeile) → **3 Werkzeuge bei den Bildern** (Licht, Farbabgleich, KI-Hinweis) → Karten.

Der Kopf der Seite (Titel, Einleitung, Link zur Extensions-Seite) bleibt. Die Überzeile mit der Stückzahl über dem Titel entfällt (die Zahl steht in der Ergebniszeile).

### 3.1 Kategorie-Zeile (`kf-cats`)

- `nav` mit `aria-label` `collection.filterLabel`. Einträge: `collection.all`, dann die sichtbaren Kategorien. Links wie bisher (`hrefFor({ kategorie })`), `aria-current="page"` am gewählten.
- Aussehen: **Text, keine Pillen.** Zeilenname in `--af-display` 500, 1.45rem (Handy 1.25rem), Abstand zwischen den Einträgen 32 px (Handy 24 px), jede Fläche mindestens 48 px hoch.
- Zustände: nicht gewählt `--af-muted`; Zeiger und Fokus `--af-ink` mit Haarlinie darunter; **gewählt** `--af-ink` mit Goldlinie 2 px (`--af-gold`) unter dem Wort.
- Darunter Haarlinie über die Inhaltsbreite.
- **Handy:** eine Zeile, waagerecht wischbar (`scroll-snap`), rechts 32 px weicher Auslauf, solange Inhalt folgt (CSS). Mit JavaScript rollt `FilterEnhance` den gewählten Eintrag ins Bild; ohne JavaScript bleibt die Reihenfolge, der Auslauf zeigt, dass es weitergeht.

### 3.2 Leiste „Verfeinern und Ergebnis“ (`kf-bar`)

Eine Zeile, 64 px hoch (Handy 56 px), Haarlinie darunter. Sie klebt beim Scrollen unter der Kopfzeile (`position: sticky; top: var(--af-nav-h); z-index: 30`) auf Elfenbein-Glas (`color-mix(in srgb, var(--af-bg) 92%, transparent)` mit `backdrop-filter: blur(16px)`). Das ist das einzige Glas der Leiste.

**Desktop (ab 901 px), von links nach rechts:**

1. Mikro-Beschriftung `collection.refine` (neu).
2. Je Filtergruppe (Methode nur bei „Alle“ und Extensions, Farbe, Länge; nur Gruppen mit mehr als einer Option) ein Aufklapper `<details name="kf">` (nur einer offen):
   - `summary` als ruhige Marke, 44 px hoch, Rand `--af-field-line`, Radius 999 px, **kein Glas, kein Schatten**: ohne Wahl „Farbe“ mit Pfeil; mit Wahl „Farbe: Braun“ in `--af-ink`, Rand `--af-gold`, davor Goldpunkt 6 px.
   - Mit Wahl direkt daneben, optisch in derselben Marke, ein eigener Link „×“ (44 × 44 px, `aria-label` aus neu `collection.remove`) auf `hrefFor({ [gruppe]: null })`.
   - Aufgeklappt: Tafel unter der Marke (`position: absolute`, Mindestbreite 260 px, `--af-raise`, Rand `--af-line`, Radius 20 px, `--af-shadow`), darin Liste von Links, je 44 px: zuerst `collection.any`, dann die Optionen. Gewählte Option mit Goldhaken und `aria-current="true"`.
   - **Keine Stückzahlen.** Eine Option, die mit den übrigen gewählten Filtern kein Stück ergibt, ist kein Link, sondern gedämpfter Text mit `aria-disabled="true"` und `title` aus neu `collection.unavailableOption`. Gerechnet aus dem Katalog (siehe Bauteile).
3. Sobald ein Filter gewählt ist: Unterstrich-Link `collection.reset`.
4. Rechts bündig: Stückzahl `collection.results` (`--af-sans` 0.95rem, `aria-live="polite"`); sind verkaufte Stücke in der Auswahl, dahinter nach einem Mittelpunkt `collection.available`. Dann die Sortierung: Mikro `collection.sortLabel` und das Auswahlfeld ohne Kasten (Textstil mit Pfeil, 44 px hoch, Unterstrich bei Fokus).

**Handy und Tablett (bis 900 px):**

- Leiste: links Knopf `collection.filterButton` (neu) mit Zahl der gewählten Filter in einem Goldpunkt (nur wenn größer 0), rechts die Sortierung.
- Der Knopf ist das `summary` eines `<details class="kf-sheet">`. Aufgeklappt liegt ein **Blatt** am unteren Bildschirmrand (`position: fixed; inset: auto 0 0 0; max-height: 82svh; overflow: auto`, Radius oben 28 px, `--af-raise`), dahinter ein abgedunkelter Grund. Inhalt: je Gruppe Zwischentitel (Display) und Optionen als Links in Zeilen von 48 px, gewählte mit Goldhaken, nicht verfügbare gedämpft; unten `collection.reset` und Knopf `collection.done` (neu).
- Unter der Leiste eine zweite Zeile mit fester Höhe 48 px, waagerecht wischbar: zuerst die Stückzahl, dann je gewähltem Filter eine Marke „Braun ×“ (ganzer Eintrag ist der Link zum Lösen, 44 px hoch). Ohne Filter steht dort nur die Stückzahl. Die Zeile ist immer da, deshalb springt nichts.

### 3.3 Werkzeuge bei den Bildern (`kf-tools`)

Eine Zeile direkt über dem Raster, feste Höhe 44 px:

- Links: `collection.imageNote` (KI-Hinweis, Pflicht) als Lesetext 0.93rem in `--af-muted`.
- Rechts: Mikro `cat.lightLabel`, dann die drei Lichtarten als **Textknöpfe** (44 px hoch, `--af-sans` 0.93rem): gewählt `--af-ink` mit Goldlinie 2 px, sonst `--af-muted`; `aria-pressed` wie bisher, `title` `cat.lightNote`. Keine dunkle Pille.
- Der Farbabgleich (`ColorMatcher`, nur bei Haarteil-Kategorien) steht als Unterstrich-Link daneben.
- **Handy:** KI-Hinweis in der ersten Zeile; darunter Beschriftung und die drei Textknöpfe in einer Zeile, bei Überlänge (pt) waagerecht wischbar statt umbrechend.
- `collection.soldHint` wandert unter das Raster, direkt über den Maßanfertigungs-Streifen.

### 3.4 Zustände und Verhalten

- **Adressen bleiben:** dieselben Parameter `kategorie`, `methode`, `farbe`, `laenge`, `sortierung` mit denselben Werten. Jeder Filter ist ein Link, die Sortierung ein GET-Formular.
- **Ohne JavaScript:** Kategorien, Aufklapper, Blatt, Lösen einzelner Filter und Sortieren (Knopf `collection.apply` im `noscript`) funktionieren. Nur die Lichtvorschau braucht JavaScript.
- **Schließen nach der Wahl:** Aufklapper und Blatt erhalten `key` aus dem Filterzustand, damit sie nach dem Seitenwechsel geschlossen neu entstehen.
- **Mit JavaScript zusätzlich** (kleiner Client-Baustein): Escape und Klick außerhalb schließen; im Blatt bleibt der Fokus im Blatt, die Seite dahinter scrollt nicht, `collection.done` schließt ohne Seitenwechsel und gibt den Fokus an den Knopf zurück.
- **Kein Sprung:** Leiste und Werkzeugzeile haben feste Höhen; gewählte Filter verändern nur den Text der Marke bzw. den Inhalt der festen zweiten Zeile.
- **Leere Auswahl** (nur noch über eine von Hand geänderte Adresse erreichbar): Meldung wie bisher.
- Fokusring `--af-focus` 2 px, Abstand 3 px. Erzwungene Farben: gewählte Zustände mit `CanvasText`-Linie.

### 3.5 Bewegung

- Tafel des Aufklappers: `opacity` und `translateY(6px)` in 180 ms. Blatt: `translateY(100%)` auf 0 in 360 ms, Grund `opacity`.
- Goldlinie der Kategorie: `scaleX` von 0 auf 1 in 360 ms beim Zeigen.
- Aus bei reduzierter Bewegung und Pause-Schalter.

## 4. Bauteile

| Bauteil | Datei | Stand |
| --- | --- | --- |
| Seite | `kollektion/page.tsx` | Im Rumpf (`CollectionPage`, ab `return`): neue Reihenfolge nach 3.1–3.3. `hrefFor`, `sortProducts`, `interleave`, `family`, `stage` bleiben. Die Überzeile `collection.available` über dem Titel entfällt. |
| Verfügbarkeit der Optionen | `kollektion/page.tsx` | Je Gruppe: Optionen aus `facetCounts(inCategory, …)` wie bisher (welche es in der Kategorie gibt). Zusätzlich je Option, ob sie mit den **anderen beiden** gewählten Filtern Treffer hat: `filterProducts(products, { category, …andere })` und darauf `facetCounts`. Die Zahl wird nicht angezeigt. |
| neu `FilterBar` | `src/components/catalog/FilterBar.tsx` | Server-Baustein: Leiste nach 3.2 (Aufklapper, Marken, Zurücksetzen, Stückzahl, Platz für die Sortierung, Blatt, zweite Zeile am Handy). Erhält fertige Gruppen mit `href` je Option. |
| neu `FilterEnhance` | `src/components/catalog/FilterEnhance.tsx` | Client-Baustein ohne eigenes Markup: Escape, Klick außerhalb, Fokus und Scrollsperre im Blatt. |
| `ViewToolbar` | `src/components/catalog/ViewToolbar.tsx` | Neu als Werkzeugzeile nach 3.3 (Textknöpfe). `CatalogTools`, `CatalogGrid`, `ColorMatcher`, `CompareBar`, `CardMedia` bleiben in ihrer Funktion. |
| `SortSelect` | `src/components/product/SortSelect.tsx` | Gleiche Funktion (GET-Formular, sofort anwenden, `noscript`-Knopf). Neu: Beschriftung neben dem Feld, Klassen `kf-sort`. Wird nur auf dieser Seite benutzt. |
| Stile | neu `src/components/catalog/collection.css` | Alle Klassen mit Präfix `kf-`. Import in `kollektion/page.tsx`. Schriftwerte der Leitlinie als `kf-row`, `kf-micro`, `kf-text`. |
| Nicht mehr benutzt auf dieser Seite | – | `.af-toolbar`, `.af-filters`, `.af-tab`, `.af-facets`, `.af-facet*`, `.af-pill`, `.af-viewbar`, `.af-seg`, `.af-sort` und das Glas daran. Die Regeln bleiben in `globals.css` und `shop.css` stehen (`.af-seg`, `.af-pill` und `.af-tab` werden auch an anderen Stellen benutzt). |
| Wiederverwendet | – | `Link` aus `@/i18n/navigation`, `ProductCard`, `CustomStrip`, `filterProducts`, `facetCounts`, `methodOf`, `colorGroupOf`, `lengthBandOf` (unverändert). |

### Neue Texte (am Ende von `collection` anhängen)

| Schlüssel | de | en | es | pt |
| --- | --- | --- | --- | --- |
| `collection.refine` | Verfeinern | Refine | Afinar | Refinar |
| `collection.filterButton` | Filter | Filters | Filtros | Filtros |
| `collection.remove` | {label} entfernen | Remove {label} | Quitar {label} | Remover {label} |
| `collection.done` | Fertig | Done | Listo | Pronto |
| `collection.unavailableOption` | In dieser Auswahl nicht vorhanden | Not available in this selection | No disponible en esta selección | Indisponível nesta seleção |

## 5. Erlaubte Dateien

- `src/app/[locale]/kollektion/page.tsx`: nur der Rumpf von `CollectionPage` und seine Hilfsfunktionen, dazu Importe der Bausteine
- `src/components/catalog/**` (einschließlich neuer Dateien)
- `src/components/product/SortSelect.tsx`
- `src/messages/{de,en,es,pt}.json`: nur neue Schlüssel unter `collection.*`; bestehende Schlüssel (auch `cat.*`, die die Startseite mitbenutzt) weder umbenennen noch ändern

Nicht ändern: `generateMetadata` in `kollektion/page.tsx`, die Aufrufe `JsonLd` und `breadcrumbJsonLd`, `src/lib/seo.ts`, `src/lib/jsonld.ts`, `sitemap.ts`, `robots.ts` (Strang H); `src/lib/collection.ts`; `ProductCard` und übrige Dateien in `src/components/product/**`; `globals.css`, `shop.css`; `src/components/pdp/**`, `src/components/extensions/**`, `src/components/fx/**`.

## 6. Abnahme

- [ ] `npm run verify` und `npm run build` ohne Fehler (`collection.test.ts` grün).
- [ ] `git diff` zeigt in `kollektion/page.tsx` keine Änderung an `generateMetadata`, `JsonLd`, `breadcrumbJsonLd`.
- [ ] Alle Adressen wie vorher: `?kategorie=`, `&methode=`, `&farbe=`, `&laenge=`, `&sortierung=` mit denselben Werten; alte Links (Menü, Startseite, Extensions-Seite) zeigen dieselben Ergebnisse.
- [ ] **Gewählt ist sichtbar:** bei `?kategorie=extensions&methode=clip&farbe=braun` unterscheiden sich gewählte und nicht gewählte Einträge in berechnetem Stil (Linie bzw. Rand in `--af-gold`, Schrift `--af-ink` gegen `--af-muted`) und auf dem Bildschirmfoto.
- [ ] Jeder gewählte Filter ist einzeln mit einem Klick lösbar; „Filter zurücksetzen“ löst alle.
- [ ] **Keine Sackgasse:** Für jede Kategorie und jede über Links erreichbare Kombination ist die Stückzahl größer 0 (Skript über alle Kombinationen).
- [ ] Keine Zahl an Kategorien und Optionen; genau eine Stückzahl auf der Seite (plus „verfügbar“, nur wenn verkaufte Stücke in der Auswahl sind).
- [ ] Höhe von der Oberkante der Kategorie-Zeile bis zur ersten Karte: Desktop höchstens 220 px (vorher 508 px ab Licht-Schalter), Handy höchstens 280 px (vorher 706 px).
- [ ] Vor dem Öffnen sind am Desktop höchstens 14 Bedienelemente in der Leiste sichtbar (vorher rund 25).
- [ ] KI-Hinweis steht direkt über dem Raster und ist lesbar (mindestens 0.93rem).
- [ ] Ohne JavaScript (Playwright `javaScriptEnabled: false`): Kategorie wählen, Aufklapper öffnen, Option wählen, einzeln lösen, sortieren mit „Anwenden“. Am Handy: Blatt öffnen und Option wählen.
- [ ] Tastatur: alles mit Tab erreichbar, Enter und Leertaste öffnen, Escape schließt; im Blatt bleibt der Fokus im Blatt und kehrt zum Knopf zurück.
- [ ] Alle Ziele mindestens 44 px (gemessen), auch Lichtarten und „×“.
- [ ] Kein Sprung beim Filtern: Layout-Verschiebung je Wechsel unter 0.01 (PerformanceObserver `layout-shift`), Leiste und Werkzeugzeile behalten ihre Höhe.
- [ ] Kein waagerechter Überlauf bei 390, 768, 1024, 1440 px in de, en, es, pt; pt: Lichtarten brechen nicht um.
- [ ] Klebende Leiste verdeckt weder Kopfzeile noch Vergleichsleiste (`.af-comparebar`); Aufklapper liegen über den Karten.
- [ ] Glas nur an der klebenden Leiste; keine Pille mit Schatten mehr.
- [ ] axe ohne Verstöße auf `/de/kollektion`, `?kategorie=extensions` und einer gefilterten Ansicht, de und pt, beide Breiten, je mit geschlossenem und offenem Aufklapper bzw. Blatt.
- [ ] Bei reduzierter Bewegung und Pause-Schalter keine Übergänge.

## 7. Offene Punkte

- **Klebende Leiste:** Setzt ein Vorfahr `overflow` (zu prüfen an `.af-zone-band` und `.af-cat`), klebt sie nicht. Dann bleibt sie an ihrem Platz stehen; fremde Stile werden dafür nicht umgebaut.
- **`<details name>`** (nur ein Aufklapper offen) fehlt in älteren Browsern; dort können zwei zugleich offen sein. `FilterEnhance` schließt die anderen.
- **Lichtvorschau ohne JavaScript:** die drei Knöpfe sind dann ohne Wirkung. Ob sie in dem Fall ausgeblendet werden sollen, ist offen.
- **Stückzahlen:** entfernt, weil sie je Kategorie und nicht je Kombination zählen und die Auftraggeberin sie auf der Startseite nicht wollte. Möchte sie sie hier doch, dann nur als Zahl der Kombination.
- **Strang H** ändert `generateMetadata` in derselben Datei. Beide Stränge berühren verschiedene Funktionen; beim Zusammenführen `kollektion/page.tsx` gezielt prüfen.
- Die Karten (`ProductCard`) und die Bühnen-Ansichten für ein bis drei Stücke sind nicht Teil dieses Strangs.
