# SEO- und AEO-Plan (Strang H)

Stand: 1.12.2026 · **Zwischenstand, Abschnitt 1 (Bestandsaufnahme) – Recherche und Maßnahmen folgen in den nächsten Commits.**

Geprüft wurde die Live-Seite https://andreasfashionhair.com (Deployment `dpl_Pv9rji7nSW8U6MoJZRVGEMaMxfen`) mit `curl` (rohes HTML ohne JavaScript) und der Code auf dem Stand `7070f27`.

## 1. Kurzbefund (Rohfassung)

### Was gut ist (belegt)

- **Alles Wichtige steht ohne JavaScript im HTML.** Produktseite 431: Preis „390,00 €“, Grundpreis „/ 1 kg“, Lieferzeit, Widerruf, vier Fragen samt Antworten als `<details><summary>` im Server-HTML. Startseite 1 935 Wörter, Extensions-Seite 2 926 Wörter sichtbarer Text im rohen HTML.
- **Canonical und hreflang** (de, en, es, pt, x-default) auf jeder Seite, absolut und selbstbezüglich (`src/lib/seo.ts`).
- **Eine Adresse je Seite:** `www.` → 308, `andreas-fashion-hair.vercel.app` → 308, `http://` → 308, `/de/` → 308 auf `/de`; alte Shop-Adressen (`/products` → 308 `/de/kollektion`).
- **Echte 404** für unbekannte Adressen (`/de/gibtsnicht`, `/de/produkt/gibtsnicht`).
- **Strukturierte Daten vorhanden:** `Store`+`LocalBusiness` (Start, Kontakt), `FAQPage` (Start 8 Fragen, Extensions 10 Fragen), `Product`+`Offer` (Produktseiten), `BreadcrumbList` (Kollektion, Extensions, Produkt, Maßanfertigung).
- **Filter sauber gelöst:** `?methode=`, `?farbe=`, `?laenge=` → `noindex, follow` mit Canonical auf die Kategorie; `?sortierung=` → Canonical auf die Kollektion; Warenkorb, Kasse, Merkliste, Bestellung `noindex`.
- **Sitemap** mit 312 Adressen (78 Pfade × 4 Sprachen) und hreflang je Eintrag; `robots.txt` verweist darauf.
- Genau eine `<h1>` je Seite, kein `<img>` ohne `alt`-Attribut, Antwortzeit des Servers 0,27–0,60 s.

### Was falsch ist (Fehler, belegt)

| Nr. | Fehler | Beleg |
| --- | --- | --- |
| F1 | `llms.txt` ist veraltet und zeigt auf die falsche Domain | `public/llms.txt`: Titel „Andrea's Fashion Hair“, alle Links `https://www.andreasfashionhair.de/…`, „auch auf Englisch“ (heute de/en/es/pt), Extensions fehlen |
| F2 | Web-App-Manifest ist nicht erreichbar | `curl -I /manifest.webmanifest` → 307 `/en/manifest.webmanifest` → 404. Ursache: Matcher in `src/proxy.ts` nimmt nur Endungen mit 2–5 Zeichen aus, `webmanifest` hat 11. Jede Seite verlinkt die Datei. |
| F3 | Kategorieseiten: hreflang und `og:url` passen nicht zum Canonical | `/de/kollektion?kategorie=extensions`: Canonical mit `?kategorie=extensions`, hreflang-Alternativen und `og:url` aber `/…/kollektion` ohne Parameter (`generateMetadata` in `kollektion/page.tsx` überschreibt nur `canonical`). Die Sitemap nennt dagegen die Parameter-Adressen. |
| F4 | `/favicon.ico` → 404 | Es gibt nur `icon.svg` und `apple-icon.png` |
| F5 | Leere Kategorie ist indexierbar | `/de/kollektion?kategorie=pflege` → 200, eigenes Canonical, nicht in der Sitemap (Kategorie ohne sichtbare Stücke) |

(Weitere Befunde, Messwerte zur Ladezeit und die Auswertung der internen Verlinkung folgen.)
