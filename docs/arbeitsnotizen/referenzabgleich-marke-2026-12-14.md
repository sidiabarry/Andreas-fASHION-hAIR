# Audit 4: Markenseiten aus Sicht einer Award-Jury

Stand: 14.12.2026. Geprüft wurde auf `http://localhost:3700`, dem Production-Build, der live entspricht. Es wurde nur geprüft: nichts geändert, nichts committet.

**Methode.** Chromium über Playwright mit `deviceScaleFactor: 1`. Größen:
- iPhone 13 (390 × 664)
- 768 × 1024
- 1440 × 900
- nur für die Startseite zusätzlich 1920 × 1080

Bewegung wurde je einmal normal und einmal mit `reducedMotion: 'reduce'` angesehen. Die Seiten wurden ganz und abschnittsweise aufgenommen. Eine Datei `shots-marke/<seite>-<m|t|d|x>-sNN.png` zeigt den Bildschirm bei scrollY = NN × (Bildschirmhöhe − 90 px), also 574 px bei 390, 934 bei 768, 810 bei 1440 und 990 bei 1920. Die Messdaten (Schriftgrößen, Zeichen je Zeile, Kanten, Schatten, Überdeckungen) liegen in `shots-marke/_messung/`. Technik (axe, Überlauf, Konsole, SEO) war schon geprüft und ist hier nicht Thema. Das DEMO-Schild am linken Rand gibt es nur lokal.

**Nicht angetastet** wurden die Entscheidungen der Inhaber:
- Reihenfolge Extensions → Perücken & Topper → Maßanfertigung
- kein Band unter dem Desktop-Hero; die Höhe des Desktop-Heros
- Handy-Hero mit ganzem Bild, „Wie neu geboren.“ und WhatsApp im Bild
- eine Pille für alles Drückbare; flaches Elfenbein mit Haarlinien; Bilder und Karten ohne Rundung; kein Glas
- der KI-Hinweis am Hero

Wo ein Fix nahe an einer dieser Entscheidungen liegt, steht das beim Fix.

**Die fünf wichtigsten Befunde:**
1. Das Mega-Menü schließt sich beim Klick, nachdem der Hover es geöffnet hat (Nr. 1).
2. Der Pausenknopf des Docks liegt am Handy auf Preisen, auf der Einwilligung und auf Fließtext (Nr. 2).
3. Im ersten Bildschirm der Startseite steht kein Preis (Nr. 3).
4. `62ch` ergibt in Geist rund 90 Zeichen je Zeile. Zusammen mit Silbentrennung ohne Grenzen wirkt der Text unruhig (Nr. 10, 11).
5. Vier linke Kanten und hochskalierte Hauptbilder sind der größte sichtbare Abstand zu den Referenzen (Nr. 5, 6).

---

## 1. Referenzbasis

| Referenz (2025/2026) | Warum Award-Niveau | Übertragbares Prinzip |
|---|---|---|
| **Gielly Green**: Salon und Haarpflege-Shop (Lovelace Studio) | Awwwards Honorable Mention am 28.01.2026 und E-Commerce Honors 01/2026. Der Shop bucht und verkauft zugleich, in einem ruhigen Zwei-Farben-System (#5D0F17 / #F2F0ED) mit redaktionellem Rhythmus. | **D**: Beratung oder Termin als feste Aktion in der Kopfzeile neben dem Warenkorb. **G**: kurze, konkrete Überschriften ohne Formel. |
| **Maison Des Elites**: Hautpflege (League Design Agency) | Awwwards Honorable Mention am 18.09.2026 und E-Commerce Honors 09/2026. Die Jury nennt Produkt-Hero, Inhaltsstoff-Abschnitte, 404 und Mobilversion. Der Shop steht derzeit hinter einem Passwort („Opening soon“); bewertet wurde der Award-Eintrag. | **C**: ein Produkt pro Bühne auf einheitlichem Grund. **E**: jede Seite aus denselben Bauteilen, auch 404 und Handy. |
| **Max Mara „Untamed Heroine“** (Adoratorio) | Awwwards Site of the Day am 12.01.2026. Die Erzählseite führt in die Kollektion. Laut Eintrag kamen im ersten Monat über 270.000 Nutzer; rund ein Fünftel davon sah sich die Kollektion FW25 an. | **D**: jede Geschichte endet bei einem konkreten Stück. **H**: pro Kapitel eine eigene Form. |
| **Cartier Watches & Wonders 2026** (Immersive Garden) | Awwwards Site of the Day am 25.05.2026. Die Ausgabe 2025 war Site of the Month (siehe REFERENZEN.md). | **C**: ein Stück pro Bildschirm, scharf und im Licht. **F**: Bewegung langsam und dort steuerbar, wo sie passiert. |
| **Maison Alaïa** (AKQA) und **Moncler** (R/GA), aus DESIGN-ROYAL.md | Awwwards-Eintrag bzw. Fast Company Innovation by Design 2026 | **A**: ein Raster mit redaktionellen Pausen. **B**: Text klein und exakt. |
| **Byredo**, **Aesop** und **Baymard**, aus REFERENZEN.md | Referenzen des Projekts: Luxus-Shop-Muster und Conversion-Forschung | **H**: wenig Text pro Bildschirm, Warenkorb immer sichtbar. **D**: Kosten vor dem Kauf sichtbar. |

**Prinzipien für den Abgleich:**
- **A Raster**: eine linke Kante je Breite; Kopf, Inhalt und Fuß stehen auf derselben Linie.
- **B Typografie**: klare Hierarchie, 45 bis 65 Zeichen je Zeile, keine zerhackten Kurzwörter.
- **C Bild**: ein Stück pro Bühne, scharf auf Retina, einheitlicher Grund, jedes Motiv nur einmal.
- **D Kaufweg und Beratung**: Preis und Beratung im ersten Bildschirm, Beratung als feste Aktion, die Geschichte führt zum Stück.
- **E Bauteile**: ein Bauteil je Aufgabe, überall dieselben Zustände (Fokus, Hover), nichts liegt auf etwas anderem.
- **F Bewegung**: selten, langsam und dort pausierbar, wo sie läuft; mit reduce steht alles still.
- **G Ton**: eigene Stimme, konkret, ohne Formel und ohne Floskel.
- **H Dosierung**: keine Form zweimal hintereinander, wenig Text pro Bildschirm, keine Dubletten.

**Quellen** (4 der 6 erlaubten Websuchen genutzt):
- awwwards.com/sites/gielly-green
- awwwards.com/sites/maison-des-elites
- awwwards.com/sites/max-mara-untamed-heroine
- awwwards.com/inspiration_search/winner_category_ecommerce/
- awwwards.com/inspiration_search/luxury/
- giellygreen.co.uk

Übernommen werden nur Prinzipien, keine Texte, Bilder, kein Code und keine Marken.

---

## 2. Abgleich je Seite

**Wertung:** erfüllt · teilw. (teilweise) · fehlt · „–“ heißt nicht zutreffend. Größen: 390 / 768 / 1440 / 1920. Hinter jeder Wertung steht ein Beleg.

| Seite | A Raster | B Typo/Zeilen | C Bild | D Kaufweg/Beratung | E Bauteile | F Bewegung | G Ton | H Dosierung |
|---|---|---|---|---|---|---|---|---|
| Startseite | teilw.: H1 bei x 83, H2 bei x 64, Kopf bei x 58 (1440) | teilw.: Vorspann in Cormorant 22 px über 8 Zeilen (390); Schritte in 14 px | teilw.: Hero 1,7× hochskaliert (Retina), Schlussbild 3,45× (390), Bildgründe gemischt | teilw.: erster Preis nach 5,2 (390) bzw. 3,1 (1440) Bildschirmen | teilw.: Pausenknopf deckt Preise; Fokusring mal Gold, mal Tinte | erfüllt: eine Ankunft, Reveal einmal, mit reduce still | teilw.: „Ihr Stück. Nach Maß.“, „Ihre Fragen. Ehrlich beantwortet.“ | teilw.: viermal in Folge derselbe Kopf mit Lead rechts; drei Listen-Abschnitte |
| Über Andrea | teilw.: Kapitel 6 mischt H2 mittig, Text links, Zitat mittig; Rahmen ragt 13 px über die Kante | teilw.: Lead 80 Zeichen (1440) bzw. 91 (768); Trennung „Al-opezie“ | teilw.: dasselbe Porträt auf 3 Seiten; Goldsträhnen-Motiv wie auf der Startseite | teilw.: zwei Schlussaufrufe in Folge; Pille zweizeilig (390) | teilw.: Pausenknopf über Bildunterschrift und Absätzen | erfüllt: Haar-Simulation formt den Phönix; mit reduce ein Standbild | teilw.: H1 „Es ist nicht nur Haar. Es ist viel mehr.“ | erfüllt: 7 Kapitel in 7 Formen, mit Inhaltsverzeichnis |
| Extensions | teilw.: Kante bei x 100 statt x 64 wie auf der Startseite | teilw.: Hero-Lead 75 Zeichen, Frage-Zeile 81 (1440) bzw. 95 (768); „4 / Teile“ (390) | erfüllt: je Technik Film, Tafel und Nahaufnahme | erfüllt: „ab 54,00 €“ und WhatsApp im ersten Bildschirm | erfüllt: Steckbrief, Initiale und Tafeln einheitlich | erfüllt: Pause je Film im Bild | teilw.: „Ihr Haar. Nur länger und voller.“, „Sieben Techniken. Eine passt zu Ihnen.“ | fehlt: 22.651 px (1440) bzw. rund 38 Bildschirme (390), keine Kapitelführung |
| Ratgeber | teilw.: Kante bei x 100 | teilw.: Lead 75 Zeichen, Einträge 81 bis 83, Metazeile 98 | erfüllt: Kupferstich-Medaillons statt Stockbildern | erfüllt: „Sofort bestellbar ab …“ bei den Einträgen mit Shop-Stücken | teilw.: Sprungzeile rechts hart abgeschnitten (390) | erfüllt | erfüllt: die Antwort steht zuerst | teilw.: 15 Bildschirme (390), Sprungzeile vorhanden |
| Clip-in | teilw.: Kante bei x 100 | teilw.: H1 bricht in „Clip- / in-Extensions“ (390) | erfüllt: Miniaturen im Format 3:4 auf gleichem Grund | erfüllt: Band „Sofort bestellbar“ mit Grundpreis | erfüllt: Zeile mit Pfeil, Hover in Gold | erfüllt | erfüllt: Autorin und Stand genannt | erfüllt |
| Fragen | teilw.: Kante bei x 100 | fehlt: Antworten 87 bis 91 Zeichen; Frage (Cormorant 20,8 px) leiser als Antwort (Geist 17 px) | – | erfüllt: Beratungsblock mit 3 Schritten am Ende | teilw.: Sprungzeile ohne aktiven Zustand | erfüllt | erfüllt: konkrete Antworten, Preise aus dem Katalog | erfüllt: nur die erste Antwort aufgeklappt (390) |
| Kontakt | teilw.: Kante bei x 100 | teilw.: Lead 74 Zeichen; Trennung „kom-men“ | teilw.: dasselbe Porträt wie auf Startseite und Über | teilw.: WhatsApp erst bei y 780, unter dem ersten Bildschirm (390) | erfüllt | erfüllt | teilw.: H1 „Wir freuen uns, von Ihnen zu hören.“ | erfüllt |
| Kopf und Menüs | teilw.: Logo zur Navigation 20 px; bei 1920 eine Lücke von 120 px vor „Beratung“ | teilw.: im Mega-Panel mittige Texte über 3 bis 5 Zeilen | erfüllt: Kupferstich-Medaillons | teilw.: „Pony“ und „Für Männer“ fehlen; Beratung nur als Textlink | fehlt: Klick schließt das per Hover geöffnete Panel | erfüllt: 150 ms Verzögerung, ruhig | erfüllt | teilw.: Wortmarke zweimal im ersten Bildschirm (1440) |
| Fußzeile | teilw.: Raster bei x 100 unter Seiten mit x 64 | teilw.: Trennungen „so-bald“, „wer-den“ | – | teilw.: Service-Spalte mit nur 2 Links | fehlt: Social-Icons 12 bis 13 px neben der Mitte | erfüllt | erfüllt: „Jedes Haarteil gibt es einmal.“ | teilw.: „Vertrag widerrufen“ zweimal, „Extensions“ zweimal |
| 404 | erfüllt: mittige Komposition, Bildreihe als zentrierter Block | teilw.: Lead 81 Zeichen (1440) | teilw.: Kategoriebilder auf Schwarz, Weiß und Braun | erfüllt: Wege zu Kollektion, Anfrage und den 5 Bedarfen | erfüllt | erfüllt | erfüllt: „Vielleicht wurde das Stück verkauft.“ | erfüllt |
| en / es / pt (Startseite, Über) | erfüllt: kein Überlauf bei 320 | teilw.: es trennt „pe-luca“, „res-puesta“ | – | teilw.: Beratungspille in es/pt zweizeilig (320) | teilw.: Pausenknopf über 4 Absätzen in es | erfüllt | teilw.: en „As if reborn.“ klingt steif; H1-Floskel in allen 4 Sprachen | erfüllt |

---

## 3. Mängelliste (25, nach Priorität)

**Priorität:**
- P1 kostet Vertrauen, Verkauf oder Bedienbarkeit.
- P2 ist eine sichtbare Qualitätslücke zu den Referenzen.
- P3 ist Feinschliff.

**Aufwand:** S bis 2 Stunden, M bis 1 Tag, L mehrere Tage.

¹ Diese Bereiche sind in der Tabelle in CLAUDE.md keinem Agenten zugeordnet: der Rahmen (`src/components/site/**`) sowie die Seiten Extensions, Ratgeber, Fragen, Kontakt und 404. Die Zuordnung hier ist ein Vorschlag (siehe offene Frage 6).

### P1

**1. Mega-Menü: Ein Klick schließt das Panel, das der Hover gerade geöffnet hat**
- **Seite und Größe:** Kopfzeile auf allen Seiten, 1440 und 1920 mit Maus.
- **Mangel:**
  - Zeigt man auf „Extensions“, öffnet sich `div.af-mega__panel` nach etwa 150 ms (`aria-expanded="true"`).
  - Klickt man danach auf den Pfeil `button.af-mega__btn`, was naheliegt, schaltet der Knopf um: Das Panel geht zu (`false`).
  - Erst ein zweiter Klick öffnet es wieder.
- **Beleg:** `menu-d-hover.png`, `menu-d-open.png`. Ursache in `src/components/site/Header.tsx:167`: `onClick={() => setMega((v) => !v)}`.
- **Fix:**
  - Die Öffnungsart merken: `const via = useRef<"hover" | "click" | null>(null)`.
  - `megaOpen` setzt `via.current = "hover"`.
  - Beim Klick: `if (mega && via.current === "hover") { via.current = "click"; return; }`. Das Panel bleibt dann offen und ist angepinnt. Sonst wie bisher umschalten.
  - Für Tastatur und Touch bleibt der Knopf ein reiner Umschalter.
- **Bereich:** home-design¹ · **Aufwand:** S

**2. Der Pausenknopf des Docks liegt auf Preisen, Einwilligung und Fließtext**
- **Seite und Größe:** Startseite und Über Andrea bei 390, auch in es/pt; Desktop 1440.
- **Mangel:**
  - `button.dock__motion` ist 48 × 48 px groß und fest bei x 326–374 und y 600–648. Er erscheint nach `.af-cover` und bleibt bis zum Seitenende.
  - Er verdeckt:
    - Preise der Karten unter „Ausgewählte Stücke“ samt Grundpreis
    - das Label „Genius Weft“
    - die Einwilligung zum Newsletter
    - in Über die Bildunterschrift „Dunkelblond mit hellen Reflexen“, Absätze aus Kapitel 2 und 7 sowie die Liste „Worauf Sie sich verlassen können“
    - in es vier Absätze
  - Auf dem Desktop ist das Dock 204 × 48 px groß (x 1220–1424) und reicht 156 px in die Inhaltsspalte, die bei x 1376 endet.
  - Das verstößt gegen die Anti-KI-Liste („Elemente, die sich überlagern“).
  - Die beste Daumenzone gehört damit der Pause statt der Beratung, denn der WhatsApp-Chip bleibt beim Lesen nach unten ausgeblendet.
- **Beleg:** `home-m-s05.png` (Preis), `home-m-s07.png`, `home-m-s17.png` (Einwilligung), `about-m-s03.png`, `about-m-s10.png`, `es-about-m-s08.png`, `dock-m-down.png`. Die vollständige Liste steht in `_messung/dock-ueberdeckung.txt`.
- **Fix:**
  - Die Pause gehört dorthin, wo sich etwas bewegt. Die Extensions-Filme machen das schon so.
    - In die Ecke von `div.bs__frame` (AmbientVideo) ein runder 44-px-Knopf.
    - In die Bedienleiste von `RealCycler` (`useCycle`, 6,2 s) ein Pausen-Schalter.
    - An `HairStage` (Über, Kapitel 6) ebenfalls ein Pausen-Schalter.
  - Danach `.dock__motion` entfernen; das Dock trägt dann nur noch die Beratung.
  - Zwischenlösung:
    - `.dock__motion` nur zeigen, solange ein bewegtes Modul zu mindestens 35 % sichtbar ist. `useCycle` misst die Sichtbarkeit bereits.
    - Seiten unten `padding-bottom: 72px` geben.
- **Bereich:** home-design · **Aufwand:** M

**3. Im ersten Bildschirm der Startseite steht kein Preis**
- **Seite und Größe:** Startseite, alle Größen.
- **Mangel:**
  - Der erste Preis („390,00 €“, `.pk__price span`) steht:
    - bei 390 auf y 3479, also nach 5,2 Bildschirmen
    - bei 1440 auf y 2752, nach 3,1 Bildschirmen
    - bei 1920 auf y 2950, nach 2,7 Bildschirmen
  - besucher.md verlangt, dass der erste Bildschirm die Frage „Preis?“ beantwortet. Die Extensions-Seite tut das („ab 54,00 €“), die Startseite nicht.
- **Beleg:** `home-m-s00.png` und `home-m-s01.png` (ohne Preis), `home-m-s05.png` (erster Preis); `home-d-s00.png` im Vergleich zu `home-d-s03.png`.
- **Fix:**
  - Eine sachliche Zeile aus dem Katalog, serverseitig mit dem vorhandenen `extensionsFromPrice()` aus `src/lib/seo.ts`. Beispiel: „Extensions ab 54,00 € · Topper und Perücken als Einzelstücke“, dazu der Link „zzgl. Versandkosten“.
  - Desktop: als Mono-Zeile unter der Primär-Pille in `div.af-cover__copy`, ausdrücklich kein Band.
  - Handy: als erste Zeile von `p.af-cover__lead`.
  - Den Preis in die Beschriftung der Pille zu setzen, nur nach Freigabe (offene Frage 3).
- **Bereich:** home-design; den Hinweistext prüft legal-compliance · **Aufwand:** S

**4. Die Kontaktadresse ist eine Freemail mit Ziffer**
- **Seite und Größe:** Kontakt und überall, wo `company.ts` die E-Mail ausgibt; alle Größen.
- **Mangel:** „andreasfashionhair5@gmail.com“ steht neben Einzelstücken für mehrere hundert Euro. Für eine Manufaktur wirkt eine Gmail-Adresse mit Ziffer wie ein Nebenerwerb, und das genau im Moment des Vertrauens vor dem Bezahlen.
- **Beleg:** `kontakt-m-s01.png` (`a[href^="mailto:"]`); Quelle `src/config/company.ts`.
- **Fix:** Die Inhaber richten ein Postfach auf der eigenen Domain ein. Danach ändert sich nur `company.ts`.
- **Bereich:** legal-compliance, nach Entscheidung der Inhaber · **Aufwand:** S

### P2

**5. Vier linke Kanten statt einer**
- **Seite und Größe:** alle Markenseiten bei 1440 und 1920.
- **Mangel:**
  - Bei 1440 beginnen die Inhalte an vier verschiedenen Stellen:
    - Kopf `.af-nav__in` bei x 58
    - Abschnitte von Startseite und Über bei x 64
    - Hero-Titel und „Wonach suchen Sie?“ bei x 83
    - Extensions, Ratgeber, Fragen, Kontakt und das Fußraster `.af-foot__grid` bei x 100
  - Bei 1920: Hero 110, Kopf 180, Startseite 304, Inhaltsseiten und Fuß 340.
  - Es gibt drei Containerbreiten: Kopf 1560, Startseite 1312, Inhalt 1240.
  - Beim Seitenwechsel springt der Text um 36 px, und unter jeder Startseite auch im Fuß.
- **Beleg:** `home-d-s00.png` (58 und 83), `home-d-s02.png` (64), `ext-d-s00.png` (100), `home-d-s09.png` (Fuß bei 100 unter Inhalt bei 64), `home-x-s00.png`.
- **Fix:**
  - Zwei Kanten statt vier, als Token:
    - `--af-container: 1312px` für Startseite, Über, Inhaltsseiten und Fuß. Inhaltsseiten setzen ihre Lesespalte intern über `grid-column`.
    - `--af-container-wide: 1560px` nur für Kopf und Hero.
  - Den Hero-Text mit `padding-inline-start` auf die Inhaltskante setzen (bei 1440 auf x 64).
- **Bereich:** home-design (Tokens in globals.css, Rahmen¹) · **Aufwand:** M

**6. Bildschärfe: Drei Hauptbilder werden hochskaliert**
- **Seite und Größe:** Startseite und Über, auf Retina 1440@2x und auf dem iPhone (DPR 3).
- **Mangel:**
  - Hero `hero-wand.jpg`: Die Quelle ist 3676 px breit und selbst schon ×2 hochgerechnet. Ausgeliefert werden höchstens 1920 px, weil `deviceSizes` bei 1920 endet. Auf 1440@2x ist das Bild damit 1,7× hochskaliert.
  - Schlussbild `phoenix.jpg` (1280 × 724) füllt am Handy per cover eine Fläche von 390 × 833. Auf DPR 3 ist das 3,45×, auf dem Desktop 1,52×.
  - Filmposter `craft-poster.jpg` (1600 × 900):
    - auf Retina 1,59× hochskaliert
    - mit eingebrannten hellen Rändern: 17 px links, 7 px rechts, Grauwert etwa 234
    - mit reduce bleibt das Poster dauerhaft stehen, die Ränder also auch
  - `mirror.jpg` (Über) ist auf DPR 3 1,34× hochskaliert.
- **Beleg:** `home-d-s00.png` (`section.af-cover img`), `home-m-s14.png` und `home-m-s15.png` (`section.close .close__media img`), `home-d-s06.png` (`div.bs__frame img`).
- **Fix:**
  - In `next.config.ts` `images.deviceSizes` um 2560 und 3840 ergänzen.
  - Das Poster neu aus dem Film exportieren: 2560 × 1440, ohne Ränder.
  - Für `phoenix.jpg` am Handy ein eigenes Hochformat (mindestens 1200 × 2560) über `<picture>` oder `getImageProps`, oder das Bild ersetzen (siehe Nr. 8).
- **Bereich:** platform (`deviceSizes`), home-design (Bilder) · **Aufwand:** M

**7. Produktfotos auf drei verschiedenen Gründen nebeneinander**
- **Seite und Größe:** Startseite („Ausgewählte Stücke“ und Hero-Leiste „Wonach suchen Sie?“), 404 und Über (Kapitel 7); alle Größen.
- **Mangel:**
  - In „Ausgewählte Stücke“ stehen Clip-in und V-Toupet auf hellem Grau oder Weiß, die Front-Lace-Perücke daneben auf Schwarz.
  - In der Bedarfsleiste stehen Extensions auf Schwarz mit Logo, Topper auf Weiß, die übrigen auf Dunkel, Braun und Hell.
  - Die Reihen zerfallen dadurch in Einzelbilder. Das ist das Gegenteil von „ein Stück pro Bühne auf einheitlichem Grund“.
- **Beleg:** `home-d-s02.png` (`ul.pk__row li`), `404-d-s00.png`, `_messung/fokus-montage.png` (Miniaturen), `about-d-s07.png` (`ul.aa-tones`).
- **Fix:**
  - Kurzfristig für Startseite, Bedarfsleiste und 404 je Reihe Fotos mit demselben Grund wählen. In `src/app/[locale]/page.tsx` gibt es in `PICKS` dafür schon das Feld `image`.
  - Langfristig ein Fotostandard für neue Stücke: gleicher Sandgrund, gleiches Licht, gleiche Scheitelhöhe.
- **Bereich:** home-design für die Auswahl (S), shop-conversion für den Fotostandard (L)

**8. KI-Goldsträhnen doppelt, das Porträt dreifach**
- **Seite und Größe:** Startseite, Über und Kontakt, alle Größen.
- **Mangel:**
  - Das Motiv „leuchtende Goldsträhnen“ steht zweimal, beide Male mit der Zeile „Wie neu geboren.“:
    - als KI-Bild `phoenix.jpg` im Schluss der Startseite (`section.close`)
    - als Haar-Simulation `HairStage` in Über, Kapitel 6
  - Das KI-Bild leuchtet. Die Anti-KI-Liste verbietet Glow und „Glitzer als Schmuck“.
  - Dasselbe Porträt `andreia.jpg` erscheint dreimal: auf der Startseite in der Brücke, in Über bei der Eröffnung und auf der Kontaktseite.
- **Beleg:** `home-d-s08.png`, `about-d-s05.png`, `home-d-s01.png`, `about-d-s00.png`, `kontakt-m-s00.png`.
- **Fix:**
  - Das Motiv nur einmal zeigen, in seiner besten Form: Die Simulation in Über bleibt.
  - Im Schluss der Startseite statt `phoenix.jpg` die Phönix-Marke als Kupferstich-Tafel auf Elfenbein oder ein echtes Atelierfoto.
  - Das Porträt je Seite anders zeigen: auf Kontakt nur Name und Rolle ohne Bild, oder ein zweites echtes Foto (offene Fragen 2 und 4).
- **Bereich:** home-design · **Aufwand:** M

**9. Formelhafte Überschriften und Floskeln**
- **Seite und Größe:** Startseite, Über, Extensions, Kontakt und en; alle Größen.
- **Mangel:**
  - Acht Überschriften folgen derselben Zwei-Takt-Formel „X. Y.“:
    - Startseite: „Ihr Stück. Nach Maß.“ und „Ihre Fragen. Ehrlich beantwortet.“
    - Über: H1 „Es ist nicht nur Haar. Es ist viel mehr.“, dazu „Ein neues Land. Eine neue Sprache.“ und „Echt. Und alltagstauglich.“
    - Extensions: H1 „Ihr Haar. Nur länger und voller.“, dazu „Sieben Techniken. Eine passt zu Ihnen.“ und „Ihr Farbton. Auch wenn er nicht im Shop ist.“
  - „Wie neu geboren.“ steht dreimal: im Hero, im Schluss der Startseite und in Über, Kapitel 6.
  - Floskeln:
    - die H1 von Über, in allen vier Sprachen
    - die H1 der Kontaktseite: „Wir freuen uns, von Ihnen zu hören.“
  - Das englische „As if reborn.“ klingt übersetzt.
- **Beleg:** `about-d-s00.png` (`h1`), `kontakt-d-s00.png` (`h1`), `ext-d-s00.png`, `ext-d-s01.png`, `home-d-s07.png` (beide Überschriften der Startseite), `en-home-m-s00.png`.
- **Fix:**
  - Die Formel höchstens zweimal pro Seite verwenden. Der Rest wird ein konkreter Satz aus belegten Fakten (ANDREA-GESCHICHTE.md). Beispiele, die vor der Übernahme gegen ANDREA-GESCHICHTE.md geprüft werden müssen:
    - Über, H1: „Von Rio de Janeiro ins Atelier nach Iserlohn.“
    - Kontakt, H1: „Schreiben Sie Andrea.“
    - Extensions, H2: „Sieben Techniken im Überblick“
  - „Wie neu geboren.“ bleibt im Hero (Entscheidung der Inhaber); im Schluss der Startseite wird die Zeile ersetzt.
  - Die englischen Überschriften von einem Muttersprachler durchsehen lassen.
- **Bereich:** i18n (alle vier Sprachen) zusammen mit home-design · **Aufwand:** M

**10. `62ch` ergibt in Geist rund 90 Zeichen je Zeile**
- **Seite und Größe:** Fragen, Über, Ratgeber, 404, Kontakt, Extensions und Startseite, bei 768 und 1440.
- **Mangel:**
  - Die Lesebreite ist 16-mal als `max-width: 62ch` gesetzt, dazu 11-mal `52ch`.
  - `ch` ist die Breite der Ziffer „0“. In Geist sind das etwa 0,66 em, ein mittlerer Buchstabe hat nur etwa 0,46 em. Gemessen in `.rg-faq`: 62ch entsprechen 699 px bei 17 px Schriftgröße.
  - Gemessene Zeichen je Zeile:

    | Seite | Element | Zeichen je Zeile |
    |---|---|---|
    | Fragen | `div.af-faq details p.rg-text` | 87–91 |
    | Ratgeber | `p.rg-text` | 81–83 |
    | Ratgeber | `p.rg-small.rg-entry__meta` | 98 |
    | Über | `p.h-lead` | 80 (1440), 90–91 (768) |
    | Über | Kapitel 6 | 82 |
    | 404 | `.af-lost__body p.af-lead` | 81 |
    | Kontakt | `.kt-head p.af-lead` | 74 |
    | Extensions | Hero `p.af-lead` | 75 |
    | Extensions | `p.xe-hero__ask` | 81 (1440), 95 (768) |
    | Startseite | `div.pk__fine p` (14 px) | 98–107 |

  - Das System verlangt höchstens 62 Zeichen.
- **Beleg:** `faq-d-s00.png`, `about-d-s00.png`, `about-t-s01.png`, `404-d-s00.png`, `kontakt-d-s00.png`, `ext-t-s00.png`. Die Messwerte stehen in `_messung/messung-de.json` unter `paras[].cpl`.
- **Fix:**
  - Ein Token `--af-measure: 42ch` einführen. Das sind in Geist bei 17 bis 18 px etwa 62 Zeichen; alternativ `28em`.
  - Alle `62ch` auf das Token umstellen.
  - Die festen Breiten in px (zum Beispiel 640 px in Über) ebenfalls auf das Token umstellen.
  - Für Display-Absätze in Cormorant einen eigenen Wert setzen.
- **Bereich:** home-design (Token), Extensions-Seite: shop-conversion¹, Ratgeber und Fragen: home-design¹ · **Aufwand:** S

**11. Die Silbentrennung zerhackt kurze Wörter**
- **Seite und Größe:** alle Seiten und Größen, am stärksten bei 390 und in den Desktop-Leads.
- **Mangel:**
  - `hyphens: auto` gilt global (`globals.css:107`); `hyphenate-limit-chars` ist nirgends gesetzt.
  - Dadurch werden kurze Wörter getrennt, unter anderem:
    - „so-bald“ und „wer-den“ im Fuß
    - „kom-men“ auf der Kontaktseite
    - „ent-scheiden“ auf der Startseite
    - „Einzelstü-cke“ im Desktop-Lead von „Ausgewählte Stücke“
    - außerdem „Je-des“, „Me-thode“, „berech-net“ und „Ih-ren“
  - Falsch getrennt sind „Al-opezie“ (Über, 390) und im Spanischen „pe-luca“ und „res-puesta“.
  - Im Desktop-Vorspann beginnt eine Zeile mit „– jedes ein Unikat“.
- **Beleg:** `home-d-s02.png` (`header.pk__head p.h-lead`), `faq-m-s06.png` (Fuß), `kontakt-m-s00.png`, `home-d-s08.png`, `about-m-s09.png` (`p.h-lead`), `home-d-s00.png` (`p.af-cover__lead`).
- **Fix:**
  - `body { hyphenate-limit-chars: 10 4 4; }` setzen, dann werden kurze Wörter nie getrennt.
  - Für Leads und Überschriften `hyphens: manual`.
  - „Alo&shy;pe&shy;zie“ mit weichen Trennzeichen in den Nachrichten.
  - Vor dem Gedankenstrich ein geschütztes Leerzeichen setzen (`Stück – jedes`).
- **Bereich:** home-design (globals.css), i18n (Texte) · **Aufwand:** S

**12. Schmale Spalten mit 14-px-Text am Handy und Tablet**
- **Seite und Größe:** Startseite bei 390 und 768.
- **Mangel:**
  - Maßanfertigung, `ol.bs__steps`, am Handy zweispaltig:
    - 163 px breit, 14 px Schrift
    - 25 Zeichen je Zeile, 3 bis 4 Zeilen pro Punkt
    - in 4 von 6 Punkten wird getrennt
  - Farbabgleich, `ol.cm__steps`, bei 768 dreispaltig:
    - 188 px breit
    - 23 Zeichen je Zeile, bis zu 6 Zeilen
  - besucher.md verlangt am Handy Fließtext von mindestens 16 px.
- **Beleg:** `home-m-s12.png`, `home-t-s05.png`.
- **Fix:**
  - Unter 560 px eine Spalte mit 16 px Schrift: `@media (max-width: 559px) { .bs__steps { grid-template-columns: 1fr } .bs__steps p { font-size: 1rem } }`.
  - `.cm__steps` unter 900 px einspaltig, mit der Nummer links.
- **Bereich:** home-design · **Aufwand:** S

**13. Zahl und Einheit werden getrennt**
- **Seite und Größe:** Startseite bei 768, Extensions bei 390.
- **Mangel:**
  - „Clip-in-Extensions 55 / cm“ und „Front-Lace-Perücke 35 / cm“ brechen zwischen Zahl und Einheit (`h3.pk__name`).
  - „4 / Teile“ bricht ebenso in `ul.xt-packs__list li`.
  - Weder `src/components/home/scenes/Pieces.tsx` noch die Packungsliste nutzen das vorhandene `tieUnits()` aus `src/lib/tieUnits.ts`.
- **Beleg:** `home-t-s03.png`, `ext-m-full.png` (Abschnitt `#packungen`).
- **Fix:** `tieUnits(p.name)` in `Pieces.tsx` und in der Packungsliste der Extensions-Seite verwenden.
- **Bereich:** home-design, shop-conversion¹ · **Aufwand:** S

**14. Pillen mit zwei Zeilen**
- **Seite und Größe:** Kopf bei 1440; Über bei 390; Startseite in es/pt bei 320.
- **Mangel:**
  - `a.af-mega__cta` „TECHNIK-FINDER STARTEN“: 276 px breit, 56 px hoch, also zweizeilig.
  - Über: `a.h-btn.h-btn--gold` „TERMIN PER WHATSAPP VEREINBAREN“ ist zweizeilig.
  - es „RECIBIR ASESORAMIENTO PERSONAL“ und pt „RECEBER ATENDIMENTO PERSONALIZADO“ (`a.h-btn.h-btn--light` im Schlussband): 272 × 63 px.
  - Eine zweizeilige Pille sieht aus wie ein Fehler im System.
- **Beleg:** `menu-d-open.png`, `about-m-s13.png`, `_messung/messung-i18n.log`.
- **Fix:**
  - `white-space: nowrap` für `.h-btn` und `.af-mega__cta`.
  - Kürzere Beschriftungen:
    - de: „Termin per WhatsApp“ und „Technik finden“
    - es: „Asesoramiento personal“
    - pt: „Atendimento pessoal“ (mit dem Glossar abgleichen)
  - Wo es trotzdem nicht passt: die Pille in voller Breite statt Umbruch.
- **Bereich:** i18n, home-design¹ · **Aufwand:** S

**15. Kopfzeile: Wortmarke doppelt, Abstände ungleich, Beratung ohne festen Platz**
- **Seite und Größe:** alle Seiten bei 1440 und 1920.
- **Mangel:**
  - Im ersten Desktop-Bildschirm steht die Wortmarke zweimal: in Gold im Kopf (`.af-logo`) und schwarz als Hero-Titel (`h1#hero-title`).
  - Das Logo endet bei x 302, „EXTENSIONS“ beginnt bei x 322. Das sind 20 px; zwischen den Menüpunkten sind es etwa 31 bis 32 px.
  - Bei 1920 liegen zwischen „ÜBER ANDRÉIA“ (Ende bei x 1228) und „BERATUNG“ (x 1348) 120 px, sonst etwa 34 px. „Beratung“ gehört also mal zum Menü, mal zur Werkzeuggruppe.
- **Beleg:** `home-d-s00.png`, `home-x-s00.png`.
- **Fix:**
  - Das Logo dockt an: Solange `.af-cover` sichtbar ist, zeigt der Kopf nur die Phönix-Marke. Die Wortmarke blendet nach dem Hero ein (opacity, 300 ms).
  - `.af-nav__links { margin-inline-start: 48px; column-gap: 32px }`.
  - „Beratung“ als Sekundär-Pille (1 px Linie, 44 px hoch) direkt neben dem Warenkorb, bei allen Breiten (Prinzip Gielly Green). Damit braucht der Desktop kein schwebendes Dock mehr (siehe Nr. 2).
- **Bereich:** home-design¹ · **Aufwand:** M

**16. Mega-Panel: mittige Mehrzeiler, versetzte Plaketten**
- **Seite und Größe:** Kopf bei 1440.
- **Mangel:**
  - Die Kurzbeschreibungen (`span.af-mega__tag`) stehen mittig über 3 bis 5 Zeilen. Die Anti-KI-Liste verbietet zentrierten Fließtext über drei Zeilen.
  - Die Plaketten „AUF ANFRAGE“ (`i.af-mega__badge`) liegen je nach Zeilenzahl bei y 383 oder y 405, also 22 px versetzt.
  - „Keratin-/Bondings“ bricht am Bindestrich.
- **Beleg:** `menu-d-open.png`.
- **Fix:**
  - Die Beschreibungen auf höchstens 2 Zeilen kürzen (i18n) oder `text-align: start` setzen.
  - Die Kachel als Flex-Spalte mit `.af-mega__badge { margin-top: auto }` bauen, damit alle Plaketten auf einer Linie stehen.
  - „Keratin‑Bondings“ mit geschütztem Bindestrich (U+2011) schreiben.
- **Bereich:** home-design¹, i18n · **Aufwand:** S

**17. „Pony“ und „Für Männer“ fehlen im Menü**
- **Seite und Größe:** Kopf und Handy-Menü, alle Größen.
- **Mangel:**
  - Zwei der fünf Bedarfe aus „Wonach suchen Sie?“ stehen zwar im Fuß, aber weder in `nav.af-nav__links` noch im Handy-Menü (`.af-sheet__pane`).
  - Wer einen Pony sucht, findet ihn nur über die Startseite oder den Fuß.
- **Beleg:** `menu-m-open.png`, `home-d-s00.png`, `faq-d-s08.png` (Fuß mit beiden Punkten).
- **Fix:**
  - Handy-Menü: beide unter Topper und Perücken ergänzen; der Platz ist da.
  - Desktop: entweder ein Panel „Kollektion“ mit den fünf Bedarfen, gebaut wie das Extensions-Panel, oder „Pony“ in die Leiste. Das entscheiden die Inhaber (offene Frage 5).
- **Bereich:** home-design¹ · **Aufwand:** S bis M

**18. Startseite: dieselbe Abschnittsform in Folge, Nummern ohne Bedeutung**
- **Seite und Größe:** Startseite bei 1440, auch bei 768.
- **Mangel:**
  - Vier Abschnitte hintereinander haben dieselbe Kopfform: Kicker und H2 links, Lead rechts ab x 848.
  - Danach folgen drei Listen-Abschnitte direkt aufeinander: Farbabgleich (01–03), Maßanfertigung (01–06) und Fragen.
  - Nummeriert ist fast alles:
    - Kapitelziffern I und II, aber nur an zwei Abschnitten
    - Bedarfe 01–05
    - Techniken 01–04
    - Schritte 01–03 und 01–06
    - Über 01–07
    - Fragen I–VI
  - Die Anti-KI-Liste verbietet „dieselbe Abschnittsform zweimal hintereinander“.
- **Beleg:** `home-d-full.png`, `home-d-s02.png` bis `home-d-s07.png`.
- **Fix:** Die Reihenfolge bleibt (Entscheidung der Inhaber); nur die Form wechselt.
  - Den Farbabgleich als ein Bild mit kurzem Text bauen, ohne Liste.
  - Kapitelziffern an allen Hauptabschnitten oder an keinem.
  - Nummern nur dort, wo die Reihenfolge zählt, also bei Schritten, nicht bei Bedarfen und Techniken.
- **Bereich:** home-design · **Aufwand:** M

**19. Extensions-Seite: 38 Handy-Bildschirme ohne Kapitelführung**
- **Seite und Größe:** Extensions bei 390 und 1440.
- **Mangel:**
  - Die Seite ist bei 1440 22.651 px lang (25 Bildschirme), bei 390 25.306 px (etwa 38 Bildschirme).
  - Alle sieben Kapitel haben dieselbe Form: Kopf; Film, Tafel und Nahaufnahme nebeneinander; „So funktioniert es“; Steckbrief; Atelierkarte.
  - Das Inhaltsverzeichnis steht nur oben (`section#techniken`). Im Kapitel weiß man weder, wo man ist, noch, wie weit es noch geht.
  - Das Band „Sofort bestellbar“ kommt erst bei y 17.542 (1440).
- **Beleg:** `ext-d-full.png`, `ext-m-full.png`, `ext-d-s08.png` (`div.xt-chapters`).
- **Fix:**
  - Eine Kapitelleiste mit aktivem Zustand (Scrollspy):
    - Desktop: eine schmale, mitlaufende Mono-Liste I–VII links neben dem Kapitel
    - Handy: eine Sprungzeile unter dem Kopf, wie im Ratgeber
  - Am Handy „So funktioniert es“ und den Steckbrief als `<details>` einklappbar machen.
  - Jedes zweite Kapitel spiegeln (Prinzip Moncler: redaktionelle Pausen).
- **Bereich:** shop-conversion¹ · **Aufwand:** M

**20. Fußzeile: Icons außer Mitte, Dubletten, eigene Kante**
- **Seite und Größe:** alle Seiten und Größen.
- **Mangel:**
  - Die Social-Icons sitzen 12 bis 13 px links von der Kreismitte. Ursache: `.af-foot li a { display: inline-flex }` in `globals.css:532` überschreibt `.af-social a { display: inline-grid; place-items: center }` in `globals.css:526`.
  - „Vertrag widerrufen“ steht in der Service-Spalte und noch einmal in der Rechtszeile.
  - „Extensions: Methoden und Beratung“ steht über einem zweiten Link „Extensions“.
  - Die Service-Spalte hat nur zwei Links.
  - Das Fußraster beginnt bei x 100, die Seiten darüber bei x 64.
- **Beleg:** `faq-m-s06.png` (`ul.af-social a`), `faq-d-s08.png`, `home-d-s09.png`.
- **Fix:**
  - `.af-foot .af-social a { display: inline-grid; place-items: center; }`.
  - „Extensions: Methoden und Beratung“ und „Extensions“ zu einem Link zusammenlegen.
  - Die Doppelung „Vertrag widerrufen“ mit legal-compliance klären: Der Widerrufsbutton muss leicht erreichbar sein, eine Stelle kann genügen.
  - Die Kante: siehe Nr. 5.
- **Bereich:** home-design¹, legal-compliance · **Aufwand:** S

**21. Der Vorspann spricht mit zwei Stimmen**
- **Seite und Größe:** Startseite, 390 und 768 im Vergleich zu 1440.
- **Mangel:**
  - Derselbe Vorspann `p.af-cover__lead` steht:
    - bei 390 in Cormorant 22 px über 8 Zeilen (33 Zeichen je Zeile)
    - bei 768 in Cormorant 26 px über 7 Zeilen
    - bei 1440 in Geist 17 px über 4 Zeilen
  - Am Handy ist das direkt unter dem Kampagnenbild der längste Block in Display-Schrift auf der ganzen Seite.
- **Beleg:** `home-m-s01.png`, `home-t-s01.png`, `home-d-s00.png`.
- **Fix:**
  - Eine Stimme: Geist 17 px (`.h-lead`) auf allen Größen.
  - Wenn Display-Schrift gewünscht ist, nur der erste Satz in Cormorant kursiv (höchstens 2 Zeilen), der Rest in Geist.
- **Bereich:** home-design · **Aufwand:** S

**22. Kontakt am Handy: Die Wege kommen erst unter dem ersten Bildschirm**
- **Seite und Größe:** Kontakt bei 390.
- **Mangel:**
  - Die Reihenfolge ist: Porträt, H1, Lead, Atelieradresse, WhatsApp (y 780, der Bildschirm endet bei 664), Telefon (y 948), E-Mail (y 1034), Formular (y 1478).
  - Der erste Bildschirm enthält damit keinen einzigen Kontaktweg.
  - WhatsApp ist nur eine Sekundär-Pille.
- **Beleg:** `kontakt-m-s00.png`, `kontakt-m-s01.png`.
- **Fix:**
  - Am Handy direkt unter der H1 die drei Wege als Gruppe: WhatsApp als Primär-Pille, „Anrufen“ und „E-Mail“ als Sekundär-Pillen mit 44 px Höhe.
  - Danach Adresse und Öffnungszeiten, zuletzt das Formular.
- **Bereich:** home-design¹ · **Aufwand:** S

### P3

**23. Fragen: Die Frage ist leiser als die Antwort, die Sprungzeile zeigt keinen Stand**
- **Seite und Größe:** Fragen bei 390 und 1440.
- **Mangel:**
  - Die Frage (`details summary`, Cormorant 20,8 px) wirkt leichter als die Antwort (`p.rg-text`, Geist 17 px). Die Hierarchie kippt.
  - Die Sprungzeile zeigt nicht, in welcher Gruppe man gerade ist.
  - Am Handy ist sie rechts hart abgeschnitten.
- **Beleg:** `faq-m-s00.png`, `faq-m-s01.png`, `faq-d-s01.png`.
- **Fix:**
  - Fragen in 22 bis 24 px.
  - Antworten mit `max-width: var(--af-measure)` (siehe Nr. 10).
  - Sprungzeile mit Scrollspy (`aria-current="true"`, Goldunterstrich) und rechts einem Auslauf per `mask-image` plus 24 px Endabstand.
- **Bereich:** home-design¹ · **Aufwand:** S

**24. Ausrichtung im Detail**
- **Seite und Größe:** Über bei 1440; Clip-in und Ratgeber bei 390.
- **Mangel:**
  - Über, Kapitel 6 mischt drei Ausrichtungen: H2 mittig, Absatz linksbündig (höchstens 668 px breit), Zitat mittig über 4 Zeilen (`figure.aa-quote--big`).
  - Der Porträtrahmen `.aa-portrait__frame` ist 12 px versetzt und ragt bis x 1389, über die Rasterkante bei x 1376.
  - Zwei Schlussaufrufe folgen direkt aufeinander: „Kommen Sie ins Atelier.“ (`section.aa-visit`) und „Bereit für Ihr Stück?“ (`section.aa-next`).
  - Die Clip-in-H1 bricht in „Clip- / in-Extensions?“.
  - Die Sprungzeile im Ratgeber ist am Handy rechts hart abgeschnitten.
- **Beleg:** `about-d-s05.png`, `about-d-s06.png`, `about-d-s00.png`, `about-d-s08.png`, `about-d-s09.png`, `clip-m-s00.png`, `rat-m-s00.png`.
- **Fix:**
  - Kapitel 6 einheitlich ausrichten: entweder ganz mittig (dann Absatz höchstens 3 Zeilen) oder ganz links.
  - Den Rahmen nach innen versetzen (`outline-offset: -12px`) oder das Bild 12 px schmaler machen.
  - Die beiden Schlussaufrufe zu einem Abschnitt zusammenlegen: Besuch und Stück als zwei Wege nebeneinander.
  - „Clip‑in“ mit U+2011 schreiben.
  - Die Sprungzeile mit Auslauf wie in Nr. 23.
- **Bereich:** home-design für Über; home-design¹ für Ratgeber und Clip-in · **Aufwand:** S

**25. Kleine Abweichungen vom eigenen System**
- **Seite und Größe:** Startseite bei 390 und 1440.
- **Mangel:**
  - Fokusring: an Menü, Pillen und Textlinks Tinte, 2 px, Versatz 3; an den Bedarfskarten dagegen Gold rgb(140, 94, 6), 2 px, Versatz 2.
  - Die Handy-Primär-Pille `a.h-btn.af-cover__primary` hat `box-shadow: 0 14px 34px rgba(14,10,8,.26)`. Das System erlaubt Schatten nur für schwebende Ebenen.
  - Die Hero-Labels sind 11 bis 11,5 px groß (`span.af-cover__cat`; `p.af-cover__live` bei 1440 11 px), obwohl seit dem 14.12. 12 px beschlossen sind (STAND.md).
  - Der KI-Hinweis an Produktbildern erscheint in drei Formen:
    - als Pille im Bild („BILD MIT KI BEARBEITET“), was zugleich gegen „Pillen auf Bildern“ aus der Anti-KI-Liste verstößt
    - als Mono-Zeile unter den Stücken
    - als „KI“-Plakette auf Miniaturen
  - Die Karten enden mit „Alle Extensions →“ (`a.h-link.pk__more`). Der letzte Impuls am Stück führt damit vom Stück weg.
- **Beleg:** `_messung/fokus-montage.png` (`focus-d-11.png` und `focus-d-12.png` im Vergleich zu `focus-d-1.png`), `home-m-s00.png`, `home-d-s00.png`, `home-d-s02.png`, `home-d-s03.png`.
- **Fix:**
  - Fokusring überall `--af-ink`, 2 px, Versatz 3.
  - Den Schatten der Handy-Pille streichen oder durch eine 1-px-Kontur in Elfenbein ersetzen. Die Pille selbst bleibt im Bild (Entscheidung der Inhaber).
  - Labels auf `0.75rem`.
  - KI-Hinweise an Produktbildern einheitlich als Mono-Zeile in 12 px unter dem Bild. Der Hinweis selbst bleibt, nur die Form wird eins; der Hinweis am Hero bleibt unverändert.
  - Der Kartenlink heißt „Ansehen →“ und führt zum Stück; „Alle Extensions“ wandert in den Abschnittskopf.
- **Bereich:** home-design · **Aufwand:** S

---

## 4. Schon auf Referenzniveau: bitte nicht anfassen

- **Handy-Hero als Kampagnenmotiv:** ganzes Bild, Titel und WhatsApp im Bild (Entscheidung der Inhaber, und stark).
- **Kupferstich-Tafeln und Medaillons** in Extensions, Mega-Panel und Ratgeber: eigenständig, sieht nicht nach Vorlage aus.
- **Knöpfe:** Pillen mit Pfeil-Medaille. Beim Hover füllt sich die Tinte und der Pfeil läuft einmal durch. Textlinks mit Goldunterstrich (`hover-d-primary.png`, `hover-d-textlink.png`).
- **Handy-Vollbildmenü:** Untermenü mit „Zurück“, Beratungsblock mit Anfrage- und WhatsApp-Pille, Sprachwahl als Segment; die Aktionen liegen unten in Daumenreichweite (`menu-m-*.png`).
- **Bewegung:**
  - eine einzige Hero-Ankunft, Reveal nur einmal, keine Layoutverschiebung
  - mit reduce steht alles still (`motion-*-rm-*.png`)
  - die Haar-Simulation in Über ist das einzige große Effektbild
- **Extensions:**
  - „ab 54,00 €“ und WhatsApp im ersten Bildschirm
  - goldene Initialen, Steckbrief-Tabellen
  - Pause in jedem Film
  - je Kapitel Film, Tafel und Nahaufnahme nebeneinander
- **Ehrliche Hinweise:** KI-Hinweis, Grundpreis nach PAngV direkt am Preis, „Unikat“, der Hinweis zu § 19 UStG neben den Preisen.
- **Ratgeber und Clip-in:** Die Antwort steht zuerst, Autorin und Stand sind genannt, das Band „Sofort bestellbar“ zeigt den Grundpreis.
- **Fragen:** Beratungsblock mit drei Schritten (Tageslicht, Foto, Empfehlung).
- **404:** ehrlich („Vielleicht wurde das Stück verkauft.“) und mit Wegen zu Kollektion, Anfrage und den fünf Bedarfen.
- **Über:** Kapiteldramaturgie mit Inhaltsverzeichnis und sieben verschiedenen Kapitelformen; hängende Anführungszeichen im Desktop-Zitat.
- **Newsletter:** eine ruhige Pille aus Feld und Knopf, mit klarer Einwilligung.
- **es und pt:** Die Hero-Titel passen bis 320 px ohne Überlauf.

---

## 5. Offene Fragen

1. **An die Inhaber:** Soll ein E-Mail-Postfach auf der eigenen Domain eingerichtet werden? (Nr. 4)
2. **An die Inhaber:** Gibt es ein zweites echtes Porträt oder echte Atelierfotos, etwa Hände, Werkbank oder Haar im Tageslicht? Damit ließen sich das dreifach gezeigte Porträt und die KI-Bilder ersetzen. (Nr. 8)
3. **An Inhaber und legal-compliance:** Darf eine Preiszeile in den Hero, zum Beispiel „Extensions ab 54,00 €“? Darf der Preis auch in die Beschriftung der Pille? Welcher PAngV-Hinweis muss daneben stehen? (Nr. 3)
4. **An die Inhaber:** Soll das KI-Bild `phoenix.jpg` im Schluss der Startseite durch die Phönix-Marke als Kupferstich-Tafel oder durch ein echtes Foto ersetzt werden? (Nr. 8)
5. **An die Inhaber:** Sollen „Pony“ und „Für Männer“ ins Hauptmenü, als eigene Punkte oder als Panel „Kollektion“? (Nr. 17)
6. **An den Orchestrator:** Der Rahmen (`src/components/site/**`) und die Seiten Extensions, Ratgeber, Fragen, Kontakt und 404 sind in CLAUDE.md keinem Agenten zugeordnet. Die Zuordnung in dieser Liste (¹) ist ein Vorschlag.
