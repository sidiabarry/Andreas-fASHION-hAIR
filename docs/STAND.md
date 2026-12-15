# Stand

Aktueller Stand, offene Punkte und Arbeitsweise: **`docs/UEBERGABE.md`** (21.11.2026).
Arbeitsnotizen der Agenten: `docs/arbeitsnotizen/`.

## Stand 15.12.2026 (Runde 4: Name, Claim, Shop nach Referenzabgleich)

- **Name:** überall „Andrea’s Fashion Hair“ (typografischer Apostroph), die Person heißt überall „Andrea“; nur das Impressum und `ownerFullName` führen den rechtlichen Namen „Andreia Pereira Da Costa“. Neu erzeugt: Schriftzug im Titelbild (`Masthead.tsx`), Vorschaubilder fürs Teilen, neun Produktfilme. Der Inhaber hat das Titelbild am Handy und die warmen Produkthintergründe bestätigt („Beides passt so“).
- **Claim „HaarManufaktur“** als Vektor (`public/assets/brand/claim.svg`, `scripts/brand/claim.py`) statt Pinyon Script; die Schrift wird nicht mehr geladen. Das Wort steht für Screenreader als Text daneben, das Bild hat leeren Alt-Text (kein doppelter Alt-Text auf der Startseite).
- **Fußzeile:** Symbole der sozialen Netze mittig in ihren Kreisen. **Mega-Menü:** Klick nach dem Zeigen heftet das Panel an, zweiter Klick schließt.
- **Referenzabgleich:** `docs/arbeitsnotizen/referenzabgleich-{shop,marke}-2026-12-14.md`. Umgesetzt im Shop: Produktseite am Handy mit Preis und Kaufleiste im ersten Bildschirm (Galerie ≤ 52svh); Kasse mit Gesamtsumme direkt über dem Knopf, Fehlerliste mit Sprungmarken, Prüfung beim Verlassen eines Feldes, deutsche PLZ fünfstellig; Warenkorb mit Gesamtsumme inkl. Versand nach Deutschland und ohne widersprüchliches „zzgl. Versandkosten“; eine einheitliche Angabe zum Zahlungszeitpunkt; Kollektion mit den ersten Stücken im ersten Bildschirm, Trefferzahlen an den Filtern, Filterblatt bleibt offen („N Stücke zeigen“); Lichtvorschau entfernt (färbte farbkritische Fotos); Bestätigungsseite mit drei Schritten, Bildern und Kontakt; Entfernen im Warenkorb-Fenster; Merkliste mit „In den Warenkorb“.
- **Markenseiten (home-design, Notiz im Branch `worktree-agent-a3acdb0ece7784b11`):** Pause-Schalter sitzt an Film, Tafeln und Haar-Simulation (`fx/MotionSwitch.tsx`, 44 px, aria-pressed), das Dock trägt nur noch die Beratung; eine linke Kante bei 1440 (x 64, Tokens `--af-container`/`--af-wrap-wide`, `--af-wrap` 1240 → 1312 px); Lesemaß `--af-measure: 42ch`, `hyphenate-limit-chars: 10 4 4`; `deviceSizes` bis 3840. Offen: Preiszeile im Titelbild (Wortlaut über legal-compliance), Ersatz für phoenix.jpg und zweites Porträt, Pony/Männer im Menü; neue Kurzbeschriftungen es/pt von Muttersprachlern prüfen; Schlüssel `hero.play` ungenutzt. Fragen an die Inhaberin unverändert (u. a. verbindliche Antwortzeit: deshalb nennt die Bestätigung keine Frist).
- **Preis im ersten Bildschirm (legal-compliance, Notiz `legal-hero-preis.md` im Branch `legal/hero-preis`):** „Extensions aus Echthaar ab {Preis} je Packung ({Menge} · {Grundpreis})“, darunter der unveränderte Hinweis zu § 19 UStG und „zzgl. Versandkosten“ (§ 4 PAngV: Grundpreis direkt beim Preis; EuGH C-122/10: „ab“-Zeile ist Aufforderung zum Kauf). Betrag aus `extensionsFromPrice()`, ohne lieferbare Packung entfällt die Zeile. Desktop unter dem Hauptknopf, Handy erste Zeile unter dem Bild. Fragen an Andrea: Preis auch in der Pille (Empfehlung nein), Zusatz zu Topper/Perücken.
- **Shop Rest (Tabelle der 25 Punkte: `shop-runde4-rest.md` im Branch `worktree-agent-a7336d81cf761f47d`):** 18 erledigt, 5 teilweise, offen nur, was Andrea oder legal-compliance braucht. Neu: Auf-Anfrage-Zeile bei fehlendem Basismaß/Farbe, keine doppelte Schlagzeile, Kaufleiste am Handy einzeilig, Etikett „Einzelstück“, Versand und Zahlung mit „Auf einen Blick“ und Rückgabe in drei Schritten vor dem Rechtstext (nur aus vorhandenen Texten), Maßanfertigung mit Gruppen, Schnellwahl und Übersicht. Für legal-compliance offen: Datenschutz-Häkchen bei Anfrage/Maßanfertigung, „Auf einen Blick“ gegenlesen. Hinweis: Vercels Sicherheitsprüfung beantwortet viele schnelle Skript-Abrufe (curl) mit 403; echte Browser kommen durch.
- **Rechtsprüfung Formulare (Notiz `legal-runde4-formulare.md`, Commit 3e8f64a, live):** Anfrage und Maßanfertigung ohne Pflicht-Häkchen zum Datenschutz, stattdessen Hinweis mit Link über dem Knopf (Art. 6 Abs. 1 lit. b/f DSGVO); freiwilliges Telegram-Häkchen nennt die Risiken nach Art. 49 Abs. 1 lit. a. „Auf einen Blick“ geprüft, Rücksendefrist ergänzt; Bestellnummer bricht nicht mehr um. Fragen an Andrea: Rücksendekosten bei der Kundin (Empfehlung ja); Stückzahl in der Telegram-Kurzmeldung (dann Datenschutzerklärung Abschnitt 12 in allen 8 Sprachen nachziehen). Die es/pt-Durchsicht der neuen Beschriftungen wurde auf Wunsch gestoppt.
- **Geprüft:** `npm run verify` (115 Tests), Build; axe ohne Verstoß (20 Seiten × 2 Größen); kein Überlauf; Kasse in fünf Größen ohne Überdeckung; Testbestellung nur lokal im Demo-Modus (Bestätigung, Warenkorb leer, keine Anfrage nach außen, Konsole sauber); SEO-Prüfung 356 Adressen, 0 Fehler.

## Stand 14.12.2026, nachts (Runde 3: Kasse und Ladezeit)

- **Kasse als abgeschlossener Bereich:** Auf `/kasse` ein schlanker Kopf (`src/components/site/CheckoutBar.tsx`: Logo, „Zurück zum Warenkorb“, „Hilfe“ mit WhatsApp, Telefon und E-Mail aus `company.ts`; schließt mit Escape oder Klick daneben, Fokus zurück auf „Hilfe“) und eine schlanke Fußzeile nur mit © und Rechtstexten (`FooterGate.tsx`). Keine Navigation, die kurz vor dem Kauf wegführt.
- **Übersicht:** Bildchen der Stücke mit Name und Farbe, Versand, Gesamtsumme, Lieferzeit und Zahlung direkt über dem Bestellknopf; am Desktop klebt sie rechts neben dem Formular (`src/components/cart/checkout.css`).
- **Reihenfolge (§ 312j Abs. 2 BGB):** Zwischen Gesamtsumme und Knopf steht nichts anderes. „Wichtige Hinweise“ und der EU-Hinweis zur gesetzlichen Gewährleistung stehen im Lesefluss davor: Handy Formular → Hinweise → Übersicht mit Knopf → „Noch unsicher?“, Desktop links unter dem Formular.
- **Übersicht beim Scrollen:** Am Handy steht sie still (die globale Regel `.af-sum` ließ sie sonst über „Noch unsicher?“ gleiten). Am Desktop läuft sie mit und hält den Bestellknopf im Blick, auch wenn sie höher ist als der Bildschirm: `pinSummary` in `Checkout.tsx` setzt `--ksum-top` (vorher lag der Knopf bei 1440×900 und 1366×768 unter dem Rand). Hilfe-Menü mit Beschriftung über dem Wert, die E-Mail-Adresse bricht nicht mehr im Wort.
- **Ladezeit am Handy (platform, Notiz `docs/arbeitsnotizen/ladezeit-2026-12-14.md`):** Das Titelbild wird im `<head>` mit hoher Priorität vorgeladen, je Quelle mit eigener Medienabfrage (`preload()` aus react-dom, `COVER_LANDSCAPE` in `coverMedia.ts`); jedes Gerät lädt weiter genau ein Bild. Gedrosselt im echten Browser gemessen (Median aus 10 Läufen): LCP der Startseite 1490 → 1190 ms. Textschrift Geist nur noch mit „latin“ (29 KB weniger auf jeder Seite; wenn it, nl, pl oder tr freigeschaltet werden, `latin-ext` in `src/app/fonts.ts` wieder ergänzen). `ways.css` per `@import` am Anfang von `globals.css` (keine ungenutzte Vorab-Datei mehr; die Zeile muss dort bleiben). zod ohne JIT (`z.config({ jitless: true })`), damit die strenge CSP keinen eval-Versuch meldet. Technik-Tafeln mit festem Seitenverhältnis.
- **Konsole:** Zehn Hauptseiten am Handy unter der echten CSP ohne Fehler und ohne DevTools-Hinweis. Nur im Testbrowser ohne Grafikkarte meldet der Treiber beim WebGL-Bild auf Start- und Über-Seite „GPU stall due to ReadPixels“; der Code selbst liest keine Pixel aus.
- **Kopfzeile site-weit:** Unter 1241 px wird der Schriftzug nur noch optisch ausgeblendet; Screenreader hören am Handy „Andrea’s Fashion Hair – Startseite“ statt nur „– Startseite“. Der Kassenkopf zeigt den Schriftzug bis 521 px.
- **Zitate** auf Startseite und „Über Andréia“ ohne Silbentrennung (Spanisch trennte „den-tro“), bei 320 px in vier Sprachen ohne Überlauf.
- **Titelbild am Desktop:** neue Höhe vom Inhaber bestätigt („Höhe passt so“).
- **Geprüft (Gesamtstand nach beiden Runden):** `npm run verify` (115 Tests), Build; axe ohne Verstoß auf `/kasse` in de, en, es, pt (Handy und Desktop) und auf 20 Seiten × 2 Größen; kein Überlauf; Tab-Reihenfolge gleich Lesereihenfolge, alle Ziele mindestens 44 px; leeres Absenden zeigt die Fehlerzusammenfassung. Interne Testbestellungen (de, pt) nur lokal im Demo-Modus ohne Mail, Telegram und Datenbank: Bestätigungsseite, Warenkorb geleert, keine Anfrage nach außen. Kasse beim Scrollen in fünf Bildschirmgrößen ohne Überdeckung.
- **Live:** `dpl_GfjovLvzP9vg9zYccEEuVKQASvUv` auf andreasfashionhair.com; live geprüft (nur lesen, keine Bestellung): schlanker Kopf und Fuß in der Kasse, Übersicht am Handy still und am Desktop mitlaufend, je Gerät ein Titelbild, Konsole sauber; SEO-Prüfung live 356 Adressen, 0 Fehler.
- **Vorschlag (offen):** Claim „HaarManufaktur“ als Pfad statt in Pinyon Script setzen wie den Schriftzug im Titelbild; spart rund 28 KB Schrift, am Handy kommt die Schreibschrift nur in der Fußzeile vor.

## Stand 14.12.2026, nachts (Runde 3: Teilen, Sprachen)

- **Vorschaubilder für geteilte Links:** Das alte dunkle `og.png` zeigte noch „ANDREA'S“ und nur Deutsch; es ist entfernt. Jede Sprache hat ein eigenes Bild im Look des Titelbilds (`public/assets/og/site-<sprache>.jpg`: Spitzmarke, Schriftzug, „Wie neu geboren.“, die vier Wege, KI-Hinweis), erzeugt mit `scripts/og-karten.mjs` aus der laufenden Seite (Texte und Schriften von dort). Das Gesicht steht knapp rechts der Mitte, damit es auch im quadratischen WhatsApp-Ausschnitt bleibt. `meta.ogAlt` beschreibt das neue Bild in vier Sprachen.
- **Produktvorschauen:** `scripts/produktbilder/og.py` setzt die Studiowand des Fotos nahtlos fort (robuste Wandkurve je Zeile, breiter Übergang nur auf glatter Wand, Haar bleibt deckend, Körnung der Aufnahme) statt Kasten auf Elfenbein; alle 61 Bilder neu, 25–84 KB.
- **JSON-LD:** Bild des Geschäfts ist das echte Foto von Andréia (`/assets/og/andreia.jpg`), nicht das KI-Symbolbild. **Manifest:** Hintergrund- und Themenfarbe hell (`#fbf7f1`) wie die Seite.
- **Spanisch:** Erstes Kapitel von „Über Andréia“ (Río de Janeiro) war noch Deutsch, jetzt übersetzt. Abgleich aller Schlüssel en/es/pt gegen Deutsch: keine weiteren Reste.
- **Live:** `dpl_6pLNQsWFxU4hMRETmoJhFX5KskY1`; SEO-Prüfung live 356 Adressen, 0 Fehler.

## Stand 14.12.2026, abends (Award-Audit Runde 2)

Alle Seiten am Handy und Desktop gesichtet (ganze Seiten, echte Bildschirme), Mängel nach Wirkung behoben.

- **Herren 241 und 238:** Statt der portugiesischen Werbeflyer eigene Produktbilder (`public/assets/products/241.jpg`, `238.jpg`, `restyled: false`, `originals: []` wie 422–428). 241: das Haarsystem aus dem Flyer freigestellt (ohne Siegel, ohne KI) auf dunklem Atelierhintergrund; 238 (Maßanfertigung): die Linienzeichnung `bedarf-maenner.svg` hell auf Dunkel, ehrlich als Zeichnung.
- **Shop (Runde 2 B):** Galerie mit eigenem Vollbild-Symbol (vier Ecken) statt zweiter Lupe, Lupe nur mit Maus; Merkblatt und Fragen am Desktop nebeneinander; Wischleisten laufen an den Rändern weich aus; leerer Warenkorb, leere Merkliste und 404 zeigen die Bereichskarten (`CategoryWays`); feine Kante an allen Kartenbildern; neutraler Alt-Text für unbearbeitete Bilder (`product.imageAltPlain`).
- **Zahl und Einheit nie getrennt:** `tieUnits()` (`src/lib/tieUnits.ts`, Test `tests/unit/tie-units.test.ts`) setzt geschützte Leerzeichen in Karte, Produktseite, Warenkorb-Fenster, Warenkorb, Kasse, Merkliste, Sticky-Leiste und Grundpreis. Daten, JSON-LD und Meta unverändert.
- **Startseite und Kontakt (Runde 2 A):** Andréia als redaktionelle Doppelseite (großes Porträt 4:5, Zitat groß in der Antiqua); „Welche Technik passt zu Ihnen?“ zeigt die Kupferstich-Tafel der gewählten Methode im Passepartout statt eines Fotos mit Weißfläche; „Ausgewählte Stücke“ mit leisen Textlinks statt drei Pillen; Kontaktseite mit Porträt, Name und „Gründerin und Inhaberin“. Keine neuen Texte.
- **Titelbild am Desktop höher (Wunsch des Inhabers):** Ab 1100 px und 16:10 füllt das Bild den ersten Bildschirm bis auf die Kopfzeile „Wonach suchen Sie?“; die Bereiche beginnen genau an der Unterkante. Das Bild wird nicht vergrößert, es zeigt mehr Schulter, Kleid und Haar (bei 1811 × 820 rund 100 px mehr). Fast quadratische Fenster und Tablets wie bisher.
- **Warmer Studiogrund:** Zwölf gelieferte Bilder (422, 423, 424, 426, 427-2) standen auf reinweißem Grund; nur die Grundfläche ist jetzt Elfenbein wie bei den übrigen Extensions, Haar unverändert (`scripts/produktbilder/grund-elfenbein.py`, README Punkt 6).
- **Geprüft:** `npm run verify` (115 Tests), Build, axe auf 20 Seiten × 2 Größen ohne Verstoß, kein Überlauf, Sichtprüfung 390/768/1440 und acht Desktop-Fenstergrößen.
- **Live:** `dpl_D7SqCBCfgLBonn23upFZVG6FFeUc` auf andreasfashionhair.com; SEO-Prüfung live 356 Adressen, 0 Fehler; getönte Bilder werden live frisch optimiert ausgeliefert.
- **Risiko:** `src/components/home/i18n/*.mjs` sind veraltet (rund 85 Schlüssel weichen von `src/messages/*.json` ab, `pt.mjs` fehlt). `apply.mjs` ist deshalb gesperrt (nur mit `--force`); Texte direkt in den JSON pflegen.
- **Offen (Inhaberin):** Bedeutung von „(R)“ in Produkt 420; zweites Porträt, damit Start-, Über- und Kontaktseite nicht dasselbe Foto zeigen; darf auf der Kontaktseite stehen, dass sie Nachrichten selbst beantwortet?

## Stand 14.12.2026 (Atelier Royal, live)

Gestaltungssystem: `docs/DESIGN-ROYAL.md`. Ganze Seite in vier Bereichen umgestellt (Fundament/Rahmen, Shop, Startseite + Über Andréia, Inhaltsseiten), vorhandene Elemente recycelt; Notizen der Agenten lagen in den Worktrees unter `.coordination/findings/{fundament,shop,home,inhalte}-royal.md`.

- **Grammatik:** flach in Elfenbein mit Haarlinien (`--af-rule`), Ecken 0 (Bilder, Bänder, Karten), 2 px nur für Felder, Pille für alles Drückbare (Wunsch der Inhaberin, siehe unten), keine Schatten außer schwebenden Ebenen, kein Glas. Genau drei Knopfarten (Primär Tinte, Sekundär Haarlinie, Textlink); `.af-glass*`-Klassen bleiben als Namen, sehen aber so aus.
- **Entfernt:** eigener Mauszeiger, Neigung, Magnet-Knöpfe, Glas-Lichtbrechung (`GlassDefs`), Partikelfeld der Startseite (`AtelierField`, `engine`, `shapes`) und das WebGL-Feld der Goldnaht (jetzt feine Linie). Die Lupe der Produktgalerie bleibt (`FxUi`).
- **Startseite:** Leiste unter der Desktop-Titelseite entfernt (Wunsch des Inhabers); Handy rund 20 % kürzer, Desktop rund 17 %.
- **Produktseite:** Galerie randlos am Handy, Kaufleiste erst nach dem eigenen Kaufknopf, Merkliste/Teilen als ruhige Nebenwege. Unbelegtes Rechenbeispiel „2 Jahre Tragedauer“ entfernt (`pdp.daily`).
- **DEMO-Schild:** senkrecht im linken Rand, überdeckt nichts; alle `:has(.af-demo)`-Umwege entfernt.
- **Extensions-Kapitel, Textband:** „So funktioniert es“ als Leittext in der Display-Schrift mit goldener Initiale, daneben der Steckbrief als Tabelle (Beschriftung links, Wert rechts), darunter die Atelierkarte im Passepartout der Tafel: Vorteile mit Goldsiegel, „Gut zu wissen“ daneben (Handy: zugeklappt, Siegel links).
- **Neues Titelbild (Leinenwand):** Studiobild der Inhaberin vor heller Wand (KI-erstellt, Hinweis „Symbolbild · mit KI erstellt“ bleibt). Querformat `public/assets/world/hero-wand.jpg` (3676 × 1712), Hochformat `hero-wand-mobile.jpg` (2244 × 3644, oben um freie Wand verlängert). Beide lokal mit Real-ESRGAN ×2 vergrößert und mit Lanczos gemischt (`scripts/hero/upscale.py`, `wand.py`). Die Titelseite steht jetzt in Tinte auf der Wand (Kontrast 10,9 : 1, Altgold `#6e4a05` 4,9 : 1), Hauptknopf ist die Tinten-Pille; Alte `hero-cover*.jpg` entfernt.
- **Titelseite nach der Shopanalyse (14.12.2026):** Der Schriftzug ist kleiner (Signatur statt größtes Element), Titelzeile und Versprechen führen; neuer Vorspann in allen vier Sprachen („Mehr Länge, mehr Fülle, ganz Sie selbst …“, Farbe und Menge vor der Auftragsbestätigung). Am Handy steht das ganze Bild ohne Auslauf wie ein Kampagnenmotiv: unten im Bild stehen als eine Gruppe Titelzeile, Hauptknopf „Extensions entdecken“ (helle Pille) und „Per WhatsApp fragen“ auf warmem Abendlicht (Verlauf zur Bildkante, fest an der Gruppe verankert). Die Gruppe bleibt im ersten Bildschirm und rückt nie über das Gesicht (Wunsch der Inhaberin). Gemessen 320–430 px in allen Sprachen: Frageweg ≥ 5,6 : 1, Titelzeile auf 95 % der Fläche ≥ 3,6 : 1; bei „mehr Kontrast“ dunkler. Unter dem Bild der KI-Hinweis als Bildzeile, dann der Vorspann auf dem Papier. Tablet hochkant behält den Auslauf ins Papier. Im Querformat steht „Wonach suchen Sie?“ jetzt als Leiste unter dem Bild noch im ersten Bildschirm (alle Bereiche mit Bildchen, Nummer, Bereich, Bedarf); unter 1100 px folgt sie direkt nach dem vollen ersten Bildschirm in Reihen zu drei. Inszenierte Bildchen tragen dort das Kürzel `hero.thumbNoteShort` (KI/AI/IA).
- **Runde Knöpfe:** Alle Knöpfe, Auswahl-Marken, Filter, Segmente und Bild-Tags sind Pillen (`--af-pill`). Pfeile (`<Arrow />`, `.af-arrow`) sitzen in einer 40-px-Medaille: Primär füllt sie beim Hover in Papierfarbe, Sekundär lässt die Tinten-Medaille über die ganze Pille auslaufen; der Pfeil läuft einmal hindurch (ohne Bewegung nur Farbwechsel). Kassen-/Warenkorb-Bänder mit Text mittig und Medaille am Ende, Newsletter als gemeinsame Pille, Mega-Menü-Knopf darf zweizeilig werden (es). Regeln am Ende von `globals.css`.
- **Lesbarkeit:** kleine Versal-Beschriftungen site-weit von 11 auf 12 px; Extensions-Kopf ohne doppelten Abstand.
- **Extensions und Anfragen nach der Shopanalyse (14.12.2026):** Sprungziel `#vergleich` auf der Extensions-Seite; der Finder fragt Haarstärke und Struktur getrennt (je mit „Ich bin unsicher“, vier Fragen); die Maßanfertigung fragt in Schritt 5 je Produktart (Fläche und Basis, Kopfumfang oder Fülle); gemeinsame Strukturliste mit „Kraus“ (`src/lib/hair-options.ts`); ehrlicher Hinweis, dass Fotos per WhatsApp oder E-Mail kommen. Die Produktseite gibt das Stück per `?ref=` mit; die Anfrage zeigt „Ihre Anfrage zu …“ nur aus Katalogdaten (Maßanfertigung nur für Topper, Perücke, Pony, Haarsystem). Behoben: „Extra dünnes Tressenband“ ließ sich nicht senden; Finder hing nach „Zurück“; Formularseiten luden den ganzen Katalog.
- **Live:** Produktion auf andreasfashionhair.com seit 14.12.2026 (zuerst `dpl_GYazhA46…`, Bildbeschreibungen der Startseite in `dpl_4Ec5oeA4…`); SEO-Prüfung live 356 Adressen, 0 Fehler; IndexNow gemeldet.
- **Offen:** Frage an Andréia, wie lange ein Topper im Alltag hält (erst dann wieder eine Rechnung pro Tag); ungenutzte Message-Schlüssel (ribbon, compass, steps, color.fan, QuickAdd, `ext.labels.film`, `home.ext.view`) können aufgeräumt werden.

## Stand 2.12.2026 (Strang H: SEO und AEO)

Plan: `docs/arbeitsnotizen/seo-aeo-2026-11-30/plan.md`. Umgesetzt M1–M4 und M6–M16, M5 nur im Code. Prüfen: `BASE=http://localhost:<PORT> npm run seo:check` (alle Adressen der Sitemap, zuletzt 352 ohne Fehler).

- **Paket A:** Kategorie-Ansichten mit einheitlichem Canonical, hreflang und `og:url` (`?kategorie=…`); leere Kategorien und Filter `noindex, follow`. Manifest erreichbar, `favicon.ico`. `/llms.txt` wird aus dem Katalog erzeugt (`src/lib/llms.ts`). Titel (höchstens 60 Zeichen, sonst ohne Markenzusatz) und Beschreibungen (höchstens 155) je Sprache, Produkttitel aus Katalogdaten. `x-default` zeigt auf Englisch wie die Startadresse. **M5:** `andreasfashionhair.de` und `www.` stehen in `domainRedirects()`; sie greifen erst, wenn die Domain am Vercel-Projekt hängt. Ausgeblendete Stücke leiten mit 308 zur Kategorie.
- **Paket B:** strukturierte Daten (`src/lib/jsonld.ts`): Unternehmen (`OnlineStore`), Website, Rückgabe und Versand als eigene Knoten, Produkt mit Versand, Rückgabe, Grundpreis und Verfügbarkeit, „Über Andréia“ als `AboutPage` mit Person. Vorschaubild 1200 × 630 je Stück (`public/assets/og/<id>.jpg`, `scripts/produktbilder/og.py`), Bilder in der Sitemap. Keine Bewertungen.
- **Paket C:** **Ratgeber** `/ratgeber` (Glossar) und `/ratgeber/<technik>` für sieben Techniken und Double Drawn, nur aus vorhandenen Texten (`src/data/guide.ts`, `src/components/ratgeber/**`); **Fragen-Seite** `/fragen` mit 17 Antworten in sechs Gruppen (Preise aus dem Katalog). Links in der Fußzeile, Einträge in Sitemap und `llms.txt`. Alt-Texte der Startseite mit Namen und Untertitel des Stücks. Impressum (vier Sprachen): Zeile „Verantwortlich für den Inhalt nach § 18 Abs. 2 MStV“ mit Name und Anschrift der Inhaberin.
- **Paket D:** IndexNow-Schlüssel (`public/1c2d645185c2b2ae47a200f0685d0c19.txt`) und `npm run indexnow` (liest die Live-Sitemap, `--dry` zum Ansehen). **Noch nie ausgeführt**; erst nach dem Start einmal laufen lassen.
- **Seiten schlanker:** Im Browser stehen nur die Texte der Client-Komponenten (`src/i18n/client-messages.ts`, Test `tests/unit/client-messages.test.ts`); die Kurzfassung des Katalogs für Warenkorb, Merkliste und „Zuletzt angesehen“ lädt bei Bedarf von `/api/katalog/<sprache>` (beim Build erzeugt). Jede Seite 49–54 KB kleiner (gzip 12–13 KB), z. B. Startseite 300 → 249 KB, Impressum 141 → 87 KB.
- **Nachtrag 2.12. abends:** Autorin der Ratgebertexte ist Andréia (Freigabe durch die Inhaberin): sichtbare Zeile „Text: Andréia Pereira Da Costa …“ mit Link auf „Über Andréia“, im `Article` `author` = Person (`#andreia`), `publisher` = Unternehmen. Die `.de`-Domain ist laut Inhaberin erledigt (kein Schritt mehr in diesem Projekt). Kollektion: Maßangaben auf Karten mit geschützten Leerzeichen.
- **Für die Inhaberin:** Search Console (TXT-Eintrag für `.com`), Bing Webmaster (Import aus Google), danach `npm run indexnow`. Rückfragen 9–13 im Plan (Freigabe der Ratgebertexte, Erfahrung aus dem Atelier, Leistungen vor Ort). Details: Übergabenotiz `findings/seo-umsetzung.md` im Koordinationsordner des Strangs.

## Stand 30.11.2026, nachts (Neugestaltung in Strängen A–E)

Vorgaben der Design-Leitung: `docs/arbeitsnotizen/design-2026-11-30/` (Leitlinie und je eine Datei A–E). Maßstab ist der Abschnitt „Kommen Sie näher." der Startseite; er bleibt unverändert.

- **A Produktseite, „Das Stück im Detail"** (`src/components/pdp/**`): feste Kapitel statt Fließspalten – großes Bild der Technik-Nahaufnahme mit „Über dieses Stück", Vorteile mit römischen Ziffern, Technik-Tafel mit Fakten, Merkblatt (Eigenschaften und Pflege auf einer Tafel), Fragen mit Versand/Rückgabe/Bezahlung, Farben-Band. Smartphone-Gewichtsbalken und Farb-Pillen entfallen. Kaufbereich und Galerie unverändert.
- **C Technik-Tafeln** (`scripts/illustrationen/technik.mjs`): sieben Tafeln neu gezeichnet (Wirbel, Strähnen, Fenster mit der echten Befestigung, Extension in Goldsträhnen) plus je ein vereinfachtes Siegel für 44–160 px. Anzahl und Lage von Ringen, Clips, Tapes und Bondings sind schematisch.
- **D Bildfolge der Extensions** (423–435): Erstbild zeigt das ganze Stück, an zweiter Stelle steht die Technik aus der Nähe; vier verlustfreie Ausschnitte (`scripts/produktbilder/ausschnitte.py`). Offene Fotowünsche in `D-erstbilder.md`.
- **E Startseite „Wonach suchen Sie?"** (`HairZoneCompass`, `scripts/illustrationen/bedarf.mjs`): vier Federzeichnungen im Profil auf einer gerahmten Tafel, ruhige Zeilen; die Stückzahlen „… im Atelier" entfallen (Wunsch der Auftraggeberin).
- **B Extensions-Seite** (`src/app/[locale]/extensions/**`, `src/components/extensions/**`): Übersicht nach dem Muster von „Kommen Sie näher.“ (Tafel links, sieben Zeilen), jedes Technik-Kapitel gleich gebaut mit Film, Tafel und Technik-Nahaufnahme nebeneinander, Fakten und Listen darunter; „Sofort bestellbar“ nur noch mit den Packungen ohne eigenes Kapitel (434, 435); Pause-Schalter für alle Filme.
- **Telegram und Datenschutz (1.12.):** Bestellungen und Widerrufe erzeugen nur eine Telegram-Kurzmeldung ohne personenbezogene Daten. Anfragen gehen vollständig per Telegram nur mit freiwilligem Häkchen im Formular (Art. 6 Abs. 1 lit. a, Art. 49 Abs. 1 lit. a DSGVO); die Einwilligung steht mit Zeitpunkt in E-Mail und Datenbank. Datenschutzerklärung (de, en, es, pt) mit vollständigem Telegram-Abschnitt und Bestellung per WhatsApp. **Pflicht für Andrea:** Telegram-Nachrichten mit Kundendaten löschen, sobald die Anfrage erledigt ist, spätestens nach 12 Monaten. Details: `docs/COMPLIANCE.md` 4e.
- Noch offen: **F** Goldfeld auf der Extensions-Seite, **G** Filterleiste der Kollektion, **H** SEO/AEO.

## Stand 30.11.2026 (Eigene Domain, Vercel Pro)

- **Hauptadresse: https://andreasfashionhair.com** (Domain über Vercel gekauft, DNS und Zertifikat bei Vercel). `www.` leitet mit 308 auf die Adresse ohne www, die bisherige `andreas-fashion-hair.vercel.app` ebenfalls (`domainRedirects()` in `next.config.ts`, nur wenn `SITE_URL` eine eigene Domain ist). `SITE_URL` in Vercel und `company.siteUrl` umgestellt: Canonical, hreflang, Sitemap, robots und strukturierte Daten zeigen auf die Domain.
- **Serverregion Dublin (`dub1`, `vercel.json`)** statt Washington: die Datenbank (Supabase) liegt in Irland, Bestelldaten bleiben damit auf dem Weg zwischen Server und Datenbank in der EU.
- **Noch offen für die Kasse:** Absender-Domain in Resend verifizieren (DNS-Einträge kann Claude bei Vercel setzen, sobald Resend sie anzeigt), `MAIL_FROM` und `MAIL_TO_OWNER` in Vercel setzen (der Resend-Schlüssel liegt schon dort).

## Stand 29.11.2026, nachmittags (Neue Extensions, Butterfly Weft überarbeitet)

- **Neu (Extensions, je ein Stück, Angaben laut Auftraggeberin):** 429 Clip-in 27 cm Dunkelbraun wellig, 3 Teile (Teilezahl aus dem Bild), 109 g, 255 €; 430 Clip-in 29 cm Dunkelbraun leicht gewellt, 4 Teile, 85 g, 255 €; 431 Clip-in 55 cm Kupferbraun lockig, 4 Teile, 122 g, 390 €; 432 Invisible Tape 44 cm Dunkelbraun leicht gewellt, 25 g je Packung, 54 € (Tape-Anzahl unbekannt, nicht genannt). Bilder 3:4 ohne Eingriff ins Haar (`to34b.py`: Hintergrund ergänzen oder zuschneiden), Produktfilme ohne Ton als Endlosschleife (429–432). Texte in de/en/es/pt.
- **Butterfly Weft 428 überarbeitet:** laut Auftraggeberin 50 cm (vorher 55 cm), glatt, schmales, flaches Netzband mit feinen, offenen Maschen, natürlich auslaufende Spitzen; vier echte Produktbilder (`428-v2-*.webp`, neue Dateinamen wegen Bild-Cache). Methodentexte nur, wo Bestand und Recherche übereinstimmen (Ringreihe ohne Kleber und Wärme, Haar der Tresse deckt die Befestigung ab, Tresse wiederverwendbar, oft bei feinem bis mittelstarkem Haar). Preis 130 €, Farbe und Tressenbreite 30 cm aus dem Bestand. Neue Adresse; die alte (`…-55-cm-…-428`) leitet dauerhaft weiter (`movedProduct()` in `src/data/catalog.ts`, gilt für jedes umbenannte Stück).
- **Neu 433 Butterfly Weft 55 cm Blond-Ombré** (laut Auftraggeberin „Butterfly-Netztresse“, 55 cm, 50 g, 135 €): vier Produktbilder, Film aus WA0042 (Tisch, Netzband) und WA0235 (hängend); WA0234 nicht verwendet (zwei Karten auf dunklem Tisch, Zuordnung unsicher). „Glatt“ und brauner Ansatz aus Fotos und Videos; Tressenbreite und Spitzen nicht genannt, daher weggelassen.
- **Neu 434 Double Drawn Echthaar 45 cm Hellblond** (laut Auftraggeberin: Double Drawn, hellblond, ohne chemische Färbung, 100 g, 45 cm, 115 €): loses Haar am Bündel, drei Produktbilder. Herkunft bewusst offen (`origin: null`, kein „aus Vietnam“), bis die Auftraggeberin sie bestätigt. Video WA0241 zeigt zwei Bündel und ist deshalb noch nicht eingebunden (Rückfrage: ein Bündel oder zwei für 115 €?).
- **Kaufbereich im Atelier-Glas** (Auftrag: „mit Apple Glass arbeiten, besser als die besten Ateliers“): leiser Goldschimmer im Grund, darauf die **Preiskarte unter Glas** (Preis, Siegel „Einzelstück“, Verkaufseinheit links und Grundpreis rechts in Tinte, darunter Steuer und Versand) und die **Merkmal-Tafel** (gleich breite Felder mit Gold-Haarlinien und Zeichen je Merkmal statt loser Kästchen). Leitsatz in Serif-Kursiv. Am Handy schwebt die Kaufleiste als Glaskapsel mit Abstand zum Rand. Ohne Transparenz, bei „mehr Kontrast“ und in erzwungenen Farben deckend. Stile am Ende von `src/components/shop.css` (Abschnitt „Kaufbereich im Atelier-Glas“); `PriceNote` mit `split`, `SpecChips` mit `data-key`. axe ohne Verstöße (dabei behoben: Film-Vorschaubild trägt „Film“ im Namen).
- **„Wie die Spitzen fallen“** (`src/components/pdp/EndsCompare.tsx`, Katalogfeld `ends`): Vergleich natürlich auslaufend ↔ Double Drawn als zwei Karten mit schematischer Zeichnung, das eigene Stück ist markiert (434 „full“, 428 „tapered“). Recherche Double Drawn: kürzere Haare werden in einem zweiten Durchgang aussortiert, Spitzen fast so voll wie oben, mehr Arbeit und mehr Haar je Gewicht; Prozent- und Haltbarkeitsangaben der Händler widersprechen sich und stehen deshalb nicht auf der Seite.
- **Produktfilme in königlicher Atelier-Fassung** (Remotion, `scripts/produktfilme/`): alle sieben Filme (422, 426, 429–433) als `NNN-film-v2.mp4` mit Elfenbein-Tafel, Goldhaarlinie, römischen Kapitelziffern und Fortschrittslinie; Phönix-Karte zu Beginn 1,3 s und am Schluss 0,9 s, Schleife ohne Sprung, kein Farbfilter. Im Rundbogen der Extensions-Seite füllt der Film den Bogen ohne Tafelrand (`extensions.css`), gezeigt wird bevorzugt das lockige Kupferbraun (431).
- **Produktseite (Desktop):** Kaufknopf direkt unter Preis und Grundpreis, bei 1024–1440 px ohne Scrollen sichtbar; Name bricht nur zwischen Wörtern, Zahl und Einheit bleiben zusammen.

## Stand 29.11.2026 (Portugiesisch statt Französisch)

- **Sprachen:** de, en, es, **pt** (brasilianisches Portugiesisch, Anrede „você“; Glossar und Stil: `docs/arbeitsnotizen/i18n-pt-glossar.md`). Französisch komplett entfernt (Oberfläche, Produkttexte, Rechtstexte, Wörterbuch). Alte Adressen `/fr/…` leitet `src/proxy.ts` ohne Präfix in die erkannte Sprache weiter (französische Browser landen auf Englisch).
- **Portugiesisch vollständig:** `src/messages/pt.json`, Produkttexte (`scripts/catalog-i18n/pt.json` → `src/messages/catalog/pt.json`), Extensions-Texte (`catalog-copy/pt.json`), Rechtstexte `src/content/legal/pt/` auf den deutschen Stand vom 28.11. gebracht und auf pt-BR umgestellt. Zahlen/Preise im Format `pt-BR`, PayPal-Sprache Brasilien.
- **Fotos:** WA0015/WA0017 als Atelierfotos beim Genius Weft 424 (laut Auftraggeber die dunkelbraunen Genius Weft). WA0034–38 zeigen ein lockiges Clip-in-Set, das es im Katalog nicht gibt (nicht verwendet).

## Stand 28.11.2026, nachts (Rechtliche Prüfung, Barrierefreiheit, Ladezeit)

- Grundpreis geprüft (Pflicht bei den Extensions-Packungen) und gut lesbar; Werbeaussagen in 38 Produkten entschärft; KI-Hinweis klar lesbar an Bild, Kollektion und Startseiten-Schaufenster; AGB-Satz zu Originalfotos berichtigt; Verfügbarkeit in den strukturierten Daten ehrlich. Details: `docs/COMPLIANCE.md` Abschnitt 4d.
- Barrierefreiheit: axe ohne Verstöße auf Start, Extensions, Kollektion, Maßanfertigung und Produktseiten (vorher Kontrast Grundpreis, nicht fokussierbare Wischbereiche).
- Ladezeit Produktseite am Handy (gedrosselt wie Lighthouse mobil): Vergrößerungsbild wird nicht mehr vorgeladen, Hauptbild mit hoher Priorität und passender Größe, nur noch die Textschrift vorgeladen (4 statt 10 Dateien) → Hauptbild nach 1,4–2,3 s statt 2,6–3,8 s, Seiten 15–37 % leichter.
- Rohfotos WA0015/17/18 und WA0034–38 bewusst nicht verwendet (Begründung in 4d).

## Stand 28.11.2026, spät (Atelier-Stimme und Menü)

Auftrag: kein Gesprächston („Andréia antwortet“, Ich-Form), keine doppelte „Maßanfertigung anfragen“, Texte auf Einwände der Kundin zuschneiden; Menü auf Desktop und Handy neu, auf höchstem Niveau.

- **Stimme (alle vier Sprachen, rund 125 Schlüssel je Sprache):** Das Atelier spricht ruhig, mit „Sie“. Andréias Name nur an würdigen Stellen: Über Andréia, echte Zitate, „Handgefertigt von Andréia“, Gründerin auf der Startseite, „Treffen Sie Andréia im Atelier“, Marke, Rechtstexte. Ablauf heißt „nach der persönlichen Bestätigung“, Beratung „Persönliche Antwort aus dem Atelier“.
- **Nutzen statt Verneinungen:** z. B. Clip-in „Selbst eingesetzt, wann immer Sie möchten“ und „Schont Ihr eigenes Haar: nichts wird geklebt oder erhitzt“ statt „Kein Friseurtermin, kein Kleber, keine Wärme“.
- **Einwände Schritt für Schritt:** FAQ der Extensions-Seite mit zehn Fragen (neu: „Sieht man, dass ich Extensions trage?“, „Schaden Extensions meinem eigenen Haar?“, „Warum kostet Echthaar mehr als Kunsthaar?“); zehn Produkt-FAQ-Antworten der Stücke 422–428 neu.
- **Doppelte „Maßanfertigung anfragen“:** Block in der Fußzeile gestrichen (stand direkt unter dem Maßanfertigungs-Streifen der Seiten).
- **Menü Desktop:** Einträge in gesperrten Versalien mit goldener Haarlinie. Extensions öffnet ein Panel: Serifentitel „Sieben Techniken. Eine passt zu Ihnen.“, Technik-Finder, die sieben Techniken als Medaillons mit Kurzsatz und Siegel „Auf Anfrage“. Rechts Beratung als goldene Kapsel, „DE · cm“ öffnet Sprache und Maße, Merkliste, Warenkorb (unter 1367 px als Tasche mit Zahl). In allen vier Sprachen von 962 bis 1440 px ohne Überlauf.
- **Menü Handy:** Vollbild unter der Kopfzeile; nummerierte Einträge in großer Serif mit Beschreibung. Extensions öffnet eine Unterebene (Zurück, Medaillons, Finder, „Alle Extensions ansehen“). Gerahmte Beratungskarte (WhatsApp, Anfrage senden), Kontakt, Merkliste, Sprache und Maße als gleich hohe Umschalter.
- **Bedienung:** Escape schließt und gibt den Fokus an die Menü-Schaltfläche zurück; Fokus springt beim Öffnen auf den ersten Eintrag der Ebene; die Seite darunter scrollt nicht mit; wächst das Fenster auf Desktop-Breite, schließt das Menü. Bewegung nur mit transform/opacity, aus bei reduzierter Bewegung und Pause-Schalter.
- Dateien: `src/components/site/Header.tsx`, `src/components/site/MenuPrefs.tsx` (neu), Stile in `src/components/shop.css` (Abschnitt „Kopfzeile und Menü im Atelier-Stil“).

## Stand 28.11.2026, abends (Königliches Atelier: Tafeln und ruhige Kompositionen)

Auftrag: Darstellungen „hochprofessionell, wie ein königliches Atelier, nicht wie aus dem Bastelkasten“.

- **Technik-Tafeln im Stil eines Atelierhandbuchs (Kupferstich, Croquis):**
  - Tusche auf Elfenbein, wenige an- und abschwellende Federstriche, Licht von links oben mit Lichtlücke auf dem Oberkopf.
  - Extension als feine Goldlinien; Detail-Medaille mit doppeltem Ring (Befestigung in Stichtechnik mit Schraffur).
  - Römische Ziffern I eigenes Haar · II Befestigung · III Extension; Schlüssel darunter, übersetzt.
  - Erzeugt mit `node scripts/illustrationen/technik.mjs`; je Tafel ca. 35 KB, komprimiert ca. 10 KB.
- **Kopfbereich der Extensions-Seite:** keine schrägen, schwebenden Produktkarten mehr. Atelierfilm im Rundbogen mit feiner Innenlinie; darunter „Film aus dem Atelier“ und das Stück aus dem Film mit Preis und Link.
- **Technik-Kapitel:** nichts überlappt mehr. Großes Produktfoto mit Passepartout-Linie, darunter gerahmte Tafel (doppelte Linie: Gold außen, Tusche innen) und Nahaufnahme; am Handy zum Wischen.
- **Produktseite „Die Technik dahinter“:** gerahmte Tafel statt Collage aus Foto und Skizze.
- **„Wie fällt das Haar bei mir?“ und Scheitel** als lavierte Federzeichnung: Tuschestriche und zarter Farbhauch in der gemessenen Haarfarbe des Stücks.

## Stand 28.11.2026 (Illustrationen neu gezeichnet)

- **Technik-Illustrationen (7 Methoden)** ersetzen die alten Strich-Skizzen. Sie zeigen den Hinterkopf einer Frisierpuppe mit fallendem, glänzendem Haar. Ein Guckloch zeigt die Befestigung unter dem Deckhaar, die Lupe zeigt sie vergrößert: Clip mit Kamm, Mikroringe mit Naht, Butterfly-Flügel, Klebestreifen-Sandwich, Invisible Tape, Keratin-Bonding.
  - Farbcode: dunkel = eigenes Haar, Honiggold = Extension, Metall = Befestigung. Farbschlüssel unter großen Darstellungen (`ext.labels.legend*`).
  - Statische SVG-Dateien in `public/assets/illustrations/technik-<id>.svg` (groß) und `-detail.svg` (nur Lupe, für Menü, Leiste, Tabelle, Finder), je ca. 15 KB bzw. 5 KB komprimiert.
  - Erzeugt mit `node scripts/illustrationen/technik.mjs` (fester Zufalls-Startwert, reproduzierbar).
- **„Wie fällt das Haar bei mir?“** neu: Figur in Vorderansicht. Das Haar fällt über die Schultern, in der gemessenen Farbe des Stücks (`swatch`). Skala Kinn/Schulter/Schlüsselbein/Brust/Taille, aktuelle Zone in Gold. Logik der Zonen unverändert.
- **Scheitel** neu: Kopf von oben mit Nase und Ohren zur Orientierung, gekämmte Strähnen in Produktfarbe. Links/Mitte/Rechts blenden weich über, bei reduzierter Bewegung ohne Übergang.
- **Gewicht** mit Symbolen und Skala.
- Gemeinsame Zeichen-Bausteine: `src/components/pdp/hairDraw.ts`.

## Stand 28.11.2026 (Produktseite in drei Ebenen)

Auftrag: Produktseiten waren zu lang, die Entscheidung soll schneller fallen, ohne Information zu verlieren.

- **Ebene 1, entscheiden in 10 s** (bis zum Kaufknopf): Bild/Film, Name, Preis mit Grundpreis, Merkmal-Chips (bei Extensions auch „Einsetzen: selbst/Fachfrau“ und „Tragen: täglich/dauerhaft“), Farbe mit Echtfarbfeld und Hinweis zu Bildschirmabweichungen, drei Kurzvorteile, Kaufknopf mit Zahlung/Widerruf/Lieferzeit in je einer Zeile.
- **Ebene 2, sicher in 60 s:** eine Beratungszeile („Unsicher bei Farbe oder Menge?“ → WhatsApp, Merkliste, Teilen).
- **Ebene 3, Tiefe auf Abruf:** eigenes Band unter dem Kaufbereich mit vier Bereichen: „Über dieses Stück“ (Geschichte, So funktioniert es, Für wen, alle Vorteile, Eigenschaften), „Pflege“, „Häufige Fragen“, „Versand, Rückgabe und Bezahlung“. Am Handy zugeklappt, am Desktop offen in zwei Spalten (Baymard: am Desktop „Expanded Sections“, am Handy bei langen Seiten zugeklappt; `OpenDetailsOnWide`). Kein Text gelöscht, nur umsortiert.
- Überzeile „Handgefertigt von Andréia in Iserlohn“ statt Kategorie/Technik (Kategorie steht in der Brotkrume, Technik im Namen). Brotkrume am Handy einzeilig, kleinere Vorschaubilder.
- Kaufleiste am Handy erscheint nach dem ersten Bildschirm, sobald der Hauptknopf nicht zu sehen ist; Grundpreis darin immer vollständig (PAngV), auf schmalen Handys ohne Produktnamen.
- Messung (iPhone 13, Wörter vor dem Kaufknopf / Bildschirme bis zum Knopf / Klappbereiche): 422 231→85 / 3,4→2,5 / 10→4; 423 184→86 / 3,1→2,4 / 10→4; 426 228→90 / 3,4→2,4 / 12→4.

## Stand 27.11.2026 (Produktseiten, Extensions-Seite, neue Produktbilder)

- **Live seit 28.11.2026:** Production-Deploy dieses Stands (Branch `claude/blissful-shannon-5zfiik`) auf https://andreas-fashion-hair.vercel.app (Vercel-Projekt `andreas-fashion-hair`). Eigene Domain noch nicht verbunden (Schritt 8 in `docs/LIVEGANG.md`).

- **Neue Produktbilder 422–428** von der Inhaberin (fertig bearbeitet, unverändert übernommen, `public/assets/products/<id>-<n>.webp`) sind die Hauptbilder. Alte KI-Studiobilder und Rohfotos entfernt. Ergänzt um ausgewählte, nur in Licht/Weißabgleich entwickelte Atelierfotos (`<id>-atelier-<n>.jpg`, `scripts/produktbilder/entwickeln.py`).
- **Filme:** 422 V-Toupet (24,9 s) und 426 Locken (12,3 s), stabilisiert, in Remotion geschnitten, nahtlose Schleife (`scripts/produktfilme/`). In der Galerie als zweites Element, mit Pause-Knopf.
- **Produkt 426 (braune Ombré-Locken) ist „Extra dünnes Tressenband“** (Auftraggeber), neue Methode `thin` in Filter, Finder, Vergleich. 424 und 425 bleiben Genius Weft.
- **Farbtreue:** Haarfarbe aus den Rohfotos gemessen (Weißabgleich über das Laken, Lab je Helligkeitsstufe), Bilder 422, 425, 426, 427, 428 im Farbton angeglichen (ΔE vorher 3,4–5,2; Helligkeit unverändert; Puppe, Karten, Clips per Strukturmaske geschützt). 423 und 424 lagen schon unter ΔE 2. Gemessene Echtfarbe als Farbfeld (`swatch`) auf der Produktseite. Werkzeug: `scripts/produktbilder/farbtreue.py`.
- **Studio/Original-Schalter** in der Kollektion entfernt.
- **Produktseite:** wischbare Galerie mit Beschriftung je Bild (KI-bearbeitet / Atelierfoto / Film), Farbzeile mit echter Strähne + Hinweis zu Bildschirmabweichungen, bei Extensions „Auch in anderen Farben auf Anfrage“, drei sichtbare Vorteile, Sicherheiten am Kaufknopf, „Die Technik dahinter“, Wunschfarben-Streifen. Rohfotos nur noch, wo es keine bearbeiteten Bilder gibt.
- **Extensions-Seite neu:** Hero mit Atelierfilm, Technik-Leiste (läuft mit), Technik-Finder (3 Fragen), sieben Technik-Kapitel mit Bild, Nahaufnahme, Querschnitt-Skizze, Fakten, Vorteilen, „Gut zu wissen“ und Packungen, Vergleichstabelle, Farbe auf Anfrage, Shop, FAQ (mit FAQPage-JSON-LD). Tape-In und Keratin: keine Packung, „Auf Anfrage“, dargestellt als Skizze (keine KI-Bilder).
- **Kopfzeile:** „Extensions“ klappt ein Menü mit Bildern aller sieben Techniken auf (Maus und Tastatur, Escape schließt).
- Offen: Rohfotos dunkler Tresse am Bügel (WA0015/17/18) und lockiges Clip-in-Set (WA0034–38) keinem Katalogprodukt sicher zuzuordnen; nicht verwendet.

## Stand 21.11.2026 (Lichtatelier, produktionsreif im Code)

- Durchgehend hell, Schaufenster-Hero mit dem 15-s-Film, Seitenwechsel als Lichtöffnung vom Klickpunkt.
- Haar: alles feines Echthaar aus Vietnam (vom Auftraggeber bestätigt); „Premium-Echthaar“ entfernt.
- Zahlung: Überweisung per GiroCode (EPC-QR, ohne Drittanbieter) + Kopierfelder auf der Bestellbestätigung und in der Eingangsmail; IBAN der Inhaberin in `company.ts`. Zahlen sofort oder nach Andreas Bestätigung (AGB/Versand & Zahlung angepasst, de/en/fr/es).
- Kasse ohne Pflicht-Häkchen (AGB-Hinweis über dem Bestellknopf).
- Livebetrieb: Kasse öffnet sich automatisch, sobald in Vercel gesetzt sind: `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` (Schema `supabase/migrations/0001_init.sql` einspielen), `RESEND_API_KEY`, `MAIL_FROM`, `MAIL_TO_OWNER`, `IP_HASH_SECRET`, `SITE_URL`.

## Antworten der Inhaberin (4.12.2026)

- 7-Tage-Zahlungsfrist nach Auftragsbestätigung (AGB § 5): **bleibt**.
- Farbe und Menge gleicht Andréia **vor** der Auftragsbestätigung ab: **ja** – Texte (Farbabgleich) stimmen damit.
- Preisrahmen Maßanfertigung: **keiner**, Preis je nach Anfrage – Website nennt weiter „Preis auf Anfrage“, keine Spanne.
- WhatsApp-Nachricht: **in der Sprache der Kundin** – umgesetzt (`product.waMessage`, de/en/es/pt).
- Phönix im Goldfeld und übersprungener Phönix-Vorspann der Filme: **okay**.
- Offen, kommt noch: Porträt, Filme in höherer Auflösung. Search-Console-Code offen.
- EU-Lieferzeit lagernder Stücke: **5–7 Werktage** (Antwort 4.12.2026) – EU-Kasse wieder eingeschaltet.
- Stand 4.12.2026 abends: Search-Console-Code, Porträt und Filme in höherer Auflösung **kommen später** (Entscheidung des Inhabers).
  Bis dahin bleibt die Website mit aktuellem Bild und aktuellen Filmen live. Einbau, sobald geliefert: Code als
  `google-site-verification` in die Metadaten, Porträt auf „Über Andrea“, Filme neu schneiden und tauschen.

## Abschluss aller Stränge (4.12.2026, live geprüft)

| Strang | Inhalt | Status |
| --- | --- | --- |
| A | Produktdetails neu | live |
| B | Extensions-Seite, Techniken | live |
| C | Technik-Tafeln | live |
| D | Bildfolge Extensions | live |
| E | Startseiten-Auswahl | live |
| F | Goldnaht Extensions-Seite | live |
| G | Filterleiste Kollektion | live |
| H | SEO/AEO: Ratgeber, Fragen, JSON-LD, llms.txt, IndexNow, Metadaten im Kopf | live, 352/352 Adressen ohne Fehler |
| I | Produktseite am Handy, erster Bildschirm (inkl. WhatsApp-Nebenweg) | live |
| J | Ratgeber und Fragen auf Atelier-Niveau | live |
| Recht | Auftragsbestätigung, PAngV, § 19, EU-Lieferzeit 5–7 Werktage, 8 Sprachen | live |
| Abnahme | Besucherpsychologie Start, Kollektion, Extensions, Ratgeber, Fragen, Über Andrea, Produkt, Warenkorb, Kasse (Handy und Desktop) | dokumentiert in `docs/arbeitsnotizen/abnahme-2026-12-03/` |

Nicht durch Arbeit lösbar, laut Inhaber „kommt später“: Search-Console-Code, Porträt, Filme in höherer Auflösung.
- Search Console ohne Codeänderung: In Vercel → Projekt → Settings → Environment Variables `GOOGLE_SITE_VERIFICATION`
  (Wert aus Search Console, mit oder ohne Präfix `google-site-verification=`) anlegen, neu bereitstellen, in Search
  Console „Bestätigen“. Für Bing genauso `BING_SITE_VERIFICATION`.

## Offene Fragen zu Invisible Tape 55 cm Dunkelbraun (436, live seit 06.12.2026; bis 14.12. irrtümlich „Tape-in“)

- Herkunft des Haares (bei den anderen Invisible Tapes 427/432 Vietnam)? Bis zur Antwort ohne Herkunftsangabe.
- Sind 50 g beide Karten zusammen, und wie viele Tapes enthält die Packung? Dann Spezifikation wie bei 427 ergänzen.
