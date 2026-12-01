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
