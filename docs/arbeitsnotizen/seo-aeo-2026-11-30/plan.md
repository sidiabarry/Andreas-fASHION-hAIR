# SEO- und AEO-Plan (Strang H)

Stand: 1.12.2026 · **Zwischenstand: Abschnitt 1 (Bestandsaufnahme) fertig; Recherche und Maßnahmen folgen in den nächsten Commits.**

Geprüft: Live-Seite https://andreasfashionhair.com am 1.12.2026 mit `curl` (rohes HTML ohne JavaScript, alle 78 deutschen Adressen der Sitemap) und Playwright (Chromium, gedrosselt wie Lighthouse mobil); Code auf dem Stand `7070f27`.

## 1. Kurzbefund

### 1.1 Was gut ist (belegt)

- **Alles Wichtige steht ohne JavaScript im HTML.** Produktseite 431: Preis „390,00 €“, Grundpreis „/ 1 kg“, Lieferzeit, Widerruf und vier Fragen samt Antworten als `<details><summary>` im Server-HTML. Sichtbarer Text im rohen HTML: Startseite 1 935 Wörter, Extensions-Seite 2 926, Produktseite 431 1 355.
- **Canonical und hreflang** (de, en, es, pt, x-default) auf jeder Seite, absolut und selbstbezüglich (`src/lib/seo.ts`).
- **Eine Adresse je Seite:** `www.` → 308, `andreas-fashion-hair.vercel.app` → 308, `http://` → 308, `/de/` → 308 auf `/de`; alte Shop-Pfade (`/products` → 308 `/de/kollektion`); entfernte Sprache `/fr/…` → 307 in die erkannte Sprache.
- **Echte 404** für unbekannte Adressen (`/de/gibtsnicht`, `/de/produkt/gibtsnicht`), umbenannte Stücke leiten dauerhaft weiter (`movedProduct()`).
- **Strukturierte Daten vorhanden und fehlerfrei lesbar:** `Store`+`LocalBusiness` (Start, Kontakt), `FAQPage` (Start 8 Fragen, Extensions 10 Fragen), `Product`+`Offer` (60 Produktseiten), `BreadcrumbList` (Kollektion, Kategorien, Extensions, Produkt, Maßanfertigung).
- **Filter sauber gelöst:** `?methode=`, `?farbe=`, `?laenge=` → `noindex, follow` mit Canonical auf die Kategorie; `?sortierung=` und unbekannte Parameter → Canonical auf die Kollektion; Warenkorb, Kasse, Merkliste, Bestellung `noindex`. Gefilterte Adressen stehen nicht in der Sitemap.
- **Sitemap** mit 312 Adressen (78 Pfade × 4 Sprachen) und hreflang je Eintrag; `robots.txt` verweist darauf.
- **Crawler kommen durch:** Googlebot, bingbot, GPTBot, OAI-SearchBot, ChatGPT-User, ClaudeBot, Claude-SearchBot, PerplexityBot erhalten für `/de/extensions` jeweils 200 (User-Agent-Test mit `curl`).
- Genau eine `<h1>` je Seite, kein `<img>` ohne `alt`-Attribut, keine verwaisten Seiten (jede Adresse der Sitemap hat mindestens zwei eingehende interne Links).
- **Ladezeit im grünen Bereich** (Abschnitt 1.4).

### 1.2 Was falsch ist (Fehler, belegt)

| Nr. | Fehler | Beleg |
| --- | --- | --- |
| F1 | `llms.txt` ist veraltet und zeigt auf die falsche Domain | `public/llms.txt`, live unter `/llms.txt`: Titel „Andrea's Fashion Hair“, alle Links `https://www.andreasfashionhair.de/…`, „auch auf Englisch“ (heute de/en/es/pt), Extensions fehlen |
| F2 | Web-App-Manifest nicht erreichbar | `/manifest.webmanifest` → 307 `/en/manifest.webmanifest` → 404. Ursache: Der Matcher in `src/proxy.ts` nimmt nur Endungen mit 2–5 Zeichen aus (`.*\.[a-zA-Z0-9]{2,5}$`), `webmanifest` hat 11. Jede Seite verlinkt die Datei (`<link rel="manifest">`). Inhalt zudem veraltet (`src/app/manifest.ts`: Beschreibung ohne Extensions). |
| F3 | Kategorieseiten: hreflang und `og:url` widersprechen dem Canonical | `/de/kollektion?kategorie=extensions`: Canonical mit `?kategorie=extensions`, hreflang-Alternativen und `og:url` aber `/…/kollektion` ohne Parameter. `generateMetadata` in `kollektion/page.tsx` überschreibt nur `canonical`. Die Sitemap nennt die Parameter-Adressen: zwei widersprüchliche hreflang-Quellen. |
| F4 | Leere Kategorie ist indexierbar | `/de/kollektion?kategorie=pflege` → 200 mit eigenem Canonical und dem Text „Kein Stück verfügbar … 0 Stücke in dieser Auswahl“ (Kategorie ohne sichtbare Stücke; nicht in der Sitemap). Für Google ein „Soft 404“. |
| F5 | Alte Domain läuft parallel weiter | `https://www.andreasfashionhair.de/` → 200, alter Shop (Nuxt), Titel „Home - Andrea's Fashion Hair“, eigene Sitemap. Keine Weiterleitung auf `.com`. Die Weiterleitungen aus `src/lib/legacy-redirects.ts` greifen erst, wenn die alte Domain auf dieses Projekt zeigt. Zwei Shops mit zwei Schreibweisen des Namens konkurrieren. |
| F6 | `/favicon.ico` → 404 | Es gibt nur `src/app/icon.svg` und `apple-icon.png`. |
| F7 | Produktbild als `og:image` mit falschen Maßen | Produktseite 431: `og:image` = `/assets/products/431-1.webp` (Hochformat 3:4, WebP), deklariert als 1200 × 630 (`pageMetadata` in `src/lib/seo.ts`). |
| F8 | Startadresse und x-default widersprechen sich | `/` leitet jeden Crawler (kein `Accept-Language`) mit 307 auf `/en`; `x-default` zeigt auf `/de`. |
| F9 | Ungültige Angabe in den Unternehmensdaten | `organizationJsonLd()` setzt `inLanguage` an `LocalBusiness` (gibt es dort nicht); `sameAs` enthält einen Facebook-Teilen-Link (`facebook.com/share/…`) statt der Profiladresse. |

### 1.3 Was fehlt (belegt)

| Nr. | Lücke | Beleg |
| --- | --- | --- |
| L1 | Produktdaten ohne Versand und Rückgabe | `Offer` ohne `shippingDetails` und `hasMerchantReturnPolicy`; kein `priceValidUntil`, keine Merkmale (`color`, `material`, Länge, Gewicht), kein Grundpreis. Maßanfertigung als `PreOrder`. |
| L2 | Kein `WebSite`-Datensatz | Startseite: nur `Store`+`LocalBusiness` und `FAQPage`. Der Name der Website für die Suche ist nicht ausgezeichnet. |
| L3 | Fragen der Produktseiten nicht ausgezeichnet | 60 Produktseiten mit „Häufige Fragen“ im HTML, aber ohne `FAQPage`. |
| L4 | „Über Andréia“ ohne strukturierte Daten | Kein `Person`/`AboutPage`; die Inhaberin ist für Maschinen nicht als Person mit Bezug zum Unternehmen erkennbar. |
| L5 | Kollektion ohne Liste | Kollektion und Kategorien: nur `BreadcrumbList`, keine `ItemList`/`CollectionPage`. |
| L6 | Filme nicht ausgezeichnet | Acht Stücke mit Produktfilm (422, 425, 426, 429–433), kein `VideoObject`. |
| L7 | Titel und Beschreibungen zu lang oder doppelt | 46 von 78 Titeln über 60 Zeichen (bis 101), 51 von 78 Beschreibungen über 160 Zeichen (bis 319). Doppelte Titel: 416/186, 200/17, 63/53. Doppelte Beschreibungen: 263/256, 63/53. |
| L8 | Kein Einstieg für „Was ist …?“-Fragen | Die sieben Techniken stehen nur als Abschnitte der Extensions-Seite; keine eigene Adresse je Technik, kein Glossar. Versand, Rückgabe und Bezahlung haben keine Fragen-Seite. |
| L9 | Bilder der Startseite ohne Alt-Text | 53 von 58 `<img>` mit `alt=""`; davon 16 Menü-Zeichnungen (Schmuck, richtig), aber auch die Produktbilder der Vitrine und der Topper-Karten. |
| L10 | Sitemap ohne Änderungsdatum und ohne Bilder | Kein `<lastmod>`, keine Bild-Einträge; `changefreq`/`priority` werden von Google nicht ausgewertet. |
| L11 | Keine Suche auf der Seite | Kein Suchfeld im Code (`grep` nach `type="search"`/`role="search"`: kein Treffer). |
| L12 | Kein Google-Unternehmensprofil, keine Search Console belegt | Im Repo kein Bestätigungs-Tag und kein Hinweis; nur von der Inhaberin zu klären. |

Kleinere Punkte: `Host:`-Zeile in `robots.txt` (kein Standard, wird ignoriert); `<h2>Im Warenkorb` steht im HTML vor der `<h1>`; Pfade sind in allen Sprachen deutsch (`/en/produkt/clip-in-extensions-55-cm-kupferbraun-…`); der vorbereitete WhatsApp-Text ist auf allen Sprachen deutsch.

### 1.4 Ladezeit (Playwright, 412 × 823, CPU 4-fach gedrosselt, 1,6 Mbit/s, 150 ms RTT)

| Seite | TTFB | LCP | CLS | TBT | Übertragen | davon JS | Schriften |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `/de` | 0,98 s | 2,7 s (Logo) | 0,000 | 333 ms | 1 935 KB (Film 1 072 KB) | 197 KB | 6 Dateien, 176 KB |
| `/de/extensions` | 0,58 s | 2,2 s (Einleitungstext) | 0,057 | 222 ms | 1 809 KB (Film 1 054 KB) | 267 KB | 6 Dateien, 176 KB |
| `/de/produkt/…-431` | 0,58 s | 2,1 s (Hauptbild) | 0,000 | 153 ms | 737 KB | 194 KB | 6 Dateien, 176 KB |

- Richtwerte „gut“: LCP ≤ 2,5 s, CLS ≤ 0,1, INP ≤ 200 ms. Produkt- und Extensions-Seite liegen darunter, die Startseite knapp darüber (Messung über den Sitzungs-Proxy, daher eher zu langsam als zu schnell).
- **INP-Näherung** (echte Tipps bei 4-fach gedrosselter CPU): Menü öffnen auf der Startseite 488 ms (davon 307 ms Wartezeit, weil der Hauptfaden mit dem Haarfeld beschäftigt ist), auf der Kollektion 264 ms; „In den Warenkorb“ 256 ms; Frage aufklappen 144 ms. Auf einem durchschnittlichen Telefon sind die Werte kleiner; die Startseite ist der einzige Wackelkandidat.
- **HTML-Gewicht:** 144–426 KB unkomprimiert (48–56 KB übertragen). 38–79 % davon sind eingebettete Daten für React; jede Seite, auch Impressum und 404, trägt rund 110 KB Produktliste für den Warenkorb (`CartProvider` in `src/app/[locale]/layout.tsx` erhält alle 60 Stücke).
- Sechs Schriftdateien (176 KB), zwei davon vorgeladen. Bilder über `next/image` in AVIF/WebP mit passenden Größen.

(Abschnitte 2–5 folgen.)
