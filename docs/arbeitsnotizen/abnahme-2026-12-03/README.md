# Schlussabnahme Besucherpsychologie – 3. Dezember 2026

Live geprüft auf https://andreasfashionhair.com (Stand 8321ec4) am iPhone 13 (390 px), gegen `docs/arbeitsnotizen/besucher.md`.
Seiten: /de, /de/kollektion, /de/extensions, /de/ratgeber, /de/fragen, /de/ueber-andrea, /pt, /es/kollektion.

| Regel | Ergebnis |
| --- | --- |
| 1 Erster Bildschirm (Für mich? Echtes Foto? Preis? Fragen?) | Preis im ersten Bildschirm auf Start, Kollektion, Extensions; WhatsApp auf allen Seiten erreichbar |
| 2 Eine Hauptaktion | erfüllt (Screenshots) |
| 3/4 Überfliegbar, gestufte Auswahl | Filter als Aufklapper/Blatt, Optionen erst nach Öffnen sichtbar |
| 5 Lesbar mit 60 | **behoben:** Farbhinweis (`xe-fine`) und Grundpreis-Zeile der Karten von 12,8 auf 14 px; Produktnamen auf der Startseite mit 44-px-Trefferfläche. Klein bleiben nur Versal-Überzeilen (Gestaltung, keine Information) und Links im Fließtext (WCAG 2.5.8 Ausnahme) |
| 6 Ruhe | keine Konsolenfehler, kein waagrechtes Scrollen |
| 8 Belege | Grundpreis, § 19 UStG, Versandkosten, KI-/Farbhinweis sichtbar |
| 9 Schnell | Laden 0,5–1,6 s (ungedrosselt, live) |
| 10 Jede Sprache | pt/es ohne Überlauf |

Prüfskript: `abnahme.cjs` im Scratchpad (Playwright). Nach den Korrekturen: verify 101/101, Build ok, seo:check 352/0.

## Nachtrag: EU-Lieferzeit (COMPLIANCE Nr. 12)

Ohne bestätigte EU-Gesamtlieferzeit darf die Kasse keine EU-Bestellungen annehmen. Umgesetzt: `EU_ONLINE_ORDERS = false`
(`src/config/shipping.ts`) – Online-Kasse nur Deutschland, EU und weltweit über die Anfrage; 15 € EU-Versand bleibt
mit „auf Anfrage“ sichtbar. AGB, Versandseite, JSON-LD (Versand, Rückgabe), llms.txt und Hinweise in de/en/es/pt folgen
dem Schalter. Screenshot: `kasse-land.png`. Freischalten, sobald Andréia die Tage nennt.
