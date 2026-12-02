# SEO- und AEO-Plan (Strang H)

Stand 1.12.2026 · Autor: Planungs-Agent Strang H · Umsetzung: ein Agent, ohne Rückfrage, nur mit diesem Plan und dem Repo.

Geprüft: Live-Seite https://andreasfashionhair.com am 1.12.2026 mit `curl` (rohes HTML ohne JavaScript, alle 78 deutschen Adressen der Sitemap) und Playwright (Chromium, gedrosselt wie Lighthouse mobil, 390 × 844 für das Erlebnis am Handy); Code auf dem Stand `56d6e80`. Recherche am 1.12.2026 in den Originalquellen (Abschnitt 7, Links im Anhang B).

Auftrag der Auftraggeberin: „mache diese Website AEO und SEO stark nach den besten tricks die im Internet zu finden sind mach diese Website von sich aus zu einer perfekten erfahrung wo leute gerne einkaufen“, ergänzt um: „Vergiss nicht die Besucherpsychologie und die Demografie im Kopf zu haben, Verhaltensweisen, Attention Span, das komplette Paket.“

**Die ehrliche Kurzfassung zu den „besten Tricks“:** Google sagt seit Mai 2026 ausdrücklich, dass es für KI-Antworten keine Sondertricks gibt (keine `llms.txt`, kein Spezial-Markup, kein Umschreiben „für KI“) und zeigt die ausklappbaren FAQ-Suchergebnisse seit 7.5.2026 nicht mehr an. Was nachweislich wirkt, ist unspektakulär: eine einzige, fehlerfreie Adresse je Inhalt, vollständige Händlerdaten, Antworten als Text im HTML, eigene Inhalte aus erster Hand, eine schnelle Seite, ein gepflegtes Unternehmensprofil. Genau das plant dieses Dokument, in dieser Reihenfolge.

## 0. Leitplanken für den Umsetzer

- **Harte Regeln** aus `CLAUDE.md` gelten unverändert: nichts erfinden, keine Heilversprechen, keine Krankenkassen-Aussagen, kein Drittanbieter im Browser, JSON-LD nur über `src/components/JsonLd.tsx`, Server Components, jede sichtbare Zeichenkette in `src/messages/<lang>.json` für de, en, es, pt.
- **Besucherinnen als Maßstab** (`docs/arbeitsnotizen/besucher.md`): diskrete, würdige Sprache; die Antwort steht im ersten Satz; Handy zuerst; kurze Absätze (höchstens 3–4 Zeilen am Handy); Fließtext mindestens 16 px; Ziele mindestens 44 px; nichts drängt. Jede neue Seite dieses Plans wird daran gemessen (Abnahme je Maßnahme).
- **Was angefasst werden darf:**
  - `src/lib/seo.ts`, `src/lib/jsonld.ts`, `src/app/sitemap.ts`, `src/app/robots.ts`, `src/app/manifest.ts`, `src/app/favicon.ico` (neu), `src/proxy.ts` (nur der Matcher), `next.config.ts` und `src/lib/legacy-redirects.ts` (nur Weiterleitungen), `src/messages/**`, `src/data/guide.ts` (neu), `tests/unit/**`, `scripts/**` (neue Skripte), `public/**` (auch `public/assets/og/**`), `package.json` (nur neue Einträge unter `scripts`), `docs/STAND.md` und `docs/arbeitsnotizen/i18n-pt-glossar.md` (je ein Nachtrag).
  - In Seiten-Dateien (`src/app/[locale]/**/page.tsx`) **nur** `generateMetadata` und die Einbindung von `<JsonLd …>` samt der dafür nötigen Importe.
  - Neue Inhalte nur als **neue Routen und neue Komponenten**: `src/app/[locale]/ratgeber/**`, `src/app/[locale]/fragen/**`, `src/components/ratgeber/**`, `src/app/llms.txt/route.ts`.
  - `src/components/site/Footer.tsx`: nur zwei Links ergänzen bzw. umhängen (M12, M13). `src/components/home/**`: nur `alt`-Werte (M14).
- **Nicht anfassen** (parallele Stränge): `src/components/pdp/**` (A), `src/app/[locale]/extensions/**`, `src/components/extensions/**`, `src/components/fx/**` (B/F), der Inhalt von `src/app/[locale]/kollektion/page.tsx` außerhalb von `generateMetadata` (G). Komponenten von dort dürfen **importiert**, aber nicht geändert werden.
- **Reihenfolge:** Paket A (M1–M6) → Paket B (M7–M11) → Paket C (M12–M14) → Paket D (M15–M16). Nach jedem Paket: `npm run verify`, `npm run check:launch`, `npm run build`, Commit. M16 (Prüfskript) früh anlegen und mit jedem Paket erweitern.
- **Neue Textschlüssel:** deutscher Wortlaut steht fertig im Plan. Für en/es/pt übersetzt der Umsetzer nach den Hinweisen (pt nach `docs/arbeitsnotizen/i18n-pt-glossar.md`, Anrede „você“). `tests/unit/i18n.test.ts` verlangt jeden Schlüssel in allen vier Sprachen mit denselben Platzhaltern.
- **Wörter, die `check:launch` blockiert** (in `de.json`): „heilt/heilen/Heilung“, „wächst nach“ (zusammenhängend), „gegen Haarausfall“, „Therapie“, „Krankenkass…“, „Kassenzuschuss“, Haarwuchs-Aussagen. Im Plan sind alle neuen Texte daran geprüft. „Haarausfall“ wird gar nicht verwendet; die Situation heißt „dünner werdendes Haar“ oder „Haarverlust“.

## 1. Kurzbefund

**Gut (belegt):**

- Alles Wichtige steht **ohne JavaScript im HTML**: Preis, Grundpreis, Lieferzeit, Widerruf, Fragen mit Antworten (Produktseite 431: „390,00 €“, vier Fragen als `<details>` im Server-HTML; 1 355 Wörter sichtbarer Text).
- **Eine Adresse je Seite:** `www.`, `vercel.app`, `http://` und Schrägstrich am Ende leiten mit 308 weiter; unbekannte Adressen liefern echte 404.
- **Canonical und hreflang** (de, en, es, pt, x-default) auf jeder Seite; Filteradressen sind `noindex, follow` und fehlen in der Sitemap; Warenkorb, Kasse, Merkliste `noindex`.
- **Strukturierte Daten** vorhanden und fehlerfrei lesbar: `Store`+`LocalBusiness`, `Product`+`Offer` (60 Seiten), `BreadcrumbList`, `FAQPage`.
- **Schnell:** LCP 2,1–2,7 s, CLS 0–0,06 bei gedrosseltem Handy; alle Such- und KI-Crawler erhalten 200.

**Falsch (belegt, Details im Anhang A):**

1. **Die alte Domain läuft weiter.** `https://www.andreasfashionhair.de/` zeigt mit 200 den alten Shop („Andrea's Fashion Hair“) statt auf `.com` weiterzuleiten. Zwei Shops, zwei Schreibweisen, die Weiterleitungen aus `legacy-redirects.ts` erreicht niemand.
2. **`/llms.txt` ist veraltet:** alter Name, alle Links auf die `.de`-Domain, Extensions fehlen.
3. **Kategorieseiten widersprechen sich:** Canonical mit `?kategorie=…`, hreflang und `og:url` ohne.
4. **Web-App-Manifest** → 307 → 404 (Matcher in `src/proxy.ts`); **`/favicon.ico`** → 404, und Google führt SVG nicht als Favicon-Format.
5. **Leere Kategorie indexierbar:** `/de/kollektion?kategorie=pflege` zeigt „0 Stücke“ mit eigenem Canonical.
6. **Produktbild als `og:image` mit falschen Maßen** (Hochformat-WebP, deklariert 1200 × 630): schlechte Vorschau in WhatsApp, dem wichtigsten Kanal der Kundinnen.
7. **Startadresse `/` → `/en` für jeden Crawler**, `x-default` zeigt aber auf `/de`.

**Fehlt (belegt):**

- Händlerdaten ohne **Versand und Rückgabe**; kein `WebSite`-Datensatz (Name der Website); „Über Andréia“ ohne Daten zur Person.
- **Suchbegriffe der Kundinnen fehlen im Text:** „Haarverlängerung“ 0-mal, „Haarverdichtung“ 0-mal (de); „mega hair“ 0-mal, „tic tac“ 0-mal (pt-BR); „lace front“ 0-mal (en).
- **Kein Einstieg für „Was ist …?“:** Die sieben Techniken haben keine eigene Adresse; es gibt keine Fragen-Seite.
- 46 von 78 **Titeln** über 60 Zeichen, 51 von 78 **Beschreibungen** über 160 Zeichen, drei doppelte Titel.
- **Am Handy zeigt der erste Bildschirm der Produktseite weder Namen noch Preis** (Name bei 850 px, Preis bei 1 026 px, Kaufknopf bei 1 770 px auf 844 px Höhe). Auf der Kollektion sind 94 % des Textes kleiner als 16 px.
- Kein Google-Unternehmensprofil und keine Search Console erkennbar (nur die Inhaberin kann das klären).

**Die fünf wirksamsten Schritte:** (1) alte Domain dauerhaft umleiten und in der Search Console als Adressänderung melden, (2) Händlerdaten mit Versand und Rückgabe vervollständigen, (3) Ratgeber mit einer Adresse je Technik und einer Fragen-Seite, Antwort im ersten Satz, (4) Titel, Beschreibungen und Suchbegriffe je Sprache, (5) Google-Unternehmensprofil und echte Kundenstimmen dort.

## 2. Maßnahmen, nach Wirkung und Aufwand geordnet

Übersicht (Wirkung: ●●● hoch, ●● mittel, ● klein · Aufwand: S unter 1 Std., M halber Tag, L mehr):

| Nr. | Maßnahme | Wirkung | Aufwand | Stand der Belege |
| --- | --- | --- | --- | --- |
| M1 | Kategorie- und Filteradressen widerspruchsfrei | ●● | S | belegt (Google: hreflang, Facetten) |
| M2 | Manifest, Favicon, `robots.txt` | ● | S | belegt (Google: Favicon-Formate) |
| M3 | `llms.txt` aus dem Katalog erzeugen | ● | S | Nutzen nicht belegt, falsche Datei schadet |
| M4 | Titel, Beschreibungen, Suchbegriffe je Sprache | ●●● | M | gängige Praxis; Begriffe belegt |
| M5 | Alte Domain und ausgeblendete Stücke weiterleiten | ●●● | S (Code) + Inhaberin | belegt (Google: Umzug) |
| M6 | `x-default` und Startadresse einheitlich | ● | S | gängige Praxis |
| M7 | Unternehmen, Website, Rückgabe, Versand als Daten | ●●● | M | belegt (Google) |
| M8 | Produktdaten vollständig | ●●● | M | belegt (Google: Händlereinträge) |
| M9 | „Über Andréia“: Person und Seite als Daten | ●● | S | gängige Praxis (E-E-A-T) |
| M10 | Sitemap: Bilder, neue Seiten | ● | S | belegt (Google: Sitemaps) |
| M11 | Vorschaubilder für WhatsApp, Instagram, iMessage | ●● | M | gängige Praxis |
| M12 | Ratgeber: Glossar und eine Seite je Technik | ●●● | L | belegt (Microsoft, Bing); Google: „eigene Inhalte, klare Struktur“ |
| M13 | Fragen-Seite | ●● | M | wie M12 |
| M14 | Alt-Texte der Startseite | ● | S | belegt (Google Bilder) |
| M15 | IndexNow für Bing, Copilot und Partner | ●● | S | belegt (Bing) |
| M16 | Prüfskript und Tests | – | M | Abnahme für alles |

### Paket A: Fehler beheben

#### M1 · Kategorie- und Filteradressen widerspruchsfrei

**Ziel:** Jede Kategorie hat genau eine indexierbare Adresse mit passendem hreflang-Satz; Filter und leere Kategorien senden ein einziges, klares Signal.

**Umsetzung** (`src/app/[locale]/kollektion/page.tsx`, nur `generateMetadata`; `src/lib/seo.ts` bleibt wie es ist, `alternates()` kommt mit Parametern im Pfad bereits zurecht):

1. Pfad mit Parameter an `pageMetadata` geben und die nachträgliche Canonical-Zeile streichen:
   ```ts
   const path = category ? `/kollektion?kategorie=${category}` : "/kollektion";
   const meta = pageMetadata({ description, locale: locale as Locale, path, title });
   ```
   Ergebnis: Canonical, alle fünf hreflang-Einträge und `og:url` tragen denselben Parameter (wie die Sitemap).
2. Leere Kategorie (`!products.some((p) => p.category === category)`, heute `pflege`): `meta.robots = { follow: true, index: false }` und `meta.alternates = undefined`.
3. Gefilterte Ansicht (`methode`, `farbe`, `laenge`): `meta.robots = { follow: true, index: false }` **und** `meta.alternates = undefined`. Begründung: „nicht indexieren“ und „Canonical auf eine andere Seite“ zugleich sind zwei widersprüchliche Wünsche; bei wenigen Dutzend Filteradressen ist `noindex, follow` das eindeutige Signal.
4. `?sortierung=` und unbekannte Parameter bleiben wie heute (Canonical auf die Adresse ohne sie).
5. Titel und Beschreibung aus den neuen Schlüsseln von M4 (`collection.metaTitle`, `categories.<id>.metaTitle` …).

**Risiken:** Strang G arbeitet in derselben Datei. Nur die Funktion `generateMetadata` ändern, vorher `git log -1 -- src/app/[locale]/kollektion/page.tsx` prüfen; bei Konflikt gilt G, die fünf Zeilen danach neu einsetzen.

**Abnahme:**
- `curl -s "localhost:PORT/de/kollektion?kategorie=extensions"`: Canonical, `hreflang="en"` und `og:url` enden jeweils auf `?kategorie=extensions`.
- `…?kategorie=pflege` und `…?kategorie=extensions&methode=clip`: `<meta name="robots" content="noindex, follow">`, kein `rel="canonical"`, kein `hreflang`.
- `scripts/seo-check.mjs` (M16) prüft beide Fälle.

#### M2 · Manifest, Favicon, `robots.txt`

**Ziel:** Keine toten Verweise im `<head>`; ein Favicon, das Google anzeigen kann.

**Umsetzung:**

1. `src/proxy.ts`, Matcher: die Manifest-Datei ausnehmen.
   ```ts
   source: "/((?!_next/|assets/|api/|manifest\\.webmanifest$|.*\\.[a-zA-Z0-9]{2,5}$).*)",
   ```
2. `src/app/manifest.ts`: `description: "Echthaar-Extensions, Topper, Perücken und Haarsysteme aus dem Atelier in Iserlohn."` (Extensions fehlen heute). Rest bleibt.
3. `src/app/favicon.ico` anlegen (Next bindet die Datei von selbst ein). Erzeugen aus dem vorhandenen Zeichen, kein neues Motiv:
   ```bash
   python3 -c "from PIL import Image; Image.open('public/icon-192.png').save('src/app/favicon.ico', sizes=[(16,16),(32,32),(48,48)])"
   ```
   Hintergrund: Google nennt als Favicon-Formate BMP, GIF, ICO, PNG, JPEG, PPM, TIFF; SVG steht nicht in der Liste. `icon.svg` bleibt für Browser.
4. `src/app/robots.ts`: die Zeile `host: base` streichen (kein Standard, nur Yandex kannte sie). Die Regeln bleiben eine einzige Gruppe für `*`; **keine** eigenen Gruppen für KI-Crawler anlegen (eine eigene Gruppe würde für diesen Crawler die `*`-Gruppe samt der Sperre von Warenkorb und Kasse aufheben). Alle Such- und KI-Crawler bleiben erlaubt (Entscheidung und Alternativen in Abschnitt 5 und 8).

**Risiken:** keine. `favicon.ico` darf nicht zusätzlich unter `public/` liegen (doppelte Route).

**Abnahme:** `curl -sI localhost:PORT/manifest.webmanifest` → 200, `application/manifest+json`; `curl -sI localhost:PORT/favicon.ico` → 200, `image/x-icon`; `curl -s localhost:PORT/robots.txt` ohne `Host:`.

#### M3 · `llms.txt` aus dem Katalog erzeugen

**Ziel:** Die Datei stimmt immer (Name, Domain, Sprachen, Sortiment) oder es gibt sie nicht. Erwartung ehrlich: Google ignoriert die Datei ausdrücklich; kein Anbieter bestätigt, sie zu lesen. Sie kostet aber fast nichts, und einzelne Agenten rufen sie auf Wunsch ab.

**Umsetzung:**

1. `public/llms.txt` löschen.
2. Neue Route `src/app/llms.txt/route.ts` (`export const dynamic = "force-static"`; `GET` liefert `text/plain; charset=utf-8`). Inhalt aus `company`, `products`, `VISIBLE_CATEGORY_IDS`, `SHIPPING_ZONES`, `deliveryParams()` und den deutschen Texten (`src/messages/de.json` direkt importieren). Aufbau nach llmstxt.org (H1, Zitat, H2-Abschnitte mit Linklisten), alle Links absolut über `siteUrl()`:

   ```markdown
   # Andréia's Fashion Hair

   > HaarManufaktur in Iserlohn (Deutschland): Echthaar-Extensions in sieben Techniken, Topper, Front-Lace-Perücken, Pony-Haarteile und Haarsysteme für Männer. Handgefertigt von Andréia Pereira Da Costa. Jedes Haarteil gibt es einmal, Extensions in Packungen. Sprachen: Deutsch (rechtlich maßgeblich), Englisch, Spanisch, Portugiesisch.

   ## Sortiment
   - [Extensions: sieben Techniken im Vergleich](https://andreasfashionhair.com/de/extensions)
   - [Extensions](https://andreasfashionhair.com/de/kollektion?kategorie=extensions): 13 Packungen, 54,00 € bis 390,00 €
   - [Topper](https://andreasfashionhair.com/de/kollektion?kategorie=topper): …
   (je sichtbare Kategorie eine Zeile: Anzahl und Preisspanne aus dem Katalog)

   ## Ratgeber
   - [Was ist ein Genius Weft?](https://andreasfashionhair.com/de/ratgeber/genius-weft): <Antwortsatz aus guide.methods.genius.answer>
   (alle Ratgeberseiten aus M12, dazu die Fragen-Seite aus M13)

   ## Bestellen
   - [Versand und Zahlung](…/de/versand-und-zahlung): Deutschland 6,00 €, ab 150,00 € Warenwert kostenlos; EU 15,00 €; Versand mit DHL; ab Lager 2 bis 5 Werktage; Maßanfertigung 15 bis 20 Werktage
   - [Widerrufsbelehrung](…/de/widerruf): 14 Tage ab Erhalt der Ware; Maßanfertigungen ausgenommen
   - Bezahlung: PayPal oder Überweisung, auf Wunsch erst nach persönlicher Bestätigung. Kleinunternehmerin nach § 19 UStG, es wird keine Umsatzsteuer berechnet.

   ## Kontakt
   - [Kontakt](…/de/kontakt): Flehmestr. 2, 58642 Iserlohn, +49 176 23681585, andreasfashionhair5@gmail.com
   - [Über Andréia](…/de/ueber-andrea)
   - [Maßanfertigung anfragen](…/de/massanfertigung)

   ## Andere Sprachen
   - [English](https://andreasfashionhair.com/en) · [Español](https://andreasfashionhair.com/es) · [Português](https://andreasfashionhair.com/pt)
   ```
   Zahlen (Anzahl, Preise, Versand, Fristen) werden berechnet, nie getippt. Der Abschnitt „Ratgeber“ entsteht erst mit M12/M13 und fehlt bis dahin.
3. `llms-full.txt` und Markdown-Kopien der Seiten: nicht anlegen (Abschnitt 5).

**Risiken:** Ein Ordner namens `llms.txt` unter `src/app` ist erlaubt; der Matcher in `src/proxy.ts` lässt `.txt` schon durch.

**Abnahme:** `curl -s localhost:PORT/llms.txt`: kein „andreasfashionhair.de“, kein „Andrea's“; jede verlinkte Adresse liefert lokal 200 (`seo-check.mjs` folgt den Links). Unit-Test `tests/unit/llms.test.ts`: Textbaustein enthält jede sichtbare Kategorie und nur Adressen unter `siteUrl()`.

#### M4 · Titel, Beschreibungen und Suchbegriffe je Sprache

**Ziel:** Der Treffer in der Suche beantwortet schon drei der vier Fragen aus `besucher.md` (Ist das für mich? Was kostet es? Woher kommt es?) und enthält die Wörter, die Kundinnen wirklich tippen. Kein Titel doppelt, keine abgeschnittene Beschreibung.

**Belege für die Begriffe:**
- **Deutsch:** „Haarverlängerung“ und „Haarverdichtung“ kommen in allen Texten 0-mal vor, obwohl sie die deutschen Wörter für das sind, was Extensions tun (mehr Länge, mehr Fülle). „Haartopper“ 0-mal.
- **Portugiesisch (Brasilien):** Extensions heißen dort im Handel „mega hair“ („mega hair de fita adesiva“, „mega hair de queratina“, Clip-in = „tic tac“; Mercado Livre, Magazine Luiza). Auf der Seite: „mega hair“ 0-mal, „tic tac“ 0-mal.
- **Spanisch:** „extensiones de clip“, „extensiones adhesivas“, „extensiones de queratina“, „cortina“ sind die üblichen Namen; für Haarsysteme „prótesis capilar“ (auf der Seite 2-mal, „sistema capilar“ 11-mal).
- **Englisch:** „lace front wig“ 0-mal (nur „front lace“), „thinning hair“ 0-mal.
- Suchvolumen wurde **nicht** gemessen (kein Keyword-Werkzeug angebunden). Die Wirkung zeigt die Search Console nach vier bis sechs Wochen (Abschnitt 4).

**Umsetzung:**

1. **Regel für die Länge** in `pageMetadata()` (`src/lib/seo.ts`): Passt „Titel | Andréia's Fashion Hair“ nicht in 60 Zeichen, steht der Titel ohne Markenzusatz (Google zeigt den Namen der Website ohnehin eigens an):
   ```ts
   const withBrand = `${input.title} | ${company.brandName}`;
   const title = input.title && withBrand.length > 60 ? { absolute: input.title } : input.title;
   ```
   `openGraph.title` bleibt der reine Titel.
2. **Produkttitel und -beschreibung** als reine Funktionen in `src/lib/seo.ts` (mit Tests):
   ```ts
   /** „Name, Untertitel“; bei gleichem Namen und Untertitel eines anderen sichtbaren Stücks mit Nummer. */
   export function productTitle(product: Product, text: ProductText, numbered: (title: string, id: number) => string): string
   /** Ganze Sätze bis `max` Zeichen; passt schon der erste nicht, am Wortende kürzen und „…“ anhängen. */
   export function clip(text: string, max = 155): string
   ```
   In `generateMetadata` der Produktseite: `title = productTitle(…)`, `description = clip(\`${clip(text.description, 100)} ${offerLine}\`, 160)` mit `offerLine` aus den Schlüsseln unten (Preis über `formatPrice`, serverseitig aus dem Katalog). Verkauft (`product.sold`): `product.metaSold` statt der Angebotszeile.
3. **Neue und geänderte Schlüssel (Deutsch fertig):**

   | Schlüssel | Deutsch |
   | --- | --- |
   | `meta.defaultTitle` | Andréia's Fashion Hair \| Echthaar-Extensions, Topper, Perücken |
   | `meta.defaultDescription` | Echthaar-Extensions zur Haarverlängerung, Topper, Perücken und Haarsysteme aus dem Atelier in Iserlohn. Handgefertigt, persönlich beraten, Versand mit DHL. |
   | `ext.metaTitle` | Echthaar-Extensions: Haarverlängerung und Haarverdichtung |
   | `ext.metaDescription` | Echthaar-Extensions für mehr Länge und Fülle: Clip-in, Tressen, Tapes und Bondings. Packungen ab {from}, jeder Farbton auf Anfrage, Beratung per Foto. |
   | `collection.metaTitle` | Extensions, Topper und Perücken aus Echthaar |
   | `collection.metaDescription` | Alle Stücke aus dem Atelier in Iserlohn: Echthaar-Extensions, Topper, Perücken, Pony und Haarsysteme. Jedes Haarteil gibt es einmal, Extensions in Packungen. |
   | `categories.extensions.metaTitle` | Echthaar-Extensions kaufen |
   | `categories.extensions.metaDescription` | Echthaar-Extensions zur Haarverlängerung und Haarverdichtung, direkt bestellbar: Clip-in, Tressen und Tapes ab {from}. Farbberatung per Foto, Versand mit DHL. |
   | `categories.topper.metaTitle` | Haartopper aus Echthaar |
   | `categories.topper.metaDescription` | Haartopper aus Echthaar für mehr Fülle an Scheitel und Oberkopf. Jedes Stück gibt es einmal, von Hand gefertigt in Iserlohn. Farbberatung per Foto. |
   | `categories.peruecken.metaTitle` | Front-Lace-Perücken aus Echthaar |
   | `categories.peruecken.metaDescription` | Front-Lace-Perücken aus Echthaar für den ganzen Kopf, von Hand gefertigt in Iserlohn. Jede Perücke gibt es einmal. Persönliche Beratung zu Farbe und Sitz. |
   | `categories.pony.metaTitle` | Pony-Haarteile aus Echthaar |
   | `categories.pony.metaDescription` | Vorhangpony (Curtain Bangs) und Topper Pony aus Echthaar: Stirn und Ansatz gefüllt, ohne eigenes Haar zu schneiden. Jedes Stück gibt es einmal. |
   | `categories.maenner.metaTitle` | Haarsysteme für Männer aus Echthaar |
   | `categories.maenner.metaDescription` | Haarsysteme und Haarprothesen für Männer aus Echthaar, lagernd oder nach Maß gefertigt. Persönliche Beratung zu Farbe, Dichte und Sitz. |
   | `categories.pflege.metaTitle` | Pflege und Befestigung |
   | `categories.pflege.metaDescription` | Kleber, Tapes und Lösungsmittel, die wir im Atelier selbst verwenden. |
   | `about.metaTitle` | Über Andréia Pereira Da Costa |
   | `about.metaDescription` | Andréia arbeitet seit ihrem 19. Lebensjahr mit Haar, zuerst in Rio de Janeiro. Heute fertigt sie in Iserlohn Extensions, Topper und Perücken aus Echthaar. |
   | `product.metaOffer` | {price}. Versand mit {carrier}, gesetzliches Widerrufsrecht 14 Tage. |
   | `product.metaOfferCustom` | {price}. Maßanfertigung in {mFrom} bis {mTo} Werktagen. |
   | `product.metaSold` | Dieses Einzelstück ist vergeben. Ein ähnliches Stück entsteht auf Wunsch nach Maß. |
   | `product.titleNumbered` | {title} (Nr. {id}) |

   Längen geprüft: alle Titel passen mit Markenzusatz in 60 Zeichen oder stehen nach Regel 1 ohne ihn; alle Beschreibungen haben höchstens 159 Zeichen. Ausnahme mit Absicht: `meta.defaultTitle` hat 62 Zeichen (die Startseite nennt Marke und die drei wichtigsten Begriffe).

   `{from}` ist der niedrigste Preis der nicht verkauften Extensions-Packungen (`formatPrice`), berechnet in `generateMetadata` der Extensions-Seite und der Kollektion. Kategorien mit Einzelstücken nennen bewusst keine Zahl (ein verkauftes Stück würde sie falsch machen).
4. **Hinweise für en, es, pt** (gleiche Aussage, jeweils höchstens 60 bzw. 155 Zeichen):
   - **en:** „Human hair extensions“, „hair toppers for thinning hair“, „lace front wigs“ (zusätzlich zu „front lace“), „hair systems for men“. `ext.metaTitle`: „Human hair extensions: clip-in, wefts, tape-in“.
   - **es:** „Extensiones de cabello natural“; in `ext.metaDescription` die üblichen Namen „de clip, adhesivas, cortina y queratina“; `categories.maenner.*`: „prótesis capilar“ neben „sistema capilar“.
   - **pt:** „mega hair“ einmal je Titel oder Beschreibung der Extensions-Seiten als Zusatz, z. B. `ext.metaTitle`: „Extensões de cabelo humano (mega hair): sete técnicas“, `categories.extensions.metaTitle`: „Mega hair de cabelo humano: extensões para comprar“; in `ext.metaDescription` „tic tac (clip-in), fita adesiva e queratina“. Navigation und Fließtext bleiben bei „extensões“. Im Glossar `docs/arbeitsnotizen/i18n-pt-glossar.md` die Zeile ergänzen: „Suchbegriff: ‚mega hair' als Zusatz in Titeln, Beschreibungen und im Ratgeber; ‚tic tac' als Zusatz zu Clip-in.“
5. `ext.metaDescription` erhält den neuen Platzhalter `{from}` in allen vier Sprachen (der i18n-Test prüft gleiche Platzhalter).

**Risiken:** „gesetzliches Widerrufsrecht“ ist bewusst als gesetzlich benannt (keine Werbung mit Selbstverständlichkeiten); `legal-compliance` kurz gegenlesen lassen. „kaufen“ nur im Titel der Extensions-Kategorie, sonst nirgends (Ton).

**Abnahme:** `tests/unit/seo.test.ts`: `clip()` schneidet nie mitten im Wort und nie über `max`; `productTitle()` liefert für 416/186, 200/17, 63/53 verschiedene Titel; kein Titel und keine Beschreibung der 60 Produkte doppelt (über alle vier Sprachen). `seo-check.mjs`: jede Beschreibung 70–160 Zeichen (Rechtstexte ausgenommen), kein doppelter Titel in der Sitemap.

#### M5 · Alte Domain und ausgeblendete Stücke weiterleiten

**Ziel:** Alles, was die alte Adresse an Bekanntheit und Verweisen hat, kommt bei der neuen an; kein Stück endet in einer Sackgasse.

**Umsetzung (Code):**

1. `next.config.ts`, `domainRedirects()`: Hostliste erweitern, damit die Regel greift, sobald die Domains am Projekt hängen:
   ```ts
   const OLD_HOSTS = ["andreas-fashion-hair.vercel.app", "andreasfashionhair.de", "www.andreasfashionhair.de"];
   return OLD_HOSTS.map((value) => ({ source: "/:path*", has: [{ type: "host" as const, value }], destination: `${site}/:path*`, permanent: true }));
   ```
   Alte Pfade (`/products`, `/product/…`) landen dann über die bestehenden Regeln in zwei Schritten auf der richtigen neuen Seite.
2. `src/lib/legacy-redirects.ts`: neue Funktion `retiredProductRedirects()` für Stücke mit `hidden: true` im Katalog (heute vier): `/:locale(de|en|es|pt)/produkt/<slug>` → `/:locale/kollektion?kategorie=<kategorie>`, falls die Kategorie noch sichtbare Stücke hat, sonst `/:locale/kollektion`; dauerhaft. In `legacyRedirects()` anhängen. Test in `tests/unit/redirects.test.ts`: jedes ausgeblendete Stück hat genau eine Regel, kein sichtbares Stück ist betroffen.

**Umsetzung (Inhaberin und Hauptsitzung, Anleitung in Abschnitt 4.1):** `.de`-Domain an das neue Vercel-Projekt hängen oder beim alten Projekt auf `.com` umleiten; in der Search Console die Adressänderung melden; Links in Instagram, Facebook, WhatsApp-Profil und Visitenkarte auf `.com` ändern.

**Risiken:** Solange die alte Domain nicht umgestellt ist, ändert der Code nichts. Der alte Shop nimmt bis dahin weiter Bestellungen an (Rückfrage 1 in Abschnitt 8).

**Abnahme:** nach der Umstellung `curl -sI https://www.andreasfashionhair.de/products` → 308 auf `https://andreasfashionhair.com/products` → 308 auf `/de/kollektion`. Lokal: Test der Weiterleitungsliste.

#### M6 · `x-default` und Startadresse einheitlich

**Ziel:** Wer keine der vier Sprachen spricht, landet in der Suche wie beim direkten Aufruf auf Englisch; Crawler sehen dasselbe.

**Umsetzung:** In `alternates()` (`src/lib/seo.ts`) und in `src/app/sitemap.ts` zeigt `x-default` auf `FALLBACK_LOCALE` (`en`) statt auf `DEFAULT_LOCALE`. Das entspricht dem, was `src/proxy.ts` heute schon tut (unbekannte Sprache → `/en`). Deutschsprachige erreicht weiter der Eintrag `hreflang="de"`. `src/proxy.ts` bleibt unverändert.

**Risiken:** klein. `x-default` wirkt nur für Suchende ohne passende Sprache. Deutsch bleibt rechtlich maßgeblich (steht in den Rechtstexten, nicht im hreflang).

**Abnahme:** `curl -s localhost:PORT/de | grep x-default` → `…/en`; Sitemap ebenso; `tests/unit/seo.test.ts`: `alternates("de", "/kontakt").languages["x-default"] === "/en/kontakt"`.

### Paket B: Strukturierte Daten

Grundsätze für alle Datensätze:

- Alle Bausteine entstehen als **reine Funktionen in `src/lib/jsonld.ts`** (keine Übersetzungsaufrufe darin; sichtbare Texte kommen als Parameter aus der Seite). Die Seiten binden nur `<JsonLd data={…} />` ein. So sind die Funktionen in `tests/unit/jsonld.test.ts` prüfbar.
- **Nur Werte aus dem Repo:** `src/config/company.ts`, `src/config/shipping.ts`, `src/data/catalog.json`, `src/messages/**`. Was dort `null` ist, fehlt im Datensatz (kein Platzhalter).
- **Daten und sichtbarer Text stimmen überein** (Googles Bedingung für KI-Antworten und Händlereinträge). Jeder Wert unten steht schon sichtbar auf der Seite.
- Feste Kennungen, über alle Sprachen gleich: `…/#business` (Unternehmen), `…/#website` (Website), `…/#andreia` (Inhaberin). Sprache der Seite als BCP-47 aus `LOCALE_TAGS` (`de-DE`, `en-GB`, `es-ES`, `pt-BR`).
- **Keine** `aggregateRating`, **keine** `review`, kein `priceValidUntil`, kein `VideoObject` (Begründung in Abschnitt 5).

#### M7 · Unternehmen, Website, Rückgabe und Versand als Daten

**Ziel:** Google, Bing und Antwortmaschinen erkennen ein einziges Unternehmen mit Namen, Ort, Inhaberin, Öffnungszeiten, Rückgabe- und Versandregeln. Google empfiehlt dafür `OnlineStore` (Shop) und den genauesten Untertyp von `LocalBusiness` (Atelier vor Ort); die Regeln für Rückgabe und Versand gehören je auf **eine** Seite, die sie beschreibt.

**Umsetzung in `src/lib/jsonld.ts`:**

1. `organizationJsonLd(input: { description: string; slogan: string; priceRange: string | null; aboutUrl: string })` ersetzt die heutige Funktion (Aufrufe in `src/app/[locale]/page.tsx` und `kontakt/page.tsx` anpassen; `description` = `t("footer.claim")`, `slogan` = `t("meta.claim")`, `priceRange` = kleinster bis größter Preis der sichtbaren Stücke über `formatPrice`, `aboutUrl` = `${siteUrl()}/${locale}/ueber-andrea`). Änderungen gegenüber heute: Typ `["OnlineStore", "Store"]`; `url` ist die Startadresse ohne Sprache; `logo` ist `/icon-512.png` (PNG, 512 × 512); `inLanguage` entfällt (an diesem Typ ungültig); `sameAs` ohne WhatsApp und ohne `facebook.com/share/…`; neu `alternateName`, `description`, `priceRange`, `currenciesAccepted`, `founder`, `contactPoint`.

   Vollständiges Beispiel (Deutsch, echte Werte):
   ```json
   {
     "@context": "https://schema.org",
     "@type": ["OnlineStore", "Store"],
     "@id": "https://andreasfashionhair.com/#business",
     "name": "Andréia's Fashion Hair",
     "alternateName": "Andrea's Fashion Hair",
     "url": "https://andreasfashionhair.com/",
     "description": "Echthaar-Extensions, Perücken und Topper aus dem Atelier von Andréia in Iserlohn. Auf Wunsch nach Maß gefertigt.",
     "slogan": "HaarManufaktur",
     "logo": "https://andreasfashionhair.com/icon-512.png",
     "image": "https://andreasfashionhair.com/og.png",
     "email": "andreasfashionhair5@gmail.com",
     "telephone": "+49 176 23681585",
     "address": {
       "@type": "PostalAddress",
       "streetAddress": "Flehmestr. 2",
       "postalCode": "58642",
       "addressLocality": "Iserlohn",
       "addressCountry": "DE"
     },
     "openingHoursSpecification": [
       { "@type": "OpeningHoursSpecification", "dayOfWeek": ["https://schema.org/Monday", "https://schema.org/Tuesday", "https://schema.org/Wednesday", "https://schema.org/Thursday", "https://schema.org/Friday"], "opens": "10:00", "closes": "19:00" },
       { "@type": "OpeningHoursSpecification", "dayOfWeek": ["https://schema.org/Saturday"], "opens": "10:00", "closes": "14:00" }
     ],
     "priceRange": "54,00 €–943,00 €",
     "currenciesAccepted": "EUR",
     "founder": {
       "@type": "Person",
       "@id": "https://andreasfashionhair.com/#andreia",
       "name": "Andréia Pereira Da Costa",
       "url": "https://andreasfashionhair.com/de/ueber-andrea"
     },
     "contactPoint": {
       "@type": "ContactPoint",
       "contactType": "customer service",
       "telephone": "+49 176 23681585",
       "email": "andreasfashionhair5@gmail.com",
       "availableLanguage": ["de", "pt"]
     },
     "sameAs": ["https://www.instagram.com/andreasfashionhair/"]
   }
   ```
   Herkunft der Werte: `alternateName` ist die frühere Schreibweise der alten Seite (Titel „Home - Andrea's Fashion Hair“, live geprüft) und verbindet beide Namen zu einem Unternehmen. Der Name der Inhaberin mit Akzent steht so sichtbar in `about.lead`; als Konstante `FOUNDER_NAME` in `jsonld.ts` führen. `availableLanguage`: Deutsch und Portugiesisch laut `docs/ANDREA-GESCHICHTE.md` (Rückfrage 6 klärt weitere Sprachen). `priceRange` wird berechnet. **Bewusst nicht enthalten**, weil im Repo nicht belegt: `geo` (Koordinaten), `foundingDate`, `vatID`, `addressRegion`, Facebook-Profil (Rückfragen 3–5).
2. `websiteJsonLd()`: nur auf den vier Startseiten (`src/app/[locale]/page.tsx`), überall identisch. Google liest den Namen der Website von der Startadresse; weil `/` weiterleitet, zählt das Ziel der Weiterleitung, also jede Sprach-Startseite.
   ```json
   {
     "@context": "https://schema.org",
     "@type": "WebSite",
     "@id": "https://andreasfashionhair.com/#website",
     "url": "https://andreasfashionhair.com/",
     "name": "Andréia's Fashion Hair",
     "alternateName": ["Andrea's Fashion Hair", "andreasfashionhair.com"],
     "inLanguage": ["de-DE", "en-GB", "es-ES", "pt-BR"],
     "publisher": { "@id": "https://andreasfashionhair.com/#business" }
   }
   ```
   Kein `potentialAction`/`SearchAction`: Das Suchfeld in den Suchergebnissen hat Google 2024 abgeschafft, und die Seite hat keine Suche.
3. `returnPolicyJsonLd(locale)` liefert den Knoten `MerchantReturnPolicy`; `returnPolicyPageJsonLd(locale)` hängt ihn an einen kurzen Unternehmensknoten. Einbindung nur in `src/app/[locale]/widerruf/page.tsx`:
   ```json
   {
     "@context": "https://schema.org",
     "@type": ["OnlineStore", "Store"],
     "@id": "https://andreasfashionhair.com/#business",
     "name": "Andréia's Fashion Hair",
     "url": "https://andreasfashionhair.com/",
     "hasMerchantReturnPolicy": {
       "@type": "MerchantReturnPolicy",
       "applicableCountry": ["DE", "AT", "BE", "BG", "CY", "CZ", "DK", "EE", "ES", "FI", "FR", "GR", "HR", "HU", "IE", "IT", "LT", "LU", "LV", "MT", "NL", "PL", "PT", "RO", "SE", "SI", "SK"],
       "returnPolicyCountry": "DE",
       "returnPolicyCategory": "https://schema.org/MerchantReturnFiniteReturnWindow",
       "merchantReturnDays": 14,
       "returnMethod": "https://schema.org/ReturnByMail",
       "returnFees": "https://schema.org/ReturnFeesCustomerResponsibility",
       "merchantReturnLink": "https://andreasfashionhair.com/de/widerruf"
     }
   }
   ```
   Quellen der Werte: `applicableCountry` = `ORDER_COUNTRIES` aus `src/config/shipping.ts`; `returnPolicyCountry` = `company.address.countryCode`; 14 Tage = gesetzliche Widerrufsfrist laut Widerrufsbelehrung; `returnFees` aus `company.returnCosts` (`"customer"` → `ReturnFeesCustomerResponsibility`, `"merchant"` → `FreeReturn`, `null` → Eigenschaft weglassen). `returnShippingFeesAmount` darf bei dieser Angabe nicht gesetzt sein.
4. `shippingServiceJsonLd(input: { name: string })` (`name` = `t("footer.shippedWith", { carrier })`), ebenfalls an einem kurzen Unternehmensknoten, nur in `src/app/[locale]/versand-und-zahlung/page.tsx`. Die Bedingungen werden aus `SHIPPING_ZONES`, `EU_COUNTRIES` und `DELIVERY_DAYS_IN_STOCK` gebaut:
   ```json
   {
     "@context": "https://schema.org",
     "@type": ["OnlineStore", "Store"],
     "@id": "https://andreasfashionhair.com/#business",
     "name": "Andréia's Fashion Hair",
     "url": "https://andreasfashionhair.com/",
     "hasShippingService": {
       "@type": "ShippingService",
       "name": "Versand mit DHL",
       "fulfillmentType": "https://schema.org/FulfillmentTypeDelivery",
       "shippingConditions": [
         {
           "@type": "ShippingConditions",
           "shippingDestination": { "@type": "DefinedRegion", "addressCountry": "DE" },
           "orderValue": { "@type": "MonetaryAmount", "minValue": 0, "maxValue": 149.99, "currency": "EUR" },
           "shippingRate": { "@type": "MonetaryAmount", "value": 6.00, "currency": "EUR" },
           "transitTime": { "@type": "ServicePeriod", "duration": { "@type": "QuantitativeValue", "minValue": 2, "maxValue": 5, "unitCode": "DAY" } }
         },
         {
           "@type": "ShippingConditions",
           "shippingDestination": { "@type": "DefinedRegion", "addressCountry": "DE" },
           "orderValue": { "@type": "MonetaryAmount", "minValue": 150, "currency": "EUR" },
           "shippingRate": { "@type": "MonetaryAmount", "value": 0, "currency": "EUR" },
           "transitTime": { "@type": "ServicePeriod", "duration": { "@type": "QuantitativeValue", "minValue": 2, "maxValue": 5, "unitCode": "DAY" } }
         },
         {
           "@type": "ShippingConditions",
           "shippingDestination": [
             { "@type": "DefinedRegion", "addressCountry": "AT" },
             { "@type": "DefinedRegion", "addressCountry": "BE" }
           ],
           "shippingRate": { "@type": "MonetaryAmount", "value": 15.00, "currency": "EUR" }
         }
       ]
     }
   }
   ```
   (Im dritten Block stehen alle 26 Länder aus `EU_COUNTRIES`; das Beispiel kürzt.) **Lieferzeit:** Die Seite verspricht nur die Gesamtzeit „2 bis 5 Werktage“ innerhalb Deutschlands und nennt die Lieferzeit ins Ausland erst vor Vertragsschluss. Deshalb steht die Gesamtzeit vollständig in `transitTime`, `handlingTime` entfällt, und die EU-Bedingung hat keine Zeit. Das als Kommentar im Code festhalten. Länder außerhalb der EU (Versand auf Anfrage) stehen nicht im Datensatz.

**Risiken:** `OnlineStore` zusammen mit `Store` ist gültig, der Test für Rich-Suchergebnisse zeigt bei Unternehmensdaten keine Vorschau (normal). Ändert sich der Versandpreis in `shipping.ts`, ändern sich die Daten mit (kein zweiter Ort zu pflegen).

**Abnahme:** `tests/unit/jsonld.test.ts`: `JSON.parse(JSON.stringify(…))` gelingt; `@id` endet auf `/#business`; `sameAs` enthält weder `wa.me` noch `/share/`; Rückgabe: 27 Länder, 14 Tage; Versand: genau zwei Bedingungen für `DE` mit lückenlosen Wertgrenzen (0–149,99 und ab 150), EU-Block mit 26 Ländern und 15,00; kein Wert `null` oder `undefined`. `seo-check.mjs`: Startseite hat `WebSite` und Unternehmen, `/widerruf` hat `hasMerchantReturnPolicy`, `/versand-und-zahlung` hat `hasShippingService`. Nach dem Livegang: Rich-Results-Test und Schema-Validator (Abschnitt 4.2).

#### M8 · Produktdaten vollständig

**Ziel:** Jede Produktseite trägt alles, was Google für Händlereinträge empfiehlt, und ist für Antwortmaschinen für sich allein verständlich: was es ist, was es kostet, wie es geliefert wird, ob man es zurückgeben kann.

**Umsetzung:**

1. Neue Funktion in `src/lib/jsonld.ts`; der Block `productJson` in `src/app/[locale]/produkt/[slug]/page.tsx` wird durch den Aufruf ersetzt (nur die JSON-LD-Einbindung ändert sich):
   ```ts
   export function productJsonLd(input: {
     product: Product; text: ProductText; locale: Locale; images: string[]; isSold: boolean;
     labels: { category: string; hair: string; length: string; base: string; texture: string };
   }): object
   ```
   `labels.category` = `t("categories.<id>.label")`, `labels.hair` = neuer Schlüssel `product.schemaHair`, `labels.length`/`base`/`texture` = die Beschriftungen, die `SpecChips` schon zeigt.
2. **Lokalisierte Merkmale ohne neue Übersetzungen:** Hilfsfunktion `specValue(deSpecs, localSpecs, prefix)` liefert den Teil hinter „: “ der übersetzten Zeile, die an derselben Stelle steht wie die deutsche Zeile mit dem Präfix (`"Farbe: "`, `"Struktur: "`); bei abweichender Länge der Listen `undefined`. So stehen Farbe und Struktur in der Sprache der Seite.
3. **Verfügbarkeit** wie heute, mit einer Korrektur: Maßanfertigung ist `BackOrder` statt `PreOrder` (Google: `PreOrder` nur für noch nicht erschienene Ware; einen eigenen Wert für Maßanfertigung kennt Google nicht). Verkauft → `SoldOut`; bestätigter Bestand → `InStock`; sonst `LimitedAvailability`.
4. **Versand am Angebot** (`offerShippingJsonLd(product)`): nur Deutschland, Preis für genau dieses Stück über `shippingCents("DE", product.priceCents)` (ab 150,00 € also 0). Lagerware: `transitTime` 2–5 Tage (`DELIVERY_DAYS_IN_STOCK`). Maßanfertigung: stattdessen `handlingTime` 15–20 Tage (`MADE_TO_ORDER_DAYS`). Verkaufte Stücke: kein Versandblock.
5. **Rückgabe am Angebot:** derselbe Knoten wie in M7 (`returnPolicyJsonLd(locale)`); bei `product.madeToOrder` stattdessen `{ "@type": "MerchantReturnPolicy", "applicableCountry": […], "returnPolicyCategory": "https://schema.org/MerchantReturnNotPermitted" }` (Maßanfertigungen sind laut Widerrufsbelehrung ausgenommen).
6. **Grundpreis** bei Packungen und Sets (`unitInfo(product)` vorhanden): zusätzlich `priceSpecification` als `UnitPriceSpecification` mit Füllmenge und Bezugsgröße 1 kg, wie die Seite ihn zeigt.

   Vollständiges Beispiel, Stück 431 (Deutsch, echte Werte):
   ```json
   {
     "@context": "https://schema.org",
     "@type": "Product",
     "@id": "https://andreasfashionhair.com/de/produkt/clip-in-extensions-55-cm-kupferbraun-lockig-4-teile-431#product",
     "name": "Clip-in-Extensions 55 cm, Kupferbraun, lockig, 4 Teile",
     "description": "Clip-in-Extensions aus Echthaar in Kupferbraun, 55 cm lang. Das Set besteht aus vier Tressen mit Clips und wiegt zusammen 122 g.",
     "sku": "431",
     "category": "Extensions",
     "brand": { "@type": "Brand", "name": "Andréia's Fashion Hair" },
     "color": "Kupferbraun",
     "material": "Echthaar",
     "weight": { "@type": "QuantitativeValue", "value": 122, "unitCode": "GRM" },
     "additionalProperty": [
       { "@type": "PropertyValue", "name": "Länge", "value": 55, "unitCode": "CMT" },
       { "@type": "PropertyValue", "name": "Struktur", "value": "Lockig" }
     ],
     "image": [
       "https://andreasfashionhair.com/assets/products/431-1.webp",
       "https://andreasfashionhair.com/assets/products/431-3.webp",
       "https://andreasfashionhair.com/assets/products/431-2.webp",
       "https://andreasfashionhair.com/assets/products/431-4.webp"
     ],
     "offers": {
       "@type": "Offer",
       "url": "https://andreasfashionhair.com/de/produkt/clip-in-extensions-55-cm-kupferbraun-lockig-4-teile-431",
       "price": "390.00",
       "priceCurrency": "EUR",
       "priceSpecification": {
         "@type": "UnitPriceSpecification",
         "price": "390.00",
         "priceCurrency": "EUR",
         "referenceQuantity": {
           "@type": "QuantitativeValue",
           "value": 122,
           "unitCode": "GRM",
           "valueReference": { "@type": "QuantitativeValue", "value": 1, "unitCode": "KGM" }
         }
       },
       "availability": "https://schema.org/InStock",
       "itemCondition": "https://schema.org/NewCondition",
       "seller": { "@type": "Organization", "@id": "https://andreasfashionhair.com/#business", "name": "Andréia's Fashion Hair" },
       "shippingDetails": {
         "@type": "OfferShippingDetails",
         "shippingDestination": { "@type": "DefinedRegion", "addressCountry": "DE" },
         "shippingRate": { "@type": "MonetaryAmount", "value": "0.00", "currency": "EUR" },
         "deliveryTime": {
           "@type": "ShippingDeliveryTime",
           "transitTime": { "@type": "QuantitativeValue", "minValue": 2, "maxValue": 5, "unitCode": "DAY" }
         }
       },
       "hasMerchantReturnPolicy": {
         "@type": "MerchantReturnPolicy",
         "applicableCountry": ["DE", "AT", "BE", "BG", "CY", "CZ", "DK", "EE", "ES", "FI", "FR", "GR", "HR", "HU", "IE", "IT", "LT", "LU", "LV", "MT", "NL", "PL", "PT", "RO", "SE", "SI", "SK"],
         "returnPolicyCountry": "DE",
         "returnPolicyCategory": "https://schema.org/MerchantReturnFiniteReturnWindow",
         "merchantReturnDays": 14,
         "returnMethod": "https://schema.org/ReturnByMail",
         "returnFees": "https://schema.org/ReturnFeesCustomerResponsibility",
         "merchantReturnLink": "https://andreasfashionhair.com/de/widerruf"
       }
     }
   }
   ```
   Abweichungen bei anderen Stücken:
   - **Einzelstück 414** (Topper, 590,00 €): kein `weight`, kein `priceSpecification` (kein Grundpreis); `additionalProperty` zusätzlich `{ "name": "Basis", "value": "9 x 11 cm" }`; `color` „Blond mit Reflexen und dunklem Goldblond“; `availability` `LimitedAvailability` (Bestand nicht abgeglichen).
   - **Packung 432** (54,00 €): `shippingRate` `"6.00"` (unter 150,00 €).
   - **Maßanfertigung 238** (307,00 €): `availability` `https://schema.org/BackOrder`; `deliveryTime` mit `"handlingTime": { "@type": "QuantitativeValue", "minValue": 15, "maxValue": 20, "unitCode": "DAY" }` statt `transitTime`; Rückgabe `MerchantReturnNotPermitted`; `color`, `weight`, Länge entfallen (leer im Katalog).
   - **Verkauft:** `availability` `SoldOut`, kein `shippingDetails`.
7. **Neuer Schlüssel:** `product.schemaHair` = „Echthaar“ (en „Human hair“, es „Cabello natural“, pt „Cabelo humano“). Wird als `material` gesetzt, wenn die Kategorie nicht `pflege` ist.
8. **Brotkrumen:** unverändert (`breadcrumbJsonLd`).
9. **Fragen der Produktseite:** `faqJsonLd(objections)` zusätzlich einbinden (die Liste `objections` gibt es in der Seite schon; sie steht sichtbar im HTML). Erwartung: Google zeigt dafür seit 7.5.2026 keine eigenen Suchergebnisse mehr; der Datensatz ist nur noch eine Lesehilfe für andere Maschinen und kostet eine Zeile.

**Risiken:** Der Rich-Results-Test meldet `priceValidUntil` und `aggregateRating` als fehlende **empfohlene** Felder; das ist gewollt (Abschnitt 5). `LimitedAvailability` bei 52 von 60 Stücken bleibt ehrlich, bis die Inhaberin den Bestand bestätigt (Rückfrage 2). Händlereinträge setzen voraus, dass man auf der Seite kaufen kann (offene Kasse).

**Abnahme:** `tests/unit/jsonld.test.ts` für 431, 432, 414, 238 und ein verkauftes Stück: Pflichtfelder `name`, `image` (mindestens ein Bild), `offers.price` > 0, `priceCurrency`; `shippingRate` 0.00 bzw. 6.00; Grundpreis nur mit `unitInfo`; 238 mit `BackOrder`, `handlingTime` und `MerchantReturnNotPermitted`; in en/es/pt ist `color` nicht der deutsche Wert; kein `undefined`. `seo-check.mjs`: jede Produktadresse der Sitemap hat genau ein `Product` mit diesen Feldern. Nach dem Livegang: Rich-Results-Test für drei Adressen (Abschnitt 4.2).

#### M9 · „Über Andréia“: Person und Seite als Daten

**Ziel:** Die Inhaberin ist als Person mit Bezug zum Unternehmen erkennbar (Erfahrung aus erster Hand ist das, was Google bei Inhalten am höchsten gewichtet und was dieses Atelier von Händlern unterscheidet).

**Umsetzung:** `aboutPageJsonLd(input: { locale, url, name, description, jobTitle })` in `jsonld.ts`, Einbindung in `src/app/[locale]/ueber-andrea/page.tsx` (bisher ohne JSON-LD), dazu `breadcrumbJsonLd` (Start → Über Andréia).

```json
{
  "@context": "https://schema.org",
  "@type": "AboutPage",
  "@id": "https://andreasfashionhair.com/de/ueber-andrea#webpage",
  "url": "https://andreasfashionhair.com/de/ueber-andrea",
  "name": "Über Andréia Pereira Da Costa",
  "description": "Andréia arbeitet seit ihrem 19. Lebensjahr mit Haar, zuerst in Rio de Janeiro. Heute fertigt sie in Iserlohn Extensions, Topper und Perücken aus Echthaar.",
  "inLanguage": "de-DE",
  "isPartOf": { "@id": "https://andreasfashionhair.com/#website" },
  "about": { "@id": "https://andreasfashionhair.com/#business" },
  "mainEntity": {
    "@type": "Person",
    "@id": "https://andreasfashionhair.com/#andreia",
    "name": "Andréia Pereira Da Costa",
    "alternateName": "Andreia Pereira Da Costa",
    "jobTitle": "Gründerin und Inhaberin",
    "worksFor": { "@id": "https://andreasfashionhair.com/#business" },
    "knowsLanguage": ["pt-BR", "de"],
    "url": "https://andreasfashionhair.com/de/ueber-andrea"
  }
}
```
Neuer Schlüssel `about.schemaJobTitle`: „Gründerin und Inhaberin“ (en „Founder and owner“, es „Fundadora y propietaria“, pt „Fundadora e proprietária“). `alternateName` = `company.ownerFullName` (Schreibweise ohne Akzent aus dem Impressum).

**Bewusst nicht in den Daten:** dass Andréia selbst betroffen ist (steht mit ihrer Freigabe im Text der Seite, gehört aber als Angabe mit Gesundheitsbezug nicht in maschinenlesbare Felder), Geburtsort, Foto (die Bilder der Seite sind als „Symbolbild“ gekennzeichnet; ein Porträt, das sicher Andréia zeigt, ist im Repo nicht ausgewiesen, Rückfrage 7).

**Abnahme:** `seo-check.mjs`: `/ueber-andrea` hat `AboutPage` mit `mainEntity.@type === "Person"` und derselben `@id` wie `founder` der Startseite.

#### M10 · Sitemap: Bilder und neue Seiten

**Ziel:** Google findet die Produktbilder (Haar wird stark über die Bildersuche gesucht) und die neuen Seiten sofort.

**Umsetzung** (`src/app/sitemap.ts`):
1. Produkt-Einträge erhalten `images`: alle Galeriebilder ohne Film, absolut (`galleryImages(p).filter((g) => g.kind !== "video").map((g) => base + g.src)`). Next schreibt daraus `<image:image>`.
2. Neue Pfade aufnehmen: `/ratgeber`, `/ratgeber/<slug>` (M12), `/fragen` (M13), mit `lastModified` aus den Datums-Konstanten dieser Seiten (echtes Datum der letzten inhaltlichen Änderung).
3. `x-default` nach M6.
4. `changeFrequency` und `priority` dürfen bleiben (Google ignoriert beide). **Kein** `lastModified` für Produkte und Rechtstexte, solange es kein gepflegtes Änderungsdatum gibt (Google wertet das Feld nur, wenn es nachweislich stimmt).

**Abnahme:** `curl -s localhost:PORT/sitemap.xml`: enthält `<image:loc>` für 431; enthält `/de/ratgeber/genius-weft`; keine Adresse mit `methode=`, `farbe=`, `laenge=`; kein `kategorie=pflege`. `seo-check.mjs`: jede `<loc>` liefert 200 und hat ein Canonical auf sich selbst.

#### M11 · Vorschaubilder für WhatsApp, Instagram und iMessage

**Ziel:** Wer einen Produktlink teilt oder von Andréia geschickt bekommt, sieht ein sauberes Bild im Querformat mit dem ganzen Stück. Die meisten Kundinnen kommen laut `besucher.md` aus WhatsApp und Instagram; die Vorschau ist dort der erste Eindruck.

**Befund:** Heute ist `og:image` das Hochformat-Produktbild als WebP (rund 290 KB), deklariert mit 1200 × 630. Dienste schneiden es beliebig zu oder zeigen es nicht.

**Umsetzung:**
1. Neues Skript `scripts/produktbilder/og.py` (Pillow, wie die übrigen Bildskripte): erzeugt je sichtbarem Stück `public/assets/og/<id>.jpg`, 1200 × 630, JPEG Qualität 82, unter 200 KB. Komposition ohne Eingriff ins Haar und ohne Schrift: Elfenbein-Grund `#fbf7f1`, das Hauptbild vollständig eingepasst (Höhe 590 px, mittig), feine Goldlinie als Rahmen (1 px, 20 px Abstand). Kein Text im Bild (Titel und Preis zeigt der Dienst aus `og:title` und `og:description`).
2. `pageMetadata()`: neuer Parameter `imageAlt`; `image` ist immer 1200 × 630. Produktseite übergibt `/assets/og/${product.id}.jpg` und als `imageAlt` den Titel. Für alle anderen Seiten `og.png` mit `alt` = `t("meta.ogAlt")` (Schlüssel existiert).
3. `tests/unit/catalog.test.ts` erweitern: Für jedes sichtbare Stück existiert die Datei (damit ein neues Stück nicht ohne Vorschau live geht).

**Risiken:** rund 60 Dateien, zusammen etwa 6 MB im Repo. Neue Stücke brauchen einen Lauf des Skripts; der Test erinnert daran. Hinweis „mit KI bearbeitet“ kann im Vorschaubild nicht stehen; er steht wie bisher auf der Seite.

**Abnahme:** `file public/assets/og/431.jpg` → 1200 × 630; `curl -s localhost:PORT/de/produkt/…-431 | grep og:image` → `/assets/og/431.jpg`, Breite 1200, Höhe 630, `og:image:alt` gesetzt. Sichtprüfung: Link in WhatsApp an sich selbst schicken (Hauptsitzung nach dem Livegang).

### Paket C: Inhalte

#### M12 · Ratgeber: Glossar und eine Seite je Technik

**Ziel:** Wer „Was ist ein Genius Weft?“ fragt (in der Suche oder bei einer Antwortmaschine), findet eine eigene Adresse, deren erster Satz die Antwort ist, dazu die Fakten als Liste und die passenden Stücke. Heute stehen die sieben Techniken nur als Kapitel einer 27 Bildschirme langen Seite; eine Seite kann nicht für sieben Begriffe der beste Treffer sein.

**Belege:** Microsoft (Bing, Copilot) nennt als wirksam: Überschriften als Fragen, direkte Antwort in ein bis zwei Sätzen, die auch ohne Zusammenhang stimmen, Listen und Tabellen, Titel und H1 im Einklang. Google nennt eigene Inhalte aus erster Hand und klare Gliederung; ausdrücklich **nicht** nötig sind Zerstückeln oder Umschreiben „für KI“. Die Seiten entstehen deshalb für Leserinnen, nicht für Maschinen, und nur aus vorhandenem Material.

**Woher die Inhalte kommen (nichts Neues behauptet):** `ext.methods.<id>.*` (Name, Funktionsweise, Einsetzen, Befestigung, Tragen, Wärme und Kleber, ideal für, Vorteile, gut zu wissen; in vier Sprachen vorhanden), `METHOD_FACTS` in `src/data/methods.ts`, `pdp.ends*` (Double Drawn), `categories.*.caption`, Produktbeschreibungen (Nano-Skin-Basis), `config/shipping.ts`. Neu ist nur der jeweils erste Satz, der den Begriff beim Namen nennt („Ein Genius Weft ist …“), gebildet aus dem vorhandenen Text.

**Adressen** (in allen Sprachen dieselben Pfade, wie überall auf der Seite):

| Adresse | Inhalt | Quelle |
| --- | --- | --- |
| `/ratgeber` | Übersicht: sieben Techniken mit Antwortsatz, Vergleichstabelle, Begriffe von A bis Z | alles unten |
| `/ratgeber/clip-in-extensions` | Was sind Clip-in-Extensions? | `ext.methods.clip` |
| `/ratgeber/tressenband` | Was ist ein extra dünnes Tressenband? | `ext.methods.thin` |
| `/ratgeber/genius-weft` | Was ist ein Genius Weft? | `ext.methods.genius` |
| `/ratgeber/butterfly-weft` | Was ist ein Butterfly Weft? | `ext.methods.butterfly` |
| `/ratgeber/invisible-tape` | Was ist Invisible Tape? | `ext.methods.invisible` |
| `/ratgeber/tape-in-extensions` | Was sind Tape-In-Extensions? | `ext.methods.tape` |
| `/ratgeber/keratin-bondings` | Was sind Keratin-Bondings? | `ext.methods.keratin` |
| `/ratgeber/double-drawn` | Was bedeutet Double Drawn? | `pdp.ends*` |

**Dateien:**
- `src/data/guide.ts`: `GUIDE_PUBLISHED`, `GUIDE_UPDATED` (ISO-Datum des Tages der Umsetzung, bei jeder inhaltlichen Änderung nachziehen) und `GUIDE_TOPICS` (`{ slug, method?: MethodId }`, Reihenfolge wie oben).
- `src/app/[locale]/ratgeber/page.tsx`, `src/app/[locale]/ratgeber/[thema]/page.tsx` (unbekanntes Thema → `notFound()`), je mit `generateMetadata` über `pageMetadata`.
- `src/components/ratgeber/GuideFacts.tsx`, `GuideTable.tsx`, `GuideAsk.tsx`, `ratgeber.css` (Klassen mit Präfix `rg-`, nur vorhandene Tokens aus `docs/DESIGN-TOKENS.md`). Server Components, kein `"use client"`.
- Vorhandenes wiederverwenden: `ProductCard`, `Arrow`, `JsonLd`, `Link` aus `@/i18n/navigation`, die Technik-Tafeln `/assets/illustrations/technik-<id>.svg` mit dem vorhandenen Alt-Text `ext.labels.diagram`.

**Aufbau einer Technik-Seite** (Handy zuerst; eine Hauptaktion je Bildschirm; Fließtext 17 px wie `.af-lead`/`.af-text`; kein Absatz über vier Zeilen am Handy):

1. Brotkrume: Ratgeber › Name der Technik.
2. `<h1>`: die Frage (`guide.topics.<slug>.question`).
3. Antwort (`guide.topics.<slug>.answer`), größer gesetzt, ohne Vorrede. Der erste Satz ist die Definition und muss für sich allein stimmen.
4. „Auf einen Blick“ als `<dl>` (sechs Zeilen): Einsetzen (`who`) · Befestigung (`fix`) · Tragen (`wear`) · Wärme und Kleber (`heatGlue`) · Ideal für (`best`) · Beim Nachsetzen wiederverwendbar (aus `METHOD_FACTS.reuse` mit den Wörtern aus `ext.compare`). Beschriftungen aus `ext.labels.*` und `ext.compare.reuse`.
5. Technik-Tafel als `<figure>` (feste Breite und Höhe, `loading="lazy"`), darunter die Farbschlüssel `ext.labels.legendOwn`, `legendFix`, `legendExt` als Text.
6. `<h2>` „Ihre Vorteile“ (`ext.labels.pros`) mit der Liste `pros`; `<h2>` „Gut zu wissen“ (`ext.labels.consider`) mit `consider`.
7. `<h2>` „Sofort bestellbar“ (`ext.labels.inShop`): `ProductCard` je verfügbarem Stück dieser Technik (`methodOf`, nicht verkauft). Gibt es keins: der Satz `ext.labels.onRequest` und ein Knopf „Diese Technik anfragen“ (`ext.labels.requestCta`) zu `/anfrage?thema=extensions&produkt=<Name>`.
8. `<h2>` `guide.othersTitle`: die sechs anderen Techniken als Linkliste (Name und `tagline`), darunter `guide.compareLink` zu `/extensions`.
9. Beratung (`GuideAsk`): `guide.askTitle`, `guide.askText`, WhatsApp-Link (aus `company.social.whatsapp`, mit dem vorhandenen Hinweis „öffnet WhatsApp“) und Link „Anfrage senden“.
10. Fußzeile: `guide.updated` mit dem Datum aus `GUIDE_UPDATED` (in der Sprache der Seite formatiert) und `guide.source`.

Die Seite „Double Drawn“ nutzt denselben Aufbau ohne Punkt 4–6; an ihrer Stelle stehen zwei Kästen nebeneinander (am Handy untereinander): „Natürlich auslaufend“ (`pdp.endsTaperedLabel`, `pdp.endsTaperedText`) und „Double Drawn“ (`pdp.endsFullLabel`, `pdp.endsFullText`), davor `pdp.endsLead`. Unter „Sofort bestellbar“ stehen die Stücke mit `ends: "full"`.

**Aufbau der Übersicht `/ratgeber`:**
1. `<h1>` `guide.title`, darunter `guide.lead`.
2. `<h2>` `guide.techniquesTitle`: sieben Einträge, je Name als Link und der vollständige Antwortsatz.
3. `<h2>` `guide.tableTitle`: echte `<table>` mit `<caption>`, eine Zeile je Technik, Spalten: Technik · Wer setzt ein · Befestigung · Wärme · Kleber · Abends abnehmen (Werte aus `METHOD_FACTS` und `ext.compare`). In einem Rahmen mit `overflow-x: auto`, `role="region"`, `aria-label` und `tabindex="0"`; erste Spalte bleibt stehen. Keine Angabe nur über Farbe.
4. `<h2>` `guide.termsTitle`: `<dl>` mit den zwölf Begriffen unten, jeder `<dt>` mit `id` (Sprungziel), wo sinnvoll ein Link zur Kategorie.
5. Beratung (`GuideAsk`), Fußzeile mit Datum.

**Strukturierte Daten** (`guideArticleJsonLd()` in `jsonld.ts`), Beispiel `/de/ratgeber/genius-weft`:
```json
{
  "@context": "https://schema.org",
  "@type": "Article",
  "@id": "https://andreasfashionhair.com/de/ratgeber/genius-weft#article",
  "mainEntityOfPage": "https://andreasfashionhair.com/de/ratgeber/genius-weft",
  "headline": "Was ist ein Genius Weft?",
  "description": "Ein Genius Weft ist eine maschinell genähte Echthaar-Tresse ohne Rückhaar an der Naht und dadurch besonders flach.",
  "inLanguage": "de-DE",
  "datePublished": "2026-12-01",
  "dateModified": "2026-12-01",
  "image": "https://andreasfashionhair.com/assets/illustrations/technik-genius.svg",
  "author": { "@id": "https://andreasfashionhair.com/#business" },
  "publisher": { "@id": "https://andreasfashionhair.com/#business" },
  "isPartOf": { "@id": "https://andreasfashionhair.com/#website" },
  "about": {
    "@type": "DefinedTerm",
    "@id": "https://andreasfashionhair.com/de/ratgeber/genius-weft#term",
    "name": "Genius Weft",
    "description": "Ein Genius Weft ist eine maschinell genähte Echthaar-Tresse ohne Rückhaar an der Naht und dadurch besonders flach. Sie lässt sich an jeder Stelle zuschneiden, ohne aufzugehen, und wird an einer Ringreihe im eigenen Haar befestigt, meist eingenäht.",
    "inDefinedTermSet": "https://andreasfashionhair.com/de/ratgeber"
  }
}
```
Dazu `breadcrumbJsonLd` (Start → Ratgeber → Thema). Die Übersicht erhält ein `DefinedTermSet` mit `hasDefinedTerm` (Name, Beschreibung, `url` mit Sprungziel). Autor ist das Unternehmen; **keine** Person als Autorin oder Prüferin, solange Andréia die Texte nicht gelesen und freigegeben hat (Rückfrage 8). **Erledigt 2.12.2026:** Die Inhaberin hat Andréia als Autorin freigegeben. `author` ist jetzt die Person (`ids.founder()`, Link „Über Andréia“), `publisher` bleibt das Unternehmen; sichtbare Zeile „Text: Andréia Pereira Da Costa …“. Das Datum in den Daten ist dasselbe wie das sichtbare.

**Textschlüssel, Deutsch fertig** (Namensraum `guide`):

| Schlüssel | Deutsch |
| --- | --- |
| `guide.metaTitle` | Ratgeber: Extensions und Haarteile kurz erklärt |
| `guide.metaDescription` | Was ist ein Genius Weft, was bedeutet Double Drawn, was ist ein Topper? Kurze Antworten aus dem Atelier in Iserlohn und alle sieben Techniken im Vergleich. |
| `guide.kicker` | Ratgeber |
| `guide.title` | Extensions und Haarteile, kurz erklärt |
| `guide.lead` | Jede Antwort beginnt mit dem Wichtigsten. Wer mehr wissen möchte, liest weiter oder fragt das Atelier. |
| `guide.techniquesTitle` | Die sieben Extensions-Techniken |
| `guide.tableTitle` | Alle Techniken im Vergleich |
| `guide.tableCaption` | Wer die Extensions einsetzt, wie sie halten und ob sie abends herausgenommen werden |
| `guide.termsTitle` | Begriffe von A bis Z |
| `guide.factsTitle` | Auf einen Blick |
| `guide.othersTitle` | Die anderen Techniken |
| `guide.compareLink` | Alle sieben Techniken mit Film und Nahaufnahme ansehen |
| `guide.askTitle` | Unsicher, was zu Ihrem Haar passt? |
| `guide.askText` | Senden Sie ein Foto Ihres Haares bei Tageslicht. Sie erhalten eine ehrliche Empfehlung, bevor Sie bestellen. |
| `guide.askForm` | Anfrage senden |
| `guide.updated` | Stand: {date} |
| `guide.source` | Text und Angaben: Atelier Andréia's Fashion Hair, Iserlohn. |
| `guide.crumb` | Ratgeber |
| `footer.guide` | Ratgeber |

Fragen und Antworten je Thema (`guide.topics.<slug>.question` / `.answer`):

| Thema | Frage | Antwort |
| --- | --- | --- |
| `clip-in-extensions` | Was sind Clip-in-Extensions? | Clip-in-Extensions sind Echthaar-Tressen mit kleinen Clips an der Oberkante, die Sie selbst einsetzen: morgens unter eine Lage Ihres eigenen Haares, abends wieder heraus. Ihr Haar wird dabei weder geklebt noch erhitzt, und einen Termin brauchen Sie nicht. |
| `tressenband` | Was ist ein extra dünnes Tressenband? | Ein extra dünnes Tressenband ist eine Echthaar-Tresse mit viel Haar an einem besonders dünnen, biegsamen Band. Eine Friseurin oder Extension-Fachfrau befestigt es an einer Reihe kleiner Ringe in Ihrem eigenen Haar, meist durch Einnähen; das Band folgt der Rundung des Kopfes, und Ihr eigenes Haar deckt es ab. |
| `genius-weft` | Was ist ein Genius Weft? | Ein Genius Weft ist eine maschinell genähte Echthaar-Tresse ohne Rückhaar an der Naht und dadurch besonders flach. Sie lässt sich an jeder Stelle zuschneiden, ohne aufzugehen, und wird an einer Ringreihe im eigenen Haar befestigt, meist eingenäht. |
| `butterfly-weft` | Was ist ein Butterfly Weft? | Ein Butterfly Weft ist eine Echthaar-Tresse, die an einer Ringreihe befestigt und so gelegt wird, dass das Haar der Tresse die Ringe abdeckt. Kleber und Wärme braucht es dafür nicht; Reihe für Reihe entsteht Fülle über den ganzen Hinterkopf. |
| `invisible-tape` | Was ist Invisible Tape? | Invisible Tape sind Echthaar-Extensions auf einem besonders dünnen, flachen Klebestreifen, in den das Haar bis an die Kante eingesetzt ist. Dadurch bleibt der Übergang zum Ansatz besonders unauffällig; eine Fachfrau setzt die Tapes ohne Wärme nah am Ansatz an feine Strähnen Ihres eigenen Haares. |
| `tape-in-extensions` | Was sind Tape-In-Extensions? | Tape-In-Extensions sind breitere Klebestreifen mit Echthaar, die nah am Ansatz an feine Strähnen des eigenen Haares gesetzt werden. Eine Fachfrau setzt sie ohne Wärme ein, oft als Sandwich aus zwei Tapes; ist das Haar gewachsen, werden sie gelöst und mit neuen Klebestreifen wieder eingesetzt. |
| `keratin-bondings` | Was sind Keratin-Bondings? | Keratin-Bondings sind einzelne Echthaar-Strähnen mit einer kleinen Keratin-Verbindung, die mit Wärme am eigenen Haar befestigt wird. Eine Fachfrau setzt sie an feine Strähnen Ihres Haares; weil jede Strähne einzeln sitzt, lässt sich das Haar frei stylen, auch hochgesteckt. |
| `double-drawn` | Was bedeutet Double Drawn? | Double Drawn heißt: Aus dem Haarbündel werden die kürzeren Haare in einem zweiten Durchgang aussortiert, sodass fast alle Haare bis unten reichen. Die Spitzen sind dadurch annähernd so voll wie der obere Teil; bei natürlich auslaufendem Haar bleiben die kürzeren Haare im Bündel, und die Längen enden weich. |

Titel der Themenseiten = die Frage; Beschreibung = `clip(answer, 155)` (keine weiteren Schlüssel).

Begriffe der Übersicht (`guide.terms.<id>.term` / `.text`):

| Begriff | Text |
| --- | --- |
| Echthaar | Echthaar ist menschliches Haar. Es lässt sich wie das eigene waschen, föhnen und stylen. Alle Extensions und Haarteile des Ateliers sind aus Echthaar. |
| Extensions | Extensions sind Strähnen oder Tressen aus Echthaar, die am eigenen Haar befestigt werden und Länge oder Fülle geben (Haarverlängerung und Haarverdichtung). |
| Tresse (Weft) | Eine Tresse, englisch Weft, ist Haar an einem Band oder einer Naht, das als ganze Reihe eingesetzt wird und sein Gewicht auf diese Reihe verteilt. |
| Nachsetzen | Nachsetzen heißt: Ist das eigene Haar gewachsen, wird die Befestigung gelöst und nah am Ansatz neu gesetzt. Tressen lassen sich dabei wiederverwenden, Tapes mit neuen Klebestreifen. |
| Topper | Ein Topper ist ein Haarteil für Scheitel und Oberkopf: Er gibt dort Fülle, und das eigene Haar an den Seiten bleibt. |
| Front-Lace-Perücke | Eine Front-Lace-Perücke bedeckt den ganzen Kopf. Haaransatz und Länge wählen Sie damit neu. |
| Vorhangpony (Curtain Bangs) | Ein Vorhangpony ist ein Pony-Haarteil, das Stirn und Ansatz füllt, ohne dass eigenes Haar geschnitten wird. |
| Haarsystem für Männer | Ein Haarsystem ist ein Haarteil aus Echthaar auf einer dünnen Basis (Mikrohaut), lagernd oder nach Maß gefertigt. |
| Nano-Skin-Basis | Die Nano-Skin-Basis ist eine hauchdünne Basis, in die jedes Haar einzeln von Hand injiziert ist. Deshalb lässt sich der Scheitel in jede Richtung legen. |
| Einzelstück | Einzelstück heißt: Jedes Haarteil gibt es genau einmal. Ist es vergeben, entsteht ein ähnliches Stück auf Wunsch nach Maß. |
| Maßanfertigung | Bei einer Maßanfertigung werden System, Länge, Farbe, Struktur und Menge auf Sie abgestimmt. Die Fertigung dauert {mFrom} bis {mTo} Werktage. |
| Grundpreis | Der Grundpreis ist der Preis je Kilogramm. Er steht bei Extensions-Packungen neben dem Preis, damit sich Packungen mit unterschiedlichem Gewicht vergleichen lassen. |

**Hinweise für en, es, pt:** Die Antwortsätze übersetzen, nicht die vorhandenen `how`-Texte kopieren; der erste Satz nennt den Begriff. Fragen in üblicher Suchform:
- **en:** „What are clip-in hair extensions?“, „What is a genius weft?“, „What are tape-in extensions?“, „What are keratin bonds?“, „What does double drawn mean?“.
- **es:** „¿Qué son las extensiones de clip?“, „¿Qué son las extensiones adhesivas (tape-in)?“, „¿Qué son las extensiones de queratina?“, „¿Qué es un Genius Weft?“; Tresse = „cortina“.
- **pt:** „O que são extensões clip-in (tic tac)?“, „O que é mega hair de fita adesiva (tape-in)?“, „O que são bondings de queratina (mega hair de queratina)?“, „O que é Genius Weft?“; im Begriff „Extensions“ einmal „mega hair“ nennen: „Extensões, no Brasil conhecidas como mega hair, são …“.

**Verlinkung:** `Footer.tsx`, Spalte „Atelier“: neuer Eintrag `footer.guide` → `/ratgeber`. Sitemap (M10) und `llms.txt` (M3). Links aus den Kapiteln der Extensions-Seite und aus der Technik-Tafel der Produktseite gehören zu den Strängen B und A (Meldung an den Orchestrator, siehe Übergabe unten).

**Risiken:**
- **Dopplung mit der Extensions-Seite:** gleiche Fakten, andere Form (Frage, Antwortsatz, Faktenliste, passende Stücke). Kein Abschreiben der Kapiteltexte in voller Länge; `how` wird nicht zusätzlich abgedruckt.
- **Keine Seiten auf Vorrat:** genau diese neun Adressen. Seiten je Stadt, je Farbe oder je Suchvariante wären „skalierte Inhalte“ nach Googles Spam-Regeln (Abschnitt 5).
- **Impressum:** Mit redaktionellen Seiten sollte dort die inhaltlich Verantwortliche stehen (§ 18 Abs. 2 MStV). Das Feld `company.editorialResponsible` ist dafür vorbereitet und heute `null`. Nicht selbst setzen; an `legal-compliance` melden (Rückfrage 9).
- `check:launch` nach dem Einfügen der Texte laufen lassen (gesperrte Wörter, siehe Abschnitt 0).

**Abnahme:**
- `curl -s localhost:PORT/de/ratgeber/genius-weft`: `<h1>` ist die Frage; der erste `<p>` nach der `<h1>` beginnt mit „Ein Genius Weft ist“; `<dl>` mit sechs Einträgen; mindestens ein Link auf `/de/produkt/`; `Article`-Daten mit `dateModified` = sichtbares Datum.
- Alle neun Adressen in vier Sprachen: 200, eigener Titel, Canonical und hreflang (`seo-check.mjs`).
- Handy 390 × 844 (Playwright, `deviceScaleFactor: 1`): Frage und Antwort stehen vollständig im ersten Bildschirm; kein Text unter 16 px außer Brotkrume und Fußzeile; alle Ziele mindestens 44 px; kein waagerechtes Scrollen der Seite (nur die Tabelle in ihrem Rahmen). axe ohne Verstöße.
- LCP der Seite unter 2,5 s gedrosselt (kein Film, ein SVG).

#### M13 · Fragen-Seite

**Ziel:** Eine Adresse für alles, was vor dem Kauf gefragt wird (Bezahlung, Versand, Rückgabe, Farbe, Extensions), jede Antwort sichtbar und mit dem Wichtigsten zuerst. Heute verteilen sich 25 Fragen auf Startseite, Extensions-Seite und Produktseiten; der Fußzeilen-Link „Häufige Fragen“ springt auf die Startseite.

**Umsetzung:** `src/app/[locale]/fragen/page.tsx`, Daten aus den **vorhandenen** Schlüsseln (kein Text doppelt gepflegt):

| Gruppe (`faqPage.groups.<id>`) | Fragen (vorhandene Schlüssel) |
| --- | --- |
| `advice` „Beratung und Farbe“ | `home.concerns.items[0]` (Passt die Farbe zu mir?), `ext.faq.items[5]` (Gibt es meinen Farbton?), `ext.faq.items[6]` (Wie viele Packungen brauche ich?) |
| `extensions` „Extensions“ | `ext.faq.items[0]` bis `[4]` und `[7]` (feines Haar, Sichtbarkeit, eigenes Haar, selbst einsetzen, wer setzt ein, Preis von Echthaar) |
| `pieces` „Topper und Haarteile“ | `objections.visibleQ/A`, `objections.holdQ` + `holdClips`, `objections.fitQ` + `fitNoBase` |
| `pay` „Bestellen und bezahlen“ | `objections.payQ/A`, dazu neu `faqPage.priceQ/A` (Preisfrage mit berechneten Zahlen, Wortlaut in Abschnitt 3.2) |
| `shipping` „Versand und Lieferzeit“ | `home.concerns.items[4]` (Wie schnell ist es bei mir?), `home.concerns.items[7]` (Versenden Sie ins Ausland?) |
| `returns` „Rückgabe“ | `home.concerns.items[6]` (Und wenn es nicht passt?) |

Die Platzhalter der Startseiten-Antworten (Lieferzeit, Versandkosten, Versender) wie in `src/app/[locale]/page.tsx` füllen (`homeValues`). Aufbau: `<h1>`, Einleitung, Sprungleiste mit den sechs Gruppen (Ziele 44 px), je Gruppe `<h2>` und je Frage `<h3>` mit der Antwort als sichtbarem Absatz (nicht eingeklappt: die Antworten sind ein bis drei Sätze lang, und sichtbarer Text wird am sichersten gelesen). Am Ende `GuideAsk`. Daten: `faqJsonLd(alleFragen)` und `breadcrumbJsonLd`. `Footer.tsx`: Link „Häufige Fragen“ zeigt auf `/fragen` statt auf `/#fragen`.

Neue Schlüssel: `faqPage.metaTitle` „Häufige Fragen zu Bestellung, Versand und Extensions“ · `faqPage.metaDescription` „Wann bezahle ich, wie schnell kommt die Lieferung, was, wenn es nicht passt? Kurze, ehrliche Antworten aus dem Atelier in Iserlohn.“ · `faqPage.kicker` „Häufige Fragen“ · `faqPage.title` „Ihre Fragen, kurz beantwortet“ · `faqPage.lead` „Jede Antwort beginnt mit dem Wichtigsten. Für alles Weitere erreichen Sie das Atelier persönlich.“ · `faqPage.jump` „Zu den Themen“ · die sechs Gruppennamen wie in der Tabelle.

**Risiken:** Die Zuordnung über Listenplätze bricht, wenn jemand die Reihenfolge der Fragen ändert. Deshalb `tests/unit/faq.test.ts`: Jeder verwendete Platz existiert in allen vier Sprachen, und in `de.json` beginnt die Frage mit dem erwarteten Wortlaut (z. B. `home.concerns.items[7].q` beginnt mit „Versenden Sie“).

**Abnahme:** `curl -s localhost:PORT/de/fragen`: 17 `<h3>`, jede Antwort im HTML; `FAQPage` mit 17 Fragen, deren Text wörtlich dem sichtbaren Text entspricht (`seo-check.mjs` vergleicht). Handy: wie M12.

#### M14 · Alt-Texte der Startseite

**Ziel:** Die Produktbilder der Startseite sind für die Bildersuche und für Antwortmaschinen beschrieben.

**Umsetzung:** In `src/components/home/**` nur `alt`-Werte ändern: je Stück das **erste** Vorkommen seines Bildes (Vitrine, Topper-Karten) erhält den Alt-Text, den die Kollektion schon nutzt (`product.imageAltStaged` bzw. `product.imageAlt` mit Name, Untertitel, `index: 1`); Wiederholungen desselben Bildes und Schmuckbilder bleiben `alt=""`. Keine Struktur ändern.

**Risiken:** Screenreader lesen Bild und Linktext nacheinander; deshalb nur ein Vorkommen je Stück. axe danach erneut laufen lassen. Arbeitet gerade ein anderer Strang an der Startseite, zurückstellen.

**Abnahme:** `curl -s localhost:PORT/de`: mindestens zehn `<img>` mit nicht leerem `alt`, kein Alt-Text doppelt.

### Paket D: Betrieb

#### M15 · IndexNow für Bing, Copilot und Partner

**Ziel:** Bing (und damit Copilot und die Suche von ChatGPT, soweit sie Bing nutzt) erfährt sofort von der neuen Domain und von Änderungen. Bing nennt IndexNow ausdrücklich als Weg, in KI-Antworten aktuell zu bleiben. Google nimmt nicht teil; dort zählt die Sitemap.

**Umsetzung:**
1. Schlüssel erzeugen (`openssl rand -hex 16`), als `public/<schlüssel>.txt` mit dem Schlüssel als Inhalt ablegen. Der Schlüssel ist öffentlich und kein Geheimnis.
2. `scripts/indexnow.mjs`: liest `https://andreasfashionhair.com/sitemap.xml`, sendet alle Adressen in einem `POST` an `https://api.indexnow.org/indexnow` (`{ host, key, keyLocation, urlList }`, `Content-Type: application/json; charset=utf-8`), gibt den Statuscode aus (200 oder 202 = angenommen). `package.json`: `"indexnow": "node scripts/indexnow.mjs"`.
3. Nutzung: nach jedem Livegang mit neuen oder geänderten Seiten einmal `npm run indexnow` (Orchestrator, von einem Rechner mit freiem Zugang zu `api.indexnow.org`). Nicht bei jedem Build automatisch (Bing wertet Dauerfeuer als Spam).

**Risiken:** keine für die Seite. Aus dieser Sitzung ist der Zielserver möglicherweise nicht erreichbar; dann meldet das Skript den Fehler, und die Hauptsitzung führt es aus.

**Abnahme:** `curl -s https://andreasfashionhair.com/<schlüssel>.txt` liefert den Schlüssel; Skript endet mit 200 oder 202; in den Bing Webmaster Tools unter „IndexNow“ erscheinen die Adressen (Abschnitt 4.3).

#### M16 · Prüfskript und Tests

**Ziel:** Jede Maßnahme ist lokal in einer Minute nachprüfbar, und spätere Stränge machen nichts unbemerkt kaputt.

**Umsetzung:**
1. `scripts/seo-check.mjs` (Node, ohne neue Abhängigkeiten; `BASE=http://localhost:PORT npm run seo:check`): liest `BASE/sitemap.xml`, ruft jede Adresse am lokalen Server ab und prüft:
   - Status 200; genau ein `<title>`, je Sprache einmalig; Beschreibung vorhanden, 70–160 Zeichen (Rechtstexte ausgenommen);
   - Canonical = eigene Adresse auf der Live-Domain; fünf hreflang-Einträge mit gleichem Pfad und gleichen Parametern; `x-default` → `/en…`;
   - kein `noindex` auf Adressen der Sitemap; genau eine `<h1>` im rohen HTML;
   - jeder JSON-LD-Block ist gültiges JSON; je Seitentyp die Pflichtfelder (Start: Unternehmen und `WebSite`; Produkt: `Product` mit `offers.price`, `priceCurrency`, `availability`, `shippingDetails` außer bei „verkauft“, `hasMerchantReturnPolicy`; Ratgeber: `Article` mit `dateModified`; Fragen: `FAQPage`, Text wörtlich im HTML);
   - Sonderfälle: gefilterte und leere Kategorie → `noindex, follow`, kein Canonical; `/manifest.webmanifest`, `/favicon.ico`, `/robots.txt` (ohne `Host:`), `/llms.txt` (jeder Link 200, keine `.de`-Adresse); `/de/gibtsnicht` → 404.
   - Ausgabe: eine Zeile je Fehler, Endstand, Exit-Code 1 bei Fehlern.
2. Unit-Tests: `tests/unit/seo.test.ts` (M4, M6), `tests/unit/jsonld.test.ts` (M7–M9, M12), `tests/unit/llms.test.ts` (M3), `tests/unit/faq.test.ts` (M13), Erweiterung von `redirects.test.ts` (M5) und `catalog.test.ts` (M11).
3. Übergabe: `docs/STAND.md` oben ein Eintrag „Strang H“; ausführlich nach `$COORD/findings/seo-umsetzung.md` (was umgesetzt wurde, Ausgabe von `seo:check`, offene Punkte für A, B, G und für die Inhaberin).

**Abnahme des Ganzen:** `npm run verify` grün, `npm run check:launch` ohne neue Befunde, `npm run build` grün, `npm run seo:check` ohne Fehler; Ladezeit der drei gemessenen Seiten nicht schlechter als im Anhang A (LCP ≤ 2,7 s Startseite, ≤ 2,2 s Extensions und Produkt).

## 3. Inhalte für Antwortmaschinen

### 3.1 Wie Antwortmaschinen diese Seite lesen

- **Sie lesen das HTML, meist ohne JavaScript.** Alles Wesentliche steht hier schon im Server-HTML; das ist der wichtigste Punkt und bereits erfüllt. Antworten in `<details>` zählen mit, weil ihr Text im HTML steht. Was nie passieren darf: Antworten erst per Klick nachladen.
- **Google** (AI Overviews, KI-Modus) nutzt den normalen Suchindex: Wer dort mit Textausschnitt erscheinen darf, kann auch in KI-Antworten erscheinen. Keine Sonderdateien, kein Sonder-Markup. Seit 31.8.2026 gibt es in der Search Console die Einstellung „Generative KI in der Suche“; sie ist standardmäßig an und bleibt an.
- **ChatGPT** zeigt in der Suche nur Seiten, die `OAI-SearchBot` lesen darf; **Claude** nutzt `Claude-SearchBot` und `Claude-User`; **Perplexity** `PerplexityBot`. Alle sind in `robots.txt` erlaubt und erhalten 200. Die Trainings-Crawler (`GPTBot`, `ClaudeBot`, `Google-Extended`) sind ebenfalls erlaubt; für ein kleines, noch unbekanntes Atelier ist es ein Vorteil, wenn Modelle den Namen kennen (Rückfrage 10, falls die Inhaberin das anders möchte).
- **Bing/Copilot** nennt als wirksam: Fragen als Überschriften, Antwort in ein bis zwei Sätzen, die für sich allein stimmen, Listen und Tabellen, aktuelle Inhalte, IndexNow.
- **Was Maschinen über das Atelier wissen müssen**, steht nach Paket B an einer festen Stelle: wer (Unternehmen, Inhaberin), wo (Iserlohn), was (Sortiment, Preise), wie (Versand, Rückgabe, Bezahlung).

### 3.2 Die Fragen der Besucherinnen und wo die Antwort steht

Abgeleitet aus den vorhandenen Fragen (`home.concerns`, `ext.faq`, `objections`), den Techniktexten und den Besuchergruppen aus `besucher.md`. Nichts davon ist neu erfunden; neu ist nur der Ort und die Form.

| Wer fragt | Frage | Antwort steht heute | Zitierfähig durch |
| --- | --- | --- | --- |
| Alle | Wann bezahle ich? | Start, Extensions, Produkt (dreimal, leicht verschieden) | Fragen-Seite (M13), eine Fassung |
| Alle | Wie schnell ist es bei mir? | Start (`home.concerns[4]`), Versandseite | M13; Versanddaten (M7, M8) |
| Alle | Was, wenn es nicht passt? | Start, Extensions, Produkt | M13; Rückgabedaten (M7, M8) |
| Alle | Versenden Sie ins Ausland? | Start (`home.concerns[7]`) | M13; Versanddaten |
| Alle | Was kosten Extensions, Topper und Perücken? | nur am einzelnen Stück | neu in M13 (siehe unten), Preise in den Treffern (M4), Produktdaten (M8) |
| Alle | Wer steckt hinter dem Atelier? Kann ich vorbeikommen? | Über Andréia, Kontakt | Personen- und Unternehmensdaten (M7, M9), Unternehmensprofil (4.4) |
| Dünner werdendes Haar | Was ist ein Topper? | nirgends als Satz, nur als Unterzeile der Kategorie | Glossar (M12) |
| Dünner werdendes Haar | Sieht man, dass ich ein Haarteil trage? | Produktseite (`objections.visibleQ`), nur bei Stücken ohne eigene Fragen | M13; Glossar „Nano-Skin-Basis“ |
| Dünner werdendes Haar | Wie wird das Stück befestigt? Passt es zu meiner Kopfform? | Produktseite (`objections.hold*`, `fit*`) | M13 |
| Dünner werdendes Haar | Passt die Farbe zu meinem Haar? | Start, Produkt | M13 |
| Länge und Fülle | Was ist ein Genius Weft, ein Butterfly Weft, Invisible Tape, Tape-In, Keratin-Bonding, Clip-in? | Kapitel der Extensions-Seite, ohne Definitionssatz | je eine Ratgeberseite (M12) |
| Länge und Fülle | Welche Technik passt zu feinem Haar? | Extensions (`ext.faq[0]`) | M13; Spalte „Ideal für“ im Ratgeber |
| Länge und Fülle | Schaden Extensions meinem eigenen Haar? | Extensions (`ext.faq[2]`) | M13 |
| Länge und Fülle | Kann ich Extensions selbst einsetzen? Wer setzt sie ein? | Extensions (`ext.faq[3]`, `[4]`) | M13; Ratgeber „Clip-in“, Vergleichstabelle |
| Länge und Fülle | Was ist der Unterschied zwischen den Techniken? | Vergleichstabelle der Extensions-Seite | Tabelle im Ratgeber (eine Zeile je Technik) |
| Länge und Fülle | Wie viele Packungen brauche ich? | Start, Extensions, Produkt | M13 (ehrlich: hängt vom Haar ab) |
| Länge und Fülle | Was bedeutet Double Drawn? | Produktseite 434/428 („Wie die Spitzen fallen“) | Ratgeber „Double Drawn“ |
| Fachfrauen | Gewicht je Packung, Tressenbreite, Grundpreis? | Produktseite | Produktdaten mit Gewicht und Grundpreis (M8) |
| Männer | Was ist ein Haarsystem? Wie lange dauert eine Maßanfertigung? | Kategorie-Unterzeile, Versandseite | Glossar (M12), M13 |
| Portugiesisch | O que é mega hair de fita adesiva / de queratina / tic tac? Vocês enviam para o Brasil? | sinngemäß vorhanden, aber ohne diese Wörter | M4 (Begriffe), Ratgeber auf Portugiesisch, M13 |
| Spanisch | ¿Qué son las extensiones adhesivas / de clip / de queratina? ¿Hacen envíos a España? | sinngemäß vorhanden | wie oben |

**Ergänzung zu M13 (Preisfrage, berechnet statt behauptet):** In der Gruppe „Bestellen und bezahlen“ steht zusätzlich eine neue Frage. Die Zahlen kommen bei jedem Aufruf aus dem Katalog (kleinster und größter Preis der nicht verkauften Stücke je Kategorie, `formatPrice`).
- `faqPage.priceQ`: „Was kosten Extensions, Topper und Perücken?“
- `faqPage.priceA`: „Extensions-Packungen kosten derzeit {extFrom} bis {extTo}, Topper {topperFrom} bis {topperTo}, Perücken {wigFrom} bis {wigTo}. Der Preis steht an jedem Stück; Umsatzsteuer wird nicht berechnet (§ 19 UStG).“
- Die Fragen-Seite hat damit 17 Fragen (so steht es in der Abnahme von M13). Hat eine der drei Kategorien kein freies Stück, entfällt die Frage ganz, und es sind 16.

### 3.3 Regeln für jeden Antwortblock

1. **Die Antwort ist der erste Satz.** Keine Einleitung, kein „Gute Frage“. Bei „hängt davon ab“ steht das ehrlich vorn, danach wovon.
2. **Der Satz nennt, wovon er spricht.** „Ein Genius Weft ist …“, nicht „Sie ist …“. So stimmt er auch, wenn eine Maschine ihn allein zitiert.
3. **Zahlen mit Einheit und Geltung:** „2 bis 5 Werktage innerhalb Deutschlands“, „6,00 €, ab 150,00 € Warenwert kostenlos“. Zahlen kommen aus `config/**` und dem Katalog, nie aus dem Text.
4. **Frage als Überschrift, so wie man sie tippt oder spricht.** Titel, `<h1>` und Antwort gehören zusammen.
5. **Listen und Tabellen für Vergleiche,** Fließtext für Gründe. Kein Absatz über vier Zeilen am Handy.
6. **Würde:** keine beschämenden Wörter, keine Vorher-nachher-Sprache, kein Druck. „Dünner werdendes Haar“ statt Krankheitsbegriffen; nie Gesundheit abfragen.
7. **Ehrlich begrenzt:** Was das Atelier nicht sicher weiß oder was vom Haar abhängt, wird so gesagt („erfahren Sie in der Beratung“). Keine Tragedauer in Wochen, keine Haltbarkeitsversprechen (die Quellen widersprechen sich; steht so in `src/data/methods.ts`).
8. **Stand und Herkunft sichtbar:** Datum der letzten Änderung und „Atelier Andréia's Fashion Hair, Iserlohn“ unter jedem Ratgebertext.
9. **Dieselbe Antwort überall.** Eine Frage hat eine Fassung (ein Schlüssel); Seiten verweisen aufeinander statt umzuformulieren.

### 3.4 Suchbegriffe je Sprache

Ohne Messwerte (kein Keyword-Werkzeug angebunden); gewählt nach Sprachgebrauch der Branche und geprüft gegen die vorhandenen Texte. Begriffe gehören in Titel, Beschreibung, `<h1>` oder den ersten Absatz, jeweils einmal und im natürlichen Satz.

| Sprache | Extensions | Haarteile | Lokal |
| --- | --- | --- | --- |
| Deutsch | Echthaar-Extensions, **Haarverlängerung**, **Haarverdichtung**, Clip-in-Extensions, Tape-Extensions, Tressen/Weft, Bondings | **Haartopper**, Topper aus Echthaar, Haarteil für den Oberkopf, Echthaarperücke/Front-Lace-Perücke, Vorhangpony/Curtain Bangs, Haarsystem für Männer, Toupet | Iserlohn (steht 18-mal); keine Nachbarstädte, solange dort kein Angebot besteht |
| Englisch | human hair extensions, clip-in, tape-in, weft, keratin bonds | hair topper for thinning hair, **lace front wig**, hair system for men | Iserlohn, Germany |
| Spanisch | extensiones de cabello natural, **extensiones de clip**, **extensiones adhesivas**, extensiones de queratina, cortina | topper, peluca lace front, flequillo postizo, **prótesis capilar** | Iserlohn, Alemania |
| Portugiesisch (Brasil) | **mega hair**, mega hair de fita adesiva, mega hair de queratina, **tic tac**, tela, cabelo humano | prótese capilar, peruca front lace/lace front, franja, topper | Iserlohn, Alemanha |

Nicht verwendet werden „Haarausfall“ in Verbindung mit Wirkung, „Haarersatz“ und „Zweithaar“ in Titeln (klingen nach Kassenleistung; die Inhaberin will dazu keinerlei Aussage) sowie Wörter wie „unsichtbar“ oder „niemand sieht“.

### 3.5 Was nur Andréia beantworten kann (und der stärkste Inhalt wäre)

Google wertet Inhalte aus erster Hand am höchsten („eigene Sicht, eigene Erfahrung“ statt Allgemeinwissen). Andréia arbeitet seit ihrem 19. Lebensjahr mit Haar; ihre Antworten auf die folgenden Fragen hat sonst niemand. Heute steht dazu nichts auf der Seite, und es wird auch nichts dazu geschrieben, bis sie geantwortet hat (Rückfrage 11):

- Wie lange trägt man eine Reihe Tressen, Tapes oder Bondings bei ihr im Durchschnitt, bevor nachgesetzt wird?
- Wie pflegt sie Echthaar-Extensions und Topper (Waschen, Bürsten, Schlafen, Sport, Schwimmbad, Sauna)?
- Wie viele Packungen oder Gramm hat sie zuletzt für feines, mittleres und dichtes Haar gebraucht?
- Woran erkennt sie gutes Echthaar? Warum „besonders fein“?
- Was rät sie Kundinnen mit sehr feinem Haar, wovon rät sie ab?
- Wie läuft ein Termin im Atelier ab? Setzt sie Extensions selbst ein oder liefert sie an Friseurinnen?
- Wie lange hält ein Topper oder ein Haarsystem bei täglichem Tragen?
- In welchen Sprachen berät sie (Portugiesisch ist für brasilianische Kundinnen ein starkes Vertrauenszeichen, steht aber nirgends)?

Sobald Antworten vorliegen: je Antwort ein Abschnitt im passenden Ratgebertext mit „Aus dem Atelier:“ und Andréias Namen, und erst dann sie als Autorin in den Daten (M12).

## 4. Was nur die Inhaberin tun kann

Alle Schritte sind kostenlos. DNS-Einträge kann die Hauptsitzung bei Vercel setzen; die Inhaberin braucht nur ihr Google-Konto (und später ein Microsoft-Konto).

### 4.1 Alte Adresse auf die neue umleiten (zuerst, größte Wirkung)

1. Klären, wo `andreasfashionhair.de` verwaltet wird (Rechnung des Domain-Anbieters) und wer das alte Vercel-Projekt besitzt.
2. Der Hauptsitzung Zugriff geben oder selbst im neuen Vercel-Projekt unter „Settings → Domains“ `andreasfashionhair.de` und `www.andreasfashionhair.de` hinzufügen; beim Domain-Anbieter die dort angezeigten DNS-Einträge setzen.
3. Prüfen: `https://www.andreasfashionhair.de/products` im Browser öffnen. Die Adresszeile muss danach `https://andreasfashionhair.com/de/kollektion` zeigen.
4. Den alten Shop erst danach abschalten. Vorher offene Bestellungen des alten Shops abschließen.
5. Die neue Adresse eintragen: Instagram-Profil, Facebook-Seite, WhatsApp-Business-Profil, Visitenkarten, E-Mail-Signatur.
6. Nach Schritt 4.2: in der Search Console für die alte Domain „Einstellungen → Adressänderung“ wählen und die neue Domain angeben. Die Weiterleitung mindestens ein Jahr bestehen lassen (Domain nicht kündigen).

### 4.2 Google Search Console

1. https://search.google.com/search-console öffnen, mit dem Google-Konto des Ateliers anmelden.
2. „Property hinzufügen“ → Typ **Domain** → `andreasfashionhair.com` eingeben.
3. Google zeigt einen TXT-Eintrag (`google-site-verification=…`). Diesen Text an die Hauptsitzung geben; sie trägt ihn bei Vercel ein. Danach „Bestätigen“ klicken (kann einige Minuten dauern).
4. Dasselbe für `andreasfashionhair.de` (für die Adressänderung aus 4.1).
5. Links „Sitemaps“ → `https://andreasfashionhair.com/sitemap.xml` eintragen → „Senden“.
6. Oben in die Suchleiste nacheinander eingeben und jeweils „Indexierung beantragen“: die Startseite `/de`, `/de/extensions`, `/de/kollektion`, zwei Produktseiten.
7. „Einstellungen → Generative KI in der Suche“: prüfen, dass die Website **eingeschlossen** ist (Standard).
8. Nach zwei bis vier Wochen ansehen: „Seiten“ (Fehler bei der Indexierung), „Händlereinträge“ und „Produkt-Snippets“ (Fehler in den Produktdaten), „Leistung“ (Suchanfragen; dort stehen auch die Aufrufe aus KI-Antworten). Befunde an die Hauptsitzung geben.
9. Einmalig drei Adressen im Test für Rich-Suchergebnisse prüfen (https://search.google.com/test/rich-results): eine Extensions-Packung, einen Topper, die Startseite.

### 4.3 Bing Webmaster Tools (für Bing, Copilot und die Suche in ChatGPT)

1. https://www.bing.com/webmasters öffnen, anmelden.
2. „Aus Google Search Console importieren“ wählen (übernimmt Bestätigung und Sitemap).
3. Unter „IndexNow“ prüfen, ob nach `npm run indexnow` (M15) Adressen ankommen.
4. „AI Performance“ zeigt später, wie oft die Seite in Copilot-Antworten als Quelle erscheint.
5. Optional: https://www.bingplaces.com → Eintrag für das Atelier anlegen (kann aus dem Google-Unternehmensprofil importiert werden).

### 4.4 Google-Unternehmensprofil (lokale Suche und Karte)

1. https://business.google.com öffnen → „Unternehmen hinzufügen“.
2. Name genau wie auf der Website: **Andréia's Fashion Hair**. Keine Zusätze wie „Extensions Iserlohn“ (Google sperrt Profile mit Zusätzen im Namen).
3. Kategorie: die treffendste aus Googles Liste wählen, so wenige wie möglich. Nach meinem Wissen gibt es dort Einträge für Perückengeschäfte, Haarverlängerung und Haarersatz; die genaue Bezeichnung in der Liste suchen. Welche passt, hängt davon ab, ob im Atelier auch eingesetzt wird (Rückfrage 12).
4. Adresse: Flehmestr. 2, 58642 Iserlohn. Kommen Kundinnen nur nach Terminabsprache, das im Profil so angeben; Öffnungszeiten nur eintragen, wenn das Atelier dann wirklich besetzt ist.
5. Telefon +49 176 23681585, Website `https://andreasfashionhair.com`.
6. Bestätigung durchführen (Google verlangt meist ein kurzes Video von Eingang, Schild und Arbeitsplatz oder schickt eine Postkarte).
7. Echte Fotos hochladen: Eingang, Arbeitsplatz, Andréia bei der Arbeit, fertige Stücke. Keine KI-bearbeiteten Bilder.
8. Unter „Produkte“ fünf bis zehn Stücke mit Preis und Link eintragen; unter „Leistungen“ Maßanfertigung und Farbberatung.
9. **Überall dieselben Angaben** (Name, Adresse, Telefon in genau dieser Schreibweise): Impressum, Kontaktseite, Unternehmensprofil, Instagram, Facebook, WhatsApp Business.
10. Den Standort-Pin prüfen und der Hauptsitzung die Koordinaten geben (Rechtsklick auf den Pin in Google Maps); sie kommen dann in die Unternehmensdaten (M7).

### 4.5 Echte Kundenstimmen einholen

- **Wo:** im Google-Unternehmensprofil (dort helfen sie der lokalen Suche und sind für Kundinnen glaubwürdig). Im Profil unter „Rezensionen erhalten“ gibt es einen kurzen Link.
- **Wann:** einige Tage nach der Lieferung, persönlich per WhatsApp. Vorschlag: „Liebe Frau …, ich hoffe, Ihr Stück sitzt, wie Sie es sich gewünscht haben. Wenn Sie mögen, schreiben Sie ein paar ehrliche Zeilen: [Link]. Das hilft anderen bei der Entscheidung. Herzlich, Andréia“.
- **Regeln:** jede Kundin fragen, nicht nur die zufriedenen; kein Rabatt, kein Geschenk für eine Bewertung; nichts selbst schreiben oder ändern; auf jede Bewertung kurz und freundlich antworten.
- **Auf der Website** erscheinen Stimmen erst, wenn die Kundin dem schriftlich zustimmt (Vorname genügt) und dabeisteht, wie geprüft wird, dass sie gekauft hat (§ 5b Abs. 3 UWG). Sterne in den Suchergebnissen gibt es für eigene Bewertungen auf der eigenen Seite nicht (Googles Regel); deshalb werden sie auch nicht als Daten ausgezeichnet (Abschnitt 5).

### 4.6 Optional: Google Merchant Center

Kostenlose Produkteinträge im Reiter „Shopping“. Konto unter https://merchants.google.com anlegen, Website bestätigen (gleicher DNS-Weg wie 4.2), Produkte „automatisch von der Website“ übernehmen lassen (liest die Produktdaten aus M8). Erst nach Paket B sinnvoll. Dort Versand und Rückgabe so eintragen wie auf der Seite; Einträge im Merchant Center haben Vorrang vor den Daten der Website.

## 5. Was bewusst nicht gemacht wird und warum

| Nicht | Warum |
| --- | --- |
| Bewertungssterne (`aggregateRating`, `review`) | Es gibt keine erhobenen Bewertungen; erfinden ist ausgeschlossen. Und selbst mit echten: Google zeigt für Bewertungen, die ein Unternehmen über sich selbst sammelt, keine Sterne. |
| Jagd auf FAQ-Suchergebnisse | Google zeigt sie seit 7.5.2026 nicht mehr. Die vorhandenen `FAQPage`-Daten bleiben (sie stimmen mit dem Text überein und schaden nicht), mehr Aufwand fließt nicht hinein. |
| `HowTo`-Daten, Suchfeld-Daten (`SearchAction`) | Beide Darstellungen hat Google abgeschafft (2023 bzw. 2024; aus Wissen, heute nicht erneut geprüft). |
| `VideoObject` auf Produktseiten | Googles Video-Funktionen gelten nur für Seiten, deren Hauptzweck ein einzelnes Video ist; ein Produktfilm gilt als Beiwerk. |
| `priceValidUntil` | Die Preise haben kein Enddatum. Ein erfundenes Datum wäre falsch, ein abgelaufenes blendet den Händlereintrag aus. |
| `lastmod` für Produkte und Rechtstexte | Im Katalog gibt es kein Änderungsdatum. Google wertet das Feld nur, wenn es nachweislich stimmt. |
| `geo`, Gründungsjahr, Facebook-Profil in den Daten | Nicht im Repo belegt (Rückfragen 3–5). |
| `llms-full.txt`, Markdown-Kopien jeder Seite | Kein Anbieter bestätigt die Nutzung, Google ignoriert sie ausdrücklich; doppelte Pflege ohne belegten Nutzen. |
| KI-Crawler aussperren oder bevorzugen | Aussperren kostet Sichtbarkeit in ChatGPT, Claude und Perplexity. Eigene Gruppen in `robots.txt` hätten keinen Vorteil und würden die Sperre von Warenkorb und Kasse für diese Crawler aufheben. |
| Seiten je Stadt („Extensions Dortmund“), je Farbe oder je Suchvariante | Googles Spam-Regel gegen massenhaft erzeugte Seiten; außerdem unwahr, solange es dort kein Angebot gibt. |
| Gefilterte Kollektionsadressen indexieren | Die Technik-Seiten des Ratgebers sind die besseren Einstiege; Filteransichten mit ein bis vier Stücken wären dünne Dubletten. |
| Englische, spanische, portugiesische Pfade (`/en/product/…`) | Hunderte neue Adressen und Weiterleitungen für einen kleinen Effekt; die Wörter stehen in Titel, Überschrift und Text. |
| hreflang nach Ländern (`pt-BR`, `es-MX`, `en-US`) | Es gibt je Sprache eine Fassung; Länder-Varianten ohne eigene Inhalte bringen nichts. |
| Versteckter Text, Begriffslisten, Texte „für die Maschine“ | Verstößt gegen die Richtlinien und gegen den Ton des Ateliers. Google: „kein Umschreiben für KI nötig“. |
| Automatisch erzeugte Ratgeberartikel in Menge | Allgemeinwissen ohne eigene Erfahrung ist genau das, was Google abwertet. Mehr Inhalte erst mit Andréias Antworten (3.5). |
| Analyse-Skripte, Tag-Manager, Bewertungs-Widgets, eingebettete Karten | Kein Drittanbieter im Browser. Messung über Search Console und Bing Webmaster Tools (serverseitig bei Google und Microsoft, nichts im Browser der Kundin). |
| Suchfeld auf der Seite | Bei 60 Stücken leisten Kategorien, Filter und Technik-Finder mehr; lohnt ab etwa 100 Stücken. Der Vorschlag steht für später in Abschnitt 6. |
| Aussagen zu Krankenkasse, Wirkung gegen Haarausfall, Tragedauer in Wochen | Entscheidung der Inhaberin bzw. nicht belegt. |
| `HairSalon` als Unternehmenstyp | Unklar, ob im Atelier eingesetzt wird (Rückfrage 12). |
| Pushen, Live-Änderungen an DNS, Search Console | Nur Hauptsitzung und Inhaberin. |

## 6. Erlebnis, das gern kaufen lässt

Maßstab ist `besucher.md`: Wer kommt, ist vorsichtig, liest am Handy in kurzen Stücken, will sich wiedererkennen, den Preis sehen und fragen können, bevor sie sich festlegt. Vertrauen entscheidet, nicht Rabatt. Gemessen am 1.12.2026 mit 390 × 844 px (Anhang A.4).

**Was schon stimmt:** Die Startseite beantwortet im ersten Bildschirm „Ist das für mich?“ und bietet eine Hauptaktion. Bezahlen nach persönlicher Bestätigung, Widerruf und Lieferzeit stehen direkt am Kaufknopf. Die Hinweise „mit KI bearbeitet“ und „Farbe kann abweichen“ sind ehrlich und sichtbar. Kein Countdown, kein Streichpreis. axe ohne Verstöße; kein waagerechtes Scrollen in vier Sprachen.

Maßnahmen nach Wirkung. In Klammern, wer sie umsetzt; Strang H setzt nur die mit **H** markierten um und meldet die übrigen dem Orchestrator.

| Nr. | Bereich | Befund (belegt) | Maßnahme | Wer |
| --- | --- | --- | --- | --- |
| E1 | Klarheit | Produktseite am Handy: Im ersten Bildschirm stehen nur Brotkrume und Bild. Name bei 850 px, Preis bei 1 026 px, Kaufknopf bei 1 770 px, WhatsApp bei 1 986 px (Bildschirmhöhe 844 px). Zwei der vier Fragen aus `besucher.md` („Was kostet es?“, „Wie frage ich nach?“) bleiben unbeantwortet. | Am Handy Name und Preis über das Bild stellen (eine `<h1>`, Reihenfolge per CSS, kein doppelter Text) oder die Bildhöhe auf etwa 56 % des Bildschirms begrenzen; die ruhige WhatsApp-Zeile direkt unter den Preis. | `shop-conversion` |
| E2 | Vertrauen | Geteilte Produktlinks zeigen ein falsch deklariertes Hochformat-Bild. Die Kundinnen kommen aus WhatsApp und Instagram. | Vorschaubilder im Querformat (M11). | **H** |
| E3 | Vertrauen | Keine einzige echte Stimme; „Über Andréia“ zeigt als „Symbolbild“ gekennzeichnete Bilder statt eines ausgewiesenen Porträts. Bei hohem Preis und Scham ist das der größte fehlende Beleg. | Kundenstimmen über das Unternehmensprofil (4.5), echtes Porträt und Atelierfotos (Rückfrage 7), danach auf „Über Andréia“ und der Startseite zeigen. | Inhaberin, dann `home-design` |
| E4 | Lesbarkeit | Kollektion: 94 % des Textes kleiner als 16 px, 54 % kleiner als 14 px (Kartenname 12,8 px, Preis 13,8 px, Filterbeschriftung 11,2 px). Für Leserinnen ab 60 zu klein. | Name und Preis der Karte mindestens 16 px, Nebenangaben mindestens 14 px, Filterbeschriftungen mindestens 13 px mit vollem Kontrast. | Strang G |
| E5 | Geschwindigkeit | Jede Seite, auch Impressum und 404, trägt rund 110 KB Produktliste im HTML (`CartProvider` erhält alle 60 Stücke); 38–79 % des HTML sind eingebettete Daten. | Dem Warenkorb nur die Stücke geben, die im Warenkorb oder auf der Merkliste liegen (bei Bedarf nachladen). Erwartung: HTML der Textseiten um mehr als die Hälfte kleiner. | `platform` mit `shop-conversion` |
| E6 | Geschwindigkeit | Startseite: Menü öffnen dauert bei gedrosselter CPU 488 ms, davon 307 ms Warten auf den Hauptfaden (Haarfeld); LCP 2,7 s (Ziel 2,5 s); der Film (1 072 KB) lädt sofort. | Haarfeld erst nach dem ersten Bild starten und während Eingaben anhalten; Film mit Standbild beginnen und erst bei Sichtbarkeit laden. | `home-design` (Strang F für `fx/**`) |
| E7 | Klarheit | 25 Fragen über drei Seitentypen verteilt; „Was ist …?“ nirgends in einem Satz. | Fragen-Seite und Ratgeber (M12, M13), Antwort im ersten Satz. | **H** |
| E8 | Klarheit | Der Treffer in der Suche nennt keinen Preis und ist bei 51 von 78 Seiten abgeschnitten. | Titel und Beschreibungen mit Preis und Lieferangabe (M4). | **H** |
| E9 | Bedienung | Kontaktseite: Telefon, E-Mail und WhatsApp sind nur 22 px hoch (Ziel 44 px); Brotkrume der Produktseite 32 px; Lichtschalter der Kollektion 40 px. | Mindesthöhe 44 px über Innenabstand (nur CSS). | `shop-conversion` |
| E10 | Sprache | Der vorbereitete WhatsApp-Text ist auf allen Sprachen deutsch („Hallo Andréia, ich interessiere mich …“), auch auf der portugiesischen Seite. | Auf Portugiesisch den Text portugiesisch, sonst wie von Andréia gewünscht (Rückfrage 6). | Strang A |
| E11 | Lesbarkeit | Startseite: „45 Einzelstücke im Atelier“ in 9,9 px, „Extensions im Atelier“ in 9,6 px; Grundpreis der Vitrine 12,5 px. | Mindestens 12 px für Kennzeichnungen, 14 px für Preisangaben; Stückzahl ganz weglassen, wenn sie wie in „Wonach suchen Sie?“ nicht mehr gewünscht ist. | `home-design` |
| E12 | Barrierefreiheit | Auf jeder Seite steht `<h2>Im Warenkorb` (Schublade) im HTML vor der `<h1>`; die 404-Seite hat im rohen HTML kein `lang`. | Überschrift der Schublade als `<p>` mit `aria-label` am Dialog oder Schublade nach dem Hauptinhalt ausgeben; 404 prüfen. | `shop-conversion`, `platform` |
| E13 | Aufmerksamkeit | Seitenlängen am Handy: Extensions 27 Bildschirme, Startseite 19, Kollektion 17. | Kein Kürzen von Inhalt, aber Sprungmarken oben („Zu den Techniken“, „Zu den Fragen“) und die neuen kurzen Seiten als Abkürzung verlinken. | B, `home-design` |
| E14 | Finden | Keine Suche. | Zurückgestellt (Abschnitt 5). Wenn später gewünscht: Suchfeld im Menü über die schon geladene Produktliste, Treffer nach Name, Farbe, Technik, Länge; ohne Drittanbieter. | später |

**Reihenfolge der Empfehlung:** E1, E3, E4 (Kaufentscheidung am Handy), dann E2, E7, E8 (kommen mit Strang H), dann E5, E6 (Geschwindigkeit), dann E9–E13.

**Barrierefreiheit rechtlich:** Das Barrierefreiheitsstärkungsgesetz gilt seit 28.6.2025 für Online-Shops; Kleinstunternehmen, die Dienstleistungen erbringen, sind nach meinem Wissen ausgenommen (heute nicht nachgeprüft, Einordnung durch `legal-compliance`). Unabhängig davon ist Lesbarkeit hier Kaufvoraussetzung.

## 7. Recherche: Stand 1.12.2026

Einordnung: **belegt** = steht so in der Originalquelle (Anhang B); **Praxis** = verbreitet und plausibel, aber ohne feste Zusage der Suchmaschine; **Spekulation** = wird behauptet, ist nicht belegt.

| Thema | Stand | Einordnung |
| --- | --- | --- |
| Händlereinträge (`Product`/`Offer`) | Pflicht: `name`, `image`, `offers` mit Preis > 0 und Währung. Empfohlen: `availability`, `shippingDetails`, `hasMerchantReturnPolicy`, `itemCondition`, `priceValidUntil`, `sku`, `brand`, `color`, `material`. Nur Seiten, auf denen man kaufen kann. Grundpreis über `UnitPriceSpecification` mit `referenceQuantity` (ausdrücklich für die EU). | belegt [B1] |
| Verfügbarkeit | Erlaubt: `BackOrder`, `Discontinued`, `InStock`, `InStoreOnly`, `LimitedAvailability`, `OnlineOnly`, `OutOfStock`, `PreOrder`, `PreSale`, `SoldOut`. `MadeToOrder` nicht. `PreOrder` nur für noch nicht erschienene Ware. | belegt [B1, B18] |
| Rückgabe und Versand | Seit 2025 als Regel des Unternehmens möglich (`hasMerchantReturnPolicy`, `hasShippingService`), je auf einer Seite; am Angebot nur für Abweichungen; Angaben im Merchant Center haben Vorrang. Wertgrenzen („kostenlos ab …“) sind nur für die Unternehmensebene beschrieben. | belegt [B2, B3] |
| Unternehmen | `OnlineStore` für Shops, genauester `LocalBusiness`-Typ für Geschäfte vor Ort; Daten auf Startseite oder „Über uns“, nicht auf jeder Seite; Logo mindestens 112 × 112 px. | belegt [B4, B5] |
| Name der Website | `WebSite` mit `name`/`alternateName` auf der Startadresse; bei Weiterleitung zählt das Ziel; ein Name je Domain. | belegt [B6] |
| Favicon | Formate BMP, GIF, ICO, PNG, JPEG, PPM, TIFF (seit 28.8.2026 ausdrücklich aufgelistet); SVG fehlt in der Liste. | belegt [B7] |
| FAQ-Suchergebnisse | Seit 7.5.2026 nicht mehr angezeigt, Dokumentation am 15.6.2026 entfernt. | belegt [B8] |
| Videos | Video-Funktionen nur für Seiten, deren Hauptzweck ein Video ist; Produktseite mit Film ausdrücklich nicht. | belegt [B9] |
| Bewertungen | Sterne nicht für Bewertungen, die ein Unternehmen über sich selbst sammelt oder einbettet; Bewertungen müssen von Nutzern stammen und auf der Seite sichtbar sein. | belegt [B10] |
| hreflang | Jede Fassung nennt sich selbst und alle anderen, gegenseitig, mit vollständigen Adressen; `x-default` für Nutzer ohne passende Sprache; HTML und Sitemap gleichwertig. | belegt [B11] |
| Filteradressen | Empfehlung: gar nicht crawlen lassen (`robots.txt`) oder, wenn doch, leere Kombinationen mit 404; Canonical und `nofollow` gelten als schwächer. Zu `noindex` schweigt die Seite. | belegt [B12]; unsere Lösung `noindex, follow` ist Praxis |
| Sitemap | `lastmod` nur, wenn nachweislich richtig; `priority` und `changefreq` werden ignoriert. | belegt [B13] |
| Core Web Vitals | „Gut“: LCP ≤ 2,5 s, INP ≤ 200 ms, CLS ≤ 0,1. | aus Wissen (web.dev), unverändert seit 2024 |
| KI-Antworten bei Google | Keine zusätzlichen Anforderungen, kein Sonder-Markup, keine KI-Dateien. Voraussetzung: indexiert und mit Textausschnitt anzeigbar. Empfohlen: Text im HTML, Daten passend zum sichtbaren Text, interne Links, gute Seitenerfahrung, Merchant Center und Unternehmensprofil aktuell. „Mythen“ laut Google: `llms.txt`, Zerstückeln, Umschreiben für KI, gekaufte Erwähnungen, Überschätzen strukturierter Daten. Einstellung „Generative KI in der Suche“ seit 31.8.2026 für alle, Standard: eingeschlossen. | belegt [B14, B15, B16] |
| KI-Antworten bei Microsoft | Fragen als Überschriften, Antwort in ein bis zwei für sich stimmenden Sätzen, Listen und Tabellen, Titel/H1/Beschreibung im Einklang, wichtige Antworten nicht in Reitern verstecken, IndexNow, aktuelle Inhalte. | belegt [B19, B20] (Empfehlung des Anbieters, keine Messung) |
| Crawler der KI-Dienste | `OAI-SearchBot` entscheidet über die Suche in ChatGPT, `GPTBot` über Training, `ChatGPT-User` handelt im Auftrag eines Nutzers. Anthropic: `ClaudeBot` (Training), `Claude-SearchBot`, `Claude-User`; alle achten `robots.txt`. Perplexity: `PerplexityBot` (Suche, kein Training), `Perplexity-User`. | belegt [B21, B22, B23] |
| `llms.txt` | Vorschlag von 2024, kein Standard; kein Anbieter bestätigt, die Datei beim Antworten zu lesen; Google ignoriert sie. | belegt [B15, B24]; Nutzen: Spekulation |
| Was in KI-Antworten zitiert wird | Rund 38 % der in AI Overviews zitierten Seiten stehen auch unter den ersten zehn Treffern (Ahrefs, März 2026; andere Messungen nennen andere Werte). Zitate, Zahlen und Quellenangaben erhöhten in einem Versuch die Sichtbarkeit um „bis zu 40 %“ (GEO-Studie, 2024, Laborbedingungen). | Studien Dritter [B25, B26]; als Richtung brauchbar, nicht als Zusage |
| IndexNow | Meldung per `POST` mit Schlüssel-Datei; Bing und Partner, Google nicht. | belegt [B27] |
| Lokale Suche | Unternehmensprofil nur für Geschäfte mit Kundenkontakt vor Ort oder beim Kunden; Name wie im echten Leben, keine Zusätze; wenige Kategorien; bei Terminbetrieb keine festen Zeiten nötig. | belegt [B28] |
| Begriffe pt-BR, es | „mega hair“, „fita adesiva“, „queratina“, „tic tac“ als Handelsbegriffe in Brasilien; „extensiones de clip/adhesivas/de queratina“, „cortina“ im Spanischen. | belegt durch Sprachgebrauch großer Marktplätze [B29, B30]; Suchvolumen nicht gemessen |
| Titel- und Beschreibungslängen (60/155 Zeichen) | Google nennt keine feste Länge; längere Texte werden gekürzt. | Praxis |
| Preis und Lieferangabe in der Beschreibung | Erhöht die Klickrate bei Kaufabsicht. | Praxis |

## 8. Rückfragen an die Inhaberin

1. **Alte Adresse:** Wer verwaltet `andreasfashionhair.de`, und ab wann darf sie auf die neue Seite weiterleiten? Gehen dort noch Bestellungen ein?
2. **Bestand:** 52 von 60 Stücken sind nicht abgeglichen und stehen als „begrenzt verfügbar“ in den Daten. Welche sind sicher da?
3. **Facebook:** Wie lautet die Adresse der Facebook-Seite (nicht der Teilen-Link)?
4. **Gründung:** In welchem Jahr wurde das Atelier gegründet?
5. **Standort:** Stimmt der Pin in Google Maps für Flehmestr. 2 (Koordinaten aus Schritt 4.4)?
6. **Sprachen:** In welchen Sprachen berät Andréia (Deutsch, Portugiesisch; auch Spanisch oder Englisch)? In welcher Sprache soll die vorbereitete WhatsApp-Nachricht ankommen?
7. **Fotos:** Gibt es ein echtes Porträt und echte Bilder aus dem Atelier, die gezeigt werden dürfen?
8. **Freigabe:** Liest Andréia die Ratgebertexte und dürfen sie danach „Geprüft von Andréia Pereira Da Costa“ tragen?
9. **Impressum:** Soll Andréia als inhaltlich Verantwortliche für den Ratgeber genannt werden (§ 18 Abs. 2 MStV)? Empfehlung: ja; Umsetzung durch `legal-compliance`.
10. **KI-Training:** Dürfen KI-Anbieter die Texte der Seite auch zum Training nutzen (Standard heute: ja)? Die Sichtbarkeit in den KI-Suchen bleibt in beiden Fällen.
11. **Erfahrung:** Antworten auf die Fragen in Abschnitt 3.5 (Tragedauer, Pflege, Mengen, Ablauf im Atelier).
12. **Leistungen vor Ort:** Setzt Andréia Extensions selbst ein und passt sie Haarteile an der Kundin an? Davon hängen die Kategorie im Unternehmensprofil und der Unternehmenstyp in den Daten ab.
13. **Kundenstimmen:** Gibt es schon schriftliche Rückmeldungen von Kundinnen, die mit Einwilligung gezeigt werden dürfen?

## Anhang A: Belege der Bestandsaufnahme

### A.1 Fehler

| Nr. | Fehler | Beleg |
| --- | --- | --- |
| F1 | Alte Domain läuft parallel | `curl -I https://www.andreasfashionhair.de/` → 200, alter Shop (Nuxt), Titel „Home - Andrea's Fashion Hair“, eigene Sitemap mit `/products`, `/about` …; `/products` → 200. Keine Weiterleitung auf `.com`. |
| F2 | `llms.txt` veraltet | `public/llms.txt`, live unter `/llms.txt`: Titel „Andrea's Fashion Hair“, alle Links `https://www.andreasfashionhair.de/…`, „auch auf Englisch“, Extensions fehlen. |
| F3 | Kategorieseiten widersprüchlich | `/de/kollektion?kategorie=extensions`: Canonical mit Parameter; hreflang-Alternativen und `og:url` ohne (`generateMetadata` in `kollektion/page.tsx` überschreibt nur `canonical`). Die Sitemap nennt die Parameter-Adressen. |
| F4 | Manifest nicht erreichbar | `/manifest.webmanifest` → 307 `/en/manifest.webmanifest` → 404. Matcher in `src/proxy.ts`: `.*\.[a-zA-Z0-9]{2,5}$`, `webmanifest` hat 11 Zeichen. Jede Seite verlinkt die Datei. `src/app/manifest.ts`: Beschreibung ohne Extensions. |
| F5 | Kein `favicon.ico` | `/favicon.ico` → 404; vorhanden sind `icon.svg` und `apple-icon.png`. |
| F6 | Leere Kategorie indexierbar | `/de/kollektion?kategorie=pflege` → 200, eigenes Canonical, Text „Kein Stück verfügbar … 0 Stücke in dieser Auswahl“. |
| F7 | `og:image` der Produktseiten | Seite 431: `/assets/products/431-1.webp` (3:4, WebP, 290 KB), deklariert 1200 × 630 (`pageMetadata`). |
| F8 | Startadresse gegen x-default | `/` → 307 `/en` für Googlebot, bingbot, GPTBot, OAI-SearchBot, ChatGPT-User, ClaudeBot, Claude-SearchBot, PerplexityBot (kein `Accept-Language`); `x-default` zeigt auf `/de`. |
| F9 | Unternehmensdaten | `organizationJsonLd()`: `inLanguage` an `LocalBusiness` (dort nicht definiert); `sameAs` mit `facebook.com/share/1AaTrmeRaS/…` (Teilen-Link). |
| F10 | Maßanfertigung als `PreOrder` | Seite 238: `availability: https://schema.org/PreOrder`; laut Google nur für noch nicht erschienene Ware. |

### A.2 Lücken

| Nr. | Lücke | Beleg |
| --- | --- | --- |
| L1 | Produktdaten ohne Versand und Rückgabe | Alle 60 Produktseiten: `Offer` ohne `shippingDetails`, `hasMerchantReturnPolicy`; keine Merkmale, kein Grundpreis. |
| L2 | Kein `WebSite`-Datensatz | Startseite: nur `Store`+`LocalBusiness` und `FAQPage`. |
| L3 | „Über Andréia“ ohne Daten | Kein JSON-LD auf `/de/ueber-andrea`. |
| L4 | Kollektion ohne Liste | Nur `BreadcrumbList` (bewusst so belassen: Google empfiehlt Produktdaten nicht für Listen). |
| L5 | Filme nicht ausgezeichnet | Acht Stücke mit Film (422, 425, 426, 429–433), kein `VideoObject` (bewusst so belassen, Abschnitt 5). |
| L6 | Titel und Beschreibungen | 46 von 78 Titeln über 60 Zeichen (bis 101); 51 von 78 Beschreibungen über 160 Zeichen (bis 319). Doppelte Titel: 416/186, 200/17, 63/53. Doppelte Beschreibungen: 263/256, 63/53. |
| L7 | Suchbegriffe | Vorkommen in allen Texten je Sprache: de „Haarverlängerung“ 0, „Haarverdichtung“ 0, „Haartopper“ 0, „Extensions“ 74, „Topper“ 138; pt „mega hair“ 0, „tic tac“ 0, „extensões“ 82; es „extensiones“ 83, „prótesis capilar“ 2; en „lace front“ 0, „front lace“ 12, „thinning“ 0. |
| L8 | Kein Einstieg für „Was ist …?“ | Sieben Techniken nur als Kapitel von `/extensions`; kein Glossar, keine Fragen-Seite; Fußzeilen-Link „Häufige Fragen“ → `/#fragen`. |
| L9 | Alt-Texte der Startseite | 53 von 58 `<img>` mit `alt=""`; davon 16 Menü-Zeichnungen (richtig), aber auch die Produktbilder der Vitrine und der Topper-Karten. Kollektion und Produktseite: Alt-Texte vorhanden. |
| L10 | Sitemap | 312 Adressen, kein `<lastmod>`, keine Bild-Einträge. |
| L11 | Keine Suche | Kein Suchfeld im Code. |
| L12 | Konten | Kein Bestätigungs-Tag für Search Console oder Bing im HTML, kein Hinweis auf ein Unternehmensprofil im Repo. |

Kleinigkeiten: `Host:`-Zeile in `robots.txt`; `<h2>Im Warenkorb` vor der `<h1>`; Pfade in allen Sprachen deutsch; `robots.txt` sperrt Warenkorb und Kasse, die zugleich `noindex` tragen (harmlos).

### A.3 Ladezeit (Playwright, 412 × 823, CPU 4-fach gedrosselt, 1,6 Mbit/s, 150 ms RTT)

| Seite | TTFB | LCP | CLS | TBT | Übertragen | davon JS | Schriften |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `/de` | 0,98 s | 2,7 s (Logo) | 0,000 | 333 ms | 1 935 KB (Film 1 072 KB) | 197 KB | 6 Dateien, 176 KB |
| `/de/extensions` | 0,58 s | 2,2 s (Einleitungstext) | 0,057 | 222 ms | 1 809 KB (Film 1 054 KB) | 267 KB | 6 Dateien, 176 KB |
| `/de/produkt/…-431` | 0,58 s | 2,1 s (Hauptbild) | 0,000 | 153 ms | 737 KB | 194 KB | 6 Dateien, 176 KB |

- Gemessen über den Proxy der Sitzung, daher eher zu langsam als zu schnell. Feldwerte echter Besucherinnen (Chrome UX Report) gibt es für die neue Domain noch nicht.
- INP-Näherung (echte Tipps bei gedrosselter CPU): Menü öffnen auf der Startseite 488 ms (307 ms Wartezeit), auf der Kollektion 264 ms; „In den Warenkorb“ 256 ms; Frage aufklappen 144 ms.
- HTML 144–426 KB unkomprimiert (48–56 KB übertragen), 38–79 % eingebettete React-Daten; die 404-Seite 113 KB.
- Antwortzeit des Servers ohne Drosselung 0,27–0,60 s.

### A.4 Erlebnis am Handy (Playwright, 390 × 844, reduzierte Bewegung)

| Seite | Länge | Text unter 16 px | Text unter 14 px | Erster Bildschirm |
| --- | --- | --- | --- | --- |
| Startseite | 19,4 Bildschirme | 33 % | 18 % | Titel, Einleitung, Hauptknopf, „Wonach suchen Sie?“ |
| Kollektion | 17,4 | 94 % | 54 % | Titel, Einleitung, Lichtschalter, Kategorien, Filter |
| Extensions | 26,6 | 40 % | 15 % | Titel, Einleitung, „ab 54,00 € je Packung“ |
| Produkt 431 | 10,7 | 25 % | 15 % | Brotkrume, Bild, Vorschaubilder; Name bei 850 px, Preis 1 026 px, Kaufknopf 1 770 px, WhatsApp 1 986 px |
| Produkt 414 | 8,4 | 29 % | 15 % | wie 431; Name 760 px, Preis 868 px, Kaufknopf 1 798 px |
| Über Andréia | 11,4 | 14 % | 14 % | Titel, Einleitung, Kapitelleiste |
| Kontakt | 3,2 | 27 % | 11 % | Titel, Atelier, Telefon, E-Mail, WhatsApp (Links 22 px hoch) |

Kein waagerechtes Scrollen, auch nicht auf Portugiesisch.

### A.5 Was nicht geprüft werden konnte

- Daten der Search Console und der Bing Webmaster Tools (kein Zugang): Indexierungsstand, Suchanfragen, Fehlerberichte, Verweise auf die alte Domain.
- Suchvolumen je Begriff (kein Keyword-Werkzeug angebunden).
- Ob es ein Google-Unternehmensprofil gibt und was darin steht.
- Googles Test für Rich-Suchergebnisse (braucht einen angemeldeten Browser bei Google); geprüft wurde stattdessen gegen die Dokumentation.
- Die echte Linkvorschau in WhatsApp, Instagram und iMessage.
- Ob die Online-Kasse live offen ist (hängt an Umgebungsvariablen; der Warenkorb arbeitet im Browser).
- Feldwerte der Core Web Vitals (neue Domain, noch keine Daten).
- Verhalten von Vercels Bot-Schutz gegenüber echten Crawler-Adressen (getestet wurde nur der User-Agent).

## Anhang B: Quellen (abgerufen am 1.12.2026)

- [B1] Google, Händlereinträge: https://developers.google.com/search/docs/appearance/structured-data/merchant-listing
- [B2] Google, Rückgaberegeln: https://developers.google.com/search/docs/appearance/structured-data/return-policy
- [B3] Google, Versandregeln: https://developers.google.com/search/docs/appearance/structured-data/shipping-policy
- [B4] Google, Organisation: https://developers.google.com/search/docs/appearance/structured-data/organization
- [B5] Google, Lokales Unternehmen: https://developers.google.com/search/docs/appearance/structured-data/local-business
- [B6] Google, Name der Website: https://developers.google.com/search/docs/appearance/site-names
- [B7] Google, Favicon: https://developers.google.com/search/docs/appearance/favicon-in-search
- [B8] Google, Änderungen der Dokumentation (FAQ-Ende 8.5. und 15.6.2026, `llms.txt` 15.6.2026, Favicon 28.8.2026): https://developers.google.com/search/updates
- [B9] Google, Videos: https://developers.google.com/search/docs/appearance/video
- [B10] Google, Bewertungs-Snippets: https://developers.google.com/search/docs/appearance/structured-data/review-snippet
- [B11] Google, Sprachfassungen (hreflang): https://developers.google.com/search/docs/specialty/international/localized-versions
- [B12] Google, Facetten und Filter: https://developers.google.com/search/docs/crawling-indexing/crawling-managing-faceted-navigation
- [B13] Google, Sitemaps: https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap
- [B14] Google, KI-Funktionen und Ihre Website: https://developers.google.com/search/docs/appearance/ai-features
- [B15] Google, Leitfaden zur Optimierung für generative KI (15.5.2026): https://developers.google.com/search/docs/fundamentals/ai-optimization-guide
- [B16] Google, Einstellung „Generative KI in der Suche“: https://support.google.com/webmasters/answer/16908024
- [B17] Google, Produkt-Snippets: https://developers.google.com/search/docs/appearance/structured-data/product-snippet
- [B18] Google Merchant Center, Verfügbarkeit: https://support.google.com/merchants/answer/6324448
- [B19] Microsoft, Inhalte für KI-Antworten (8.10.2025): https://about.ads.microsoft.com/en/blog/post/october-2025/optimizing-your-content-for-inclusion-in-ai-search-answers
- [B20] Bing, AI Performance in den Webmaster Tools (10.2.2026): https://blogs.bing.com/webmaster/February-2026/Introducing-AI-Performance-in-Bing-Webmaster-Tools-Public-Preview
- [B21] OpenAI, Crawler: https://developers.openai.com/api/docs/bots
- [B22] Anthropic, Crawler: https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler
- [B23] Perplexity, Crawler: https://docs.perplexity.ai/guides/bots
- [B24] `llms.txt`, Vorschlag: https://llmstxt.org/
- [B25] Ahrefs, Zitate in AI Overviews (2.3.2026): https://ahrefs.com/blog/ai-overview-citations-top-10/
- [B26] Aggarwal u. a., „GEO: Generative Engine Optimization“ (KDD 2024): https://arxiv.org/abs/2311.09735
- [B27] IndexNow, Dokumentation: https://www.indexnow.org/documentation
- [B28] Google, Richtlinien für Unternehmensprofile: https://support.google.com/business/answer/3038177
- [B29] Mercado Livre, Begriffe zu mega hair: https://www.mercadolivre.com.br/blog/diferenca-entre-mega-hair-e-aplique
- [B30] Treatwell España, Arten von Extensiones: https://www.treatwell.es/in-the-glow/extensiones-de-pelo/

Messskripte dieser Bestandsaufnahme (curl-Auswertung, Sitemap-Crawl, Playwright-Messungen) liegen nicht im Repo; `scripts/seo-check.mjs` (M16) ersetzt sie dauerhaft.
