# Leitlinie: Produktdetails, Extensions-Techniken, Tafeln, Erstbilder, Bedarf (30.11.2026)

Gilt für die fünf Stränge A–E. Stand der Prüfung: Live-Seite und Branch `claude/blissful-shannon-5zfiik` (88b3ac0), Desktop 1440×900 und Handy 390×844, de und pt.

## Maßstab

Der Abschnitt **„Kommen Sie näher.“** der Startseite (`Near`, `RealCycler`, `home.css` ab „4 Kommen Sie näher“ und ab Zeile 420) bleibt unverändert und ist das Vorbild: ein großes Bild im Hochformat 3:4 links, daneben wenige ruhige Zeilen mit Serifen-Namen, Haarlinie und einem Satz, die gewählte Zeile als weiße Karte. Alles Neue muss neben diesem Abschnitt bestehen können.

Was davon in alle Stränge übernommen wird: **ein** großes Bild je Gedanke, Text als ruhige Zeilen statt Kästen, Serifen-Titel mit kursivem Goldwort, viel Luft, Bewegung nur als weiches Überblenden.

## Raster und Abstände

- Shop-Seiten: Inhaltsbreite `--af-wrap` (höchstens 1240 px, 24 px Rand). Startseite: 1320 px (bestehend).
- 12 Spalten, Abstand 24 px (ab 1081 px). 761–1080 px: 8 Spalten, 20 px. Bis 760 px: eine Spalte, Elemente volle Breite.
- Abstand zwischen Kapiteln: `clamp(88px, 10vw, 152px)`. Kapitelkopf zum Inhalt: `clamp(32px, 4vw, 56px)`. Sonst nur 8, 16, 24, 32, 48 px (`--af-space-*`).
- Keine Zickzack-Anordnung: Bild und Text stehen in jedem Kapitel an derselben Stelle.

## Bilder und Rahmen

- Fotos, Filme und Tafeln stehen in **3:4** (Format der Quellen, nichts wird beschnitten). Querformat-Quellen zeigen ihren Mittelausschnitt.
- Genau drei Flächen auf einer Seite:
  1. **Fotorahmen:** Radius 28 px (Handy 22 px), `--af-shadow-l`, kein Innenrand.
  2. **Tafel** (`.xe-plate` in `shop.css`, bleibt unverändert und wird von allen wiederverwendet): Elfenbein `#fffdf8`, Gold außen, Tusche innen, Radius 2 px. Für Zeichnungen und Merkblätter, also für Wissen.
  3. **Glas** (`.af-glass`, `.af-glass--gold`): nur für Kaufen und Anfragen (Kaufbereich, Hauptknopf).
- Lesetext steht ohne Kasten auf dem Elfenbein-Grund, getrennt durch Haarlinien (`--af-line`). Kein Kasten im Kasten.
- Bilder im Inhalt mindestens 300 px breit (Handy mindestens 72 vw). Keine Kreis- oder Pillen-Ausschnitte von Produktfotos.

## Schrift (Werte aus `home.css`, in jedem Strang mit eigenem Präfix nachgebaut)

| Rolle | Schrift | Größe / Zeile |
| --- | --- | --- |
| Überzeile | `--af-mono`, Versalien, Sperrung 0.2em, `--af-muted`, davor Goldpunkt 7 px | 0.74rem |
| Titel (h2) | `--af-display` 500, `em` kursiv in `--af-gold` | `clamp(2.4rem, 4.6vw, 4.2rem)` / 1.0, Sperrung −0.022em |
| Zwischentitel (h3) | `--af-display` 500 | `clamp(1.4rem, 1.9vw, 1.75rem)` / 1.1 |
| Zeilenname | `--af-display` 500 | 1.45rem (Handy 1.15rem) / 1.15 |
| Leitsatz | `--af-display` kursiv | `clamp(1.35rem, 2.1vw, 1.85rem)` / 1.25 |
| Lesetext groß | `--af-sans`, `--af-ink` | `clamp(1.06rem, 1.35vw, 1.24rem)` / 1.6, höchstens 52ch |
| Lesetext | `--af-sans`, `--af-muted` | 1rem / 1.6, höchstens 62ch, nie unter 0.93rem |
| Mikro-Beschriftung | `--af-mono`, Versalien, Sperrung 0.18em | 0.7rem, nie darunter |
| Ziffern I–VII | `--af-display` kursiv 500, `--af-gold` | je nach Rolle |

Produktname, Preis, Knöpfe und Tabellenzellen bleiben in `--af-sans`. Silbentrennung: `hyphens: manual` für Titel, Zeilennamen, Beschriftungen und Listen; `auto` nur in Fließtext-Absätzen. `text-wrap: balance` für Titel, `pretty` für Absätze.

## Gold, Tusche, Bewegung

- Gold als Text und Linie: `--af-gold`. Gold als Fläche (`--af-gold-fill`) nur im Hauptknopf und im 7-px-Punkt; höchstens ein goldener Knopf je Bildschirm.
- Bewegung nur `transform` und `opacity`: Zustandswechsel 360 ms, Erscheinen 600 ms (16 px von unten, einmal), `--af-ease`. Aus bei `prefers-reduced-motion: reduce` und bei `html[data-motion="paused"]`.
- Von selbst wechselnde Bilder gibt es nur in „Kommen Sie näher.“. Filme laufen stumm über `AmbientVideo`.

## Federregeln für Zeichnungen (C und E, gleiche Strichsprache)

Einheit: viewBox 360 × 360. Tusche `#2b2119`, Goldlinie `#94701f`, Ziffern `#8c5e06`, Papier im Medaillon `#fffdf8`, Hintergrund der Datei durchsichtig.

- Drei Strichstufen, jede Linie schwillt an (6–12 % der Länge) und läuft spitz aus (20–30 %): **Kontur** 2.4–2.8 auf der Schattenseite (rechts, unten), 1.6–1.9 auf der Lichtseite; **Formlinie** (Strähnen) 0.9–1.5; **Schraffur** 0.45–0.6, parallel, 45° nach rechts fallend, Abstand 2.4–3.0.
- Alles, was man verstehen muss (Befestigung, Ziffern, Hinweislinien), mindestens 1.1 stark.
- Licht von links oben: Lichtlücke auf der Kuppel. Tiefe nur durch Strichstärke und Schraffur.
- Keine Verläufe, keine Masken, keine Deckkraft unter 1, keine Flächenfüllung außer Papier.
- Gold nur für das Stück (Extension, Haarteil), Ziffern, Hinweislinien und den äußeren Ring des Medaillons. Eigenes Haar und Körper immer Tusche.
- Abschluss der Büste: auslaufende Kontur und drei bis vier kurze Schraffurstriche, kein Ausblenden.
- Fester Zufalls-Startwert: zweiter Lauf des Skripts ändert keine Datei.

## Tabu

Gedrehte, überlappende oder gefächerte Bilder; Balkendiagramme; Kasten im Kasten; mehr als die drei Flächen; Text unter 0.7rem; getrennte Wörter in Titeln; von selbst laufende Wechsel außerhalb von „Kommen Sie näher.“; `stroke-dashoffset`-, Filter- oder Unschärfe-Animationen; erfundene Angaben; KI-Bilder; Drittanbieter im Browser; Inline-Skripte. Unverändert bleiben: „Kommen Sie näher.“, der Glas-Kaufbereich der Produktseite samt Galerie, der Film-Bogen im Kopf der Extensions-Seite, Preis-Pflichtangaben, KI-Hinweis an jedem bearbeiteten Bild.

## Dateibesitz (keine Überschneidung)

| Strang | Darf ändern | Texte |
| --- | --- | --- |
| A Produktdetails | `src/components/pdp/**` (neu: `details.css`), in `src/app/[locale]/produkt/[slug]/page.tsx` nur Importe und alles ab `<PdpDetails` | `pdp.*`, `product.*` |
| B Extensions | `src/app/[locale]/extensions/**`, `src/components/extensions/**`, `src/data/methods.ts` (nur `methodShowcases`, nur ergänzend) | `ext.*` |
| C Tafeln | `scripts/illustrationen/technik.mjs`, neu `scripts/illustrationen/technik-vorschau.mjs`, `public/assets/illustrations/technik-*.svg` | keine |
| D Erstbilder | `src/data/catalog.json` (nur `image`, `secondImage`, `extraImages`, `atelierImages` der Produkte 423–435), vier neue Dateien in `public/assets/products/`, neu `scripts/produktbilder/ausschnitte.py` | keine |
| E Bedarf | `src/components/home/HairZoneCompass.tsx`, `src/components/home/scenes/TopperChapter.tsx`, `src/components/home/home.css` (neuer Abschnitt am Ende), Block „Kopf-Kompass“ in `globals.css` (nur `.af-compass*` löschen), `src/app/[locale]/page.tsx` (nur `NEAR`, `detail`, `shots`, `needs` und Aufruf `TopperChapter`), neu `scripts/illustrationen/bedarf.mjs`, `public/assets/illustrations/bedarf-*.svg` | `home.need.*` |

| F Goldfeld (nach B) | fünf neue Dateien in `src/components/fx/` (`GoldSeamMount.tsx`, `GoldSeam.tsx`, `seamEngine.ts`, `seamShapes.ts`, `gold-seam.css`), in `src/app/[locale]/extensions/page.tsx` nur Einhängen und `data-gf…`-Attribute | keine |
| G Kollektion | Rumpf von `CollectionPage` in `src/app/[locale]/kollektion/page.tsx` (nicht `generateMetadata`, nicht `JsonLd`), `src/components/catalog/**` (neu: `FilterBar.tsx`, `FilterEnhance.tsx`, `collection.css`), `src/components/product/SortSelect.tsx` | `collection.*` (nur neue Schlüssel) |
| J Ratgeber und Fragen (Vorgabe `J-ratgeber.md`) | `src/app/[locale]/ratgeber/**` (Rumpf; `generateMetadata` und `JsonLd` unverändert), `src/app/[locale]/fragen/page.tsx` (Rumpf), `src/components/ratgeber/**` | `guide.*`, `faqPage.*` (Wortlaut bestehender Antworten unverändert; `guide.source` darf Marken `<label>`/`<place>` bekommen) |

Niemand ändert `shop.css`, übrige Teile von `globals.css`, `Header.tsx`, `src/data/catalog.ts`, bestehende Dateien in `src/components/fx/`. Texte: neue Schlüssel in de, en, es, pt (pt-BR, „você“) am Ende des eigenen Namensraums anhängen, Datei nicht umsortieren.

## Verträge zwischen den Strängen

1. **Tafeln (C):** Dateinamen `technik-<id>.svg` (viewBox 360×360) und `technik-<id>-detail.svg` (viewBox 140×140) bleiben. A, B und das Menü binden sie über `MethodDiagram` ein.
2. **`MethodDiagram`, `MethodLegend` (B):** Namen und Parameter bleiben, Ergänzungen nur optional. Die Sprungmarken `#technik-<id>` auf `/extensions` bleiben.
3. **Bildfelder (D):** `image` = Vollaufnahme, `secondImage` = beste Technik-Nahaufnahme, `extraImages` = weitere Technik, dann Farbe, dann Spitzen. A und B lesen die Nahaufnahme aus `secondImage`.
4. **„Kommen Sie näher.“ (E und D):** E schreibt die vier heutigen Bildpfade fest in `NEAR` (`423-3.webp`, `425-v2-5.webp`, `427-3.webp`, `428-v2-7.webp`). D löscht oder überschreibt diese vier Dateien nicht.
5. **Reihenfolge beim Zusammenführen:** C, E, D, B, A. Nach jedem Schritt `npm run verify`. Strang F beginnt erst, wenn B zusammengeführt ist (beide ändern `extensions/page.tsx`).
6. **Goldfeld (F):** eigene WebGL-Leinwand hinter dem Inhalt der Extensions-Seite. Es ist die einzige Ausnahme von „Bewegung nur über CSS `transform` und `opacity`“ und hält dieselben Rücksichten ein (reduzierte Bewegung, Pause-Schalter). B lässt das rechte Drittel des Kapitelkopfs (Spalten 9–12, außer dem Link unten) frei.
7. **Kollektion (G) und SEO (H):** H gehören `src/lib/seo.ts`, `src/lib/jsonld.ts`, `sitemap.ts`, `robots.ts` und alle `generateMetadata`. G lässt die Adress-Parameter der Kollektion (`kategorie`, `methode`, `farbe`, `laenge`, `sortierung`) und ihre Werte unverändert.
