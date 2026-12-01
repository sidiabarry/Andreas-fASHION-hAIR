# SEO- und AEO-Plan (Strang H)

Stand 1.12.2026 · Autor: Planungs-Agent Strang H · Umsetzung: ein Agent, ohne Rückfrage, nur mit diesem Plan und dem Repo.

Geprüft: Live-Seite https://andreasfashionhair.com am 1.12.2026 mit `curl` (rohes HTML ohne JavaScript, alle 78 deutschen Adressen der Sitemap) und Playwright (Chromium, gedrosselt wie Lighthouse mobil, 390 × 844 für das Erlebnis am Handy); Code auf dem Stand `56d6e80`. Recherche am 1.12.2026 in den Originalquellen (Abschnitt 7, Links im Anhang B).

Auftrag der Auftraggeberin: „mache diese Website AEO und SEO stark nach den besten tricks die im Internet zu finden sind mach diese Website von sich aus zu einer perfekten erfahrung wo leute gerne einkaufen“, ergänzt um: „Vergiss nicht die Besucherpsychologie und die Demografie im Kopf zu haben, Verhaltensweisen, Attention Span, das komplette Paket.“

**Die ehrliche Kurzfassung zu den „besten Tricks“:** Google sagt seit Mai 2026 ausdrücklich, dass es für KI-Antworten keine Sondertricks gibt (keine `llms.txt`, kein Spezial-Markup, kein Umschreiben „für KI“) und dass die FAQ-Sterne in der Suche seit 7.5.2026 abgeschafft sind. Was nachweislich wirkt, ist unspektakulär: eine einzige, fehlerfreie Adresse je Inhalt, vollständige Händlerdaten, Antworten als Text im HTML, eigene Inhalte aus erster Hand, eine schnelle Seite, ein gepflegtes Unternehmensprofil. Genau das plant dieses Dokument, in dieser Reihenfolge.

## 0. Leitplanken für den Umsetzer

- **Harte Regeln** aus `CLAUDE.md` gelten unverändert: nichts erfinden, keine Heilversprechen, keine Krankenkassen-Aussagen, kein Drittanbieter im Browser, JSON-LD nur über `src/components/JsonLd.tsx`, Server Components, jede sichtbare Zeichenkette in `src/messages/<lang>.json` für de, en, es, pt.
- **Besucherinnen als Maßstab** (`docs/arbeitsnotizen/besucher.md`): diskrete, würdige Sprache; die Antwort steht im ersten Satz; Handy zuerst; kurze Absätze (höchstens 3–4 Zeilen am Handy); Fließtext mindestens 16 px; Ziele mindestens 44 px; nichts drängt. Jede neue Seite dieses Plans wird daran gemessen (Abnahme je Maßnahme).
- **Was angefasst werden darf:**
  - `src/lib/seo.ts`, `src/lib/jsonld.ts`, `src/app/sitemap.ts`, `src/app/robots.ts`, `src/app/manifest.ts`, `src/proxy.ts` (nur der Matcher), `next.config.ts` und `src/lib/legacy-redirects.ts` (nur Weiterleitungen), `src/messages/**`, `tests/unit/**`, `scripts/**` (neue Skripte), `public/**`.
  - In Seiten-Dateien (`src/app/[locale]/**/page.tsx`) **nur** `generateMetadata` und die Einbindung von `<JsonLd …>`.
  - Neue Inhalte nur als **neue Routen und neue Komponenten**: `src/app/[locale]/ratgeber/**`, `src/app/[locale]/fragen/**`, `src/components/ratgeber/**`, `src/app/llms.txt/route.ts`, `src/app/[locale]/produkt/[slug]/opengraph-image.tsx`.
  - `src/components/site/Footer.tsx`: nur zwei Links ergänzen bzw. umhängen (M12, M13).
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
