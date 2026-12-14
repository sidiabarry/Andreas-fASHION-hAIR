# Audit 4: Shop-Strecke von der Kollektion bis zur Bestätigung (14.12.2026)

**Grundlage:** Production-Build auf localhost:3700 (`AFH_DEMO=1`, Stand 8fec211) mit Playwright und `deviceScaleFactor` 1.

- **Größen:** `iPhone 13` mit 390×664 sichtbarer Fläche (das entspricht Safari mit eingeblendeten Leisten), dazu 768×1024 und 1440×900. Kopfzeile 72 px.
- **Belege:** liegen in `shots-shop/`, insgesamt 361 PNG-Dateien. Die Messwerte stammen aus `getBoundingClientRect` bzw. `getComputedStyle`.
- **Vorgehen:** nur geprüft. Kein Code geändert, nichts committet. Live-Seite nur gelesen.

> **Achtung, Demo-Server:** Die Testbestellung `AF-NTDFZL` (Topper 414 und V-Toupet 422) hat beide Stücke im Arbeitsspeicher als **verkauft** markiert. Das bleibt so, bis der Server neu startet.
> - Die Screenshots `pdp-de-topper-*` entstanden vor der Bestellung.
> - `pdp-pt/es-topper-*` und `verkauft-414-*` zeigen bereits den Verkauft-Zustand.
> - Die Interaktionstests liefen deshalb mit Topper 413.

---

## 1. Referenzbasis

| Referenz | Warum Award- oder Bestniveau | Übertragbares Prinzip |
| --- | --- | --- |
| **Cartier Watches & Wonders 2025** (Awwwards Site of the Month 08/2025, lt. `REFERENZEN.md`) | Das Produkt erscheint wie ein Juwel im Lichtkegel, alles ist ruhig. | Ein Bildstil für alle Stücke: gleicher Grund und gleiches Licht. Das Bild ist das Verkaufsargument. |
| **Byredo** (`REFERENZEN.md`) | Randlose Bilder, Warenkorb immer sichtbar, sehr wenig Text. | Der erste Bildschirm zeigt Bild, Name, Preis und Aktion. Wenig Text pro Bildschirm. |
| **Aesop** (`REFERENZEN.md`) | Ruhige Hierarchie; Anwendung, Gefühl und Inhalt stehen nebeneinander. | Jede Information steht genau einmal da. Eine Hauptaktion je Bildschirm. |
| **Hermès** (`REFERENZEN.md`) | Handwerk wird als Erzählung gezeigt. | Echte Werkstattbegriffe statt Floskeln. Die Erzählung steht **nach** den Kaufangaben. |
| **Daniel Alain / Follea** (`REFERENZEN.md`) | Haarersatz als Luxus, Beratung stets sichtbar, würdevolle Sprache. | Beratung als **eine** leise, immer gleiche Option. |
| **DVF.com**, Webby 2025 Shopping & Retail („Seamless Chic: The User-Friendly DVF Shopping Journey“, winners.webbyawards.com) | Preis für den reibungslosen Kaufweg. | Vom Produkt zur Kasse ohne Zwischenhalt und ohne Widerspruch. Prinzip aus dem Eintragstitel abgeleitet, die Seite selbst wurde nicht im Detail geprüft. |
| **lululemon** (BASIC/DEPT®), Webby People's Voice 2026 Fashion, Style & Beauty | Publikumspreis für einen Mode-Shop. | Passform- und Maßangaben direkt am Produkt. Prinzip allgemein, nicht in diesem Audit geprüft. |
| **Audemars Piguet „House of Wonders“** (makemepulse), Webby 2026 Fashion, Style & Beauty | Handwerk als Erlebnis. | Inszenierung ja, aber getrennt vom Kaufweg. |
| **Baymard: Produktseiten-Benchmark** (baymard.com/research-articles/current-state-ecommerce-product-page-ux, Stand 03/2026) | Größte unabhängige Studie zu Produktseiten. | Bilder im Maßstab: fehlen auf 37 % der Seiten, 42 % der Nutzer schätzen die Größe am Bild. Bilder am Menschen: fehlen auf 23 %. Gesamtkosten nahe am Kaufknopf: fehlen auf 67 %. Rückgabe verlinken: 60 % suchen sie auf der Produktseite. Merken: auf 89 % schwer nutzbar. |
| **Baymard: Checkout 2025** (baymard.com/blog/current-state-of-checkout-UX) | Ø 70,19 % Abbruch und Ø 11,3 Formularfelder. 22 % brechen wegen Komplexität ab, 31 % der Shops prüfen nicht schon beim Tippen. | Prüfung beim Tippen, nur nötige Felder, Telefon nur mit Begründung. |
| **Baymard: Luxury Benchmark** (2021 mit 15 Schwachstellen; 2024) | Messlatte speziell für Luxus. | Trefferzahl an Filtern (#9). Übersicht gesetzter Filter (#10). Keine Sackgasse bei „ausverkauft“ (#11). Lieferzeit (#12). Rückgabe als klare Schritte statt Fließtext (#3). Ausreichend große Ziele (#15). |

**Prinzip-Kürzel für Teil 2:**

- **R1** Erster Bildschirm mit Bild, Name, Preis und Aktion
- **R2** Bildtiefe: am Kopf, im Maßstab, im Detail
- **R3** Kosten, Lieferzeit und Rückgabe am Knopf
- **R4** Jede Angabe einmal, eine Hauptaktion je Bildschirm
- **R5** Eine leise Beratungsoption
- **R6** Filter mit Trefferzahl und Mehrfachwahl
- **R7** Keine Sackgasse
- **R8** Formulare: Prüfung beim Tippen, genaue Fehler, passende Tastatur
- **R9** Gesamtsumme unmittelbar über dem Bestellknopf
- **R10** Einheitliche Bausteine und Zustände
- **R11** Hauptaktion mit dem Daumen ohne Suchen erreichbar
- **R12** Ruhiger Ton ohne Widerspruch und ohne Doppelungen
- **R13** Einheitliche Bildsprache
- **R14** Versand und Rückgabe auf einen Blick
- **R15** Nächste Schritte nach dem Kauf klar

## 2. Abgleich je Seite

| Seite | Prinzip | Stand | Beleg |
| --- | --- | --- | --- |
| Kollektion (alle Größen) | R1 | fehlt | Erste Karte am Handy bei 640 von 664 px (Extensions 667, Topper 534), am Desktop bei 662 von 900 px. `kol-all-m-01.png`, `kol-ext-m-01.png`, `kol-all-d-01.png` |
| Kollektion | R6 | teilweise | Mehrere Filter sind möglich, aber das Sheet schließt nach jeder Wahl, springt nach oben und zeigt keine Trefferzahlen. `ia-filter-m-offen.png`, `ia-filter-m-nach-wahl.png` |
| Kollektion | R7 | erfüllt | Verkaufte Karten bleiben mit Hinweis stehen, dazu das Maßanfertigungs-Band. `kol-wig-m-03.png` |
| Kollektion | R13 | teilweise | Dunkle Puppenköpfe stehen neben hellen bzw. weißen Gründen und Verpackungsbildern. „Lichtvorschau“ färbt alle Fotos. `kol-all-m-03.png`, `ia-licht-warm-m.png` |
| Kollektion | R12 | teilweise | „Verkauft? …“ erscheint, obwohl nichts verkauft ist, direkt über einem Band mit gleicher Aussage. `kol-wig-m-03.png` |
| Produkt Topper 414 | R1 | fehlt | Preis bei 661 px, Knopf bei 832 px, Sticky-Leiste erst nach dem Knopf. `pdp-de-topper-m-01.png` |
| Produkt Topper 414 | R2 | fehlt | Nur ein Bild („Bild 1 von 1“), kein Bild am Kopf, keine Basis im Maßstab. `pdp-de-topper-m-01.png` |
| Produkt Topper 414 | R3 | erfüllt | Zahlung, 14 Tage Widerruf und Lieferung 2–5 Werktage stehen direkt unter dem Knopf. `pdp-de-topper-m-02.png` |
| Produkt Topper 414 | R4/R5 | teilweise | Länge, Struktur und Basis stehen dreimal da. WhatsApp gibt es dreimal (Kreis, Pill, Leiste). `pdp-de-topper-m-02/-04/-05.png` |
| Produkt Extension 436 | R1 | fehlt | Preis bei 686 px, Knopf bei 877 px. `pdp-de-ext-m-01.png` |
| Produkt Extension 436 | R2 | teilweise | Vier Bilder und Film, aber kein Tragebild. Am Handy nur „1 / 4“, keine Punkte. `ia-galerie-m-2.png` |
| Produkt Extension 436 | R4 | fehlt | FAQ doppelt, Schlagzeile wiederholt den Namen, Seite 9126 px hoch (etwa 14 Bildschirme). `pdp-de-ext-m-07.png` |
| Produkt Perücke 287 | R1/R2 | fehlt | Ein Bild, keine Kappengröße und kein Kopfumfang, Preis außerhalb des ersten Bildschirms. `pdp-de-wig-m-01.png` |
| Produkt Herren 241 | R2/R3 | fehlt | Ein Produktfoto. Keine Basisgröße, Länge, Farbe oder Dichte. Untertitel gleich dem Namen. `pdp-de-men-m-01/-02.png` |
| Warenkorb-Fenster | R3 | erfüllt | Zwischensumme, echter Freiversand-Fortschritt, Hinweis auf neutralen DHL-Karton. `drawer-m-2-open.png` |
| Warenkorb-Fenster | R11 | teilweise | Mit zwei Stücken liegt „ZUR KASSE“ unter dem Rand, nichts ist angeheftet. `drawer-m-3-two.png` |
| Warenkorb | R3/R12 | fehlt | „Versand kostenlos“ und direkt darunter „zzgl. Versandkosten“. Keine Gesamtsumme. `wk-zwei-m-02.png` |
| Warenkorb | R4 | fehlt | Versand steht viermal da, „Sie bezahlen jetzt noch nichts …“ zweimal. `wk-zwei-m-01/-03.png` |
| Warenkorb leer | R7 | erfüllt | Bereichskarten (`CategoryWays`) und ein warmer Satz. `wk-leer-m-01.png` bis `-02.png` |
| Kasse am Handy (de/pt/es) | R9 | fehlt | Etwa 590 px zwischen Gesamtsumme und Knopf, dazwischen Lieferzeit, Zahlung und drei Hinweise. `kasse-de-m-06/-07.png` |
| Kasse am Desktop | R9 | teilweise | Wegen der angehefteten Summe passt alles in einen Bildschirm, im DOM liegt aber dieselbe Zwischenstrecke. `kasse-de-d-01.png` |
| Kasse | R8 | teilweise | Gut: Labels über 52 px hohen Feldern, `autocomplete`, Fokus springt zur Fehlerzusammenfassung. Fehlt: Prüfung beim Tippen, genaue Fehlertexte, Zifferntastatur für die PLZ. `kasse-de-m-leer-1.png`, `kasse-de-m-email-falsch.png` |
| Kasse | R12 | teilweise | Unter dem Knopf steht „Sie bezahlen erst nach der persönlichen Bestätigung“, die Bestätigungsseite sagt „gleich hier bezahlen“. `kasse-de-m-07.png` |
| Bestätigung | R15 | teilweise | Der Ablauf steht nur in einem Fließtext von neun Zeilen. Es gibt keine Schrittfolge und keinen Kontaktblock. `bestaetigung-de-m-01.png` |
| Bestätigung | R10/R12 | teilweise | Die Bestellnummer wird getrennt („AF-NT-“ und „DFZL“), „Danke“ steht doppelt da. `bestaetigung-de-m-01.png` |
| Merkliste voll | R7 | teilweise | Verkaufte Stücke sind markiert, aber es gibt weder Kauf- noch Anfrage-Aktion. `ml-voll-m-01.png`, `ia-merkliste-verkauft-m.png` |
| Merkliste leer | R7 | erfüllt | Bereichskarten. `ml-leer-m-01.png` bis `-02.png` |
| Anfrage | R5 | erfüllt | WhatsApp, Telefon und E-Mail sind sichtbar; `?ref=` zeigt das Bezugsstück mit Bild. `anfrage-ref-m-01.png` |
| Anfrage | R8/R12 | teilweise | Pflicht-Häkchen für die Datenschutzerklärung (die Kasse hat keines). Keine Antwortzeit. `anfrage-m-03.png` |
| Maßanfertigung | R11 | fehlt | In Schritt 1 sitzt „Weiter“ bei 1068 von 664 px. `mf-m-schritt-1.png` |
| Maßanfertigung | R8/R15 | teilweise | Drei der sechs Schritte sind ein einzelnes Freitextfeld. Die Nachricht ist Pflicht. Vor dem Senden gibt es keine Übersicht. `mf-m-schritt-2.png`, `mf-d-schritt-5.png` |
| Versand und Zahlung | R14 | fehlt | Steht unter „Rechtliches“ als nummerierter Gesetzestext ohne Übersicht. `versand-m-01.png` |
| pt/es (Produkt, Kasse) | R12 | erfüllt | Übersetzungen sauber, Zahlenformat je Sprache („€ 590,00“, „2400,00 €“). `pdp-pt-ext-m-02.png` |
| pt/es | R10 | teilweise | Gleiche Brüche in der Schreibweise. Preisstapel mit „·“ am Zeilenende. `pdp-pt-ext-m-03.png`, `pdp-es-ext-m-03.png` |
| Alle Seiten | Zustände | teilweise | Fokusring gut sichtbar (doppelter Ring). Hover am Hauptknopf kaum sichtbar (`#1e1813` → `#0d0a08`). `ia-fokus-kaufen-d.png`, `ia-hover-kaufen-d.png` |
| Alle Seiten | Bewegung | erfüllt | `.af-rise` und die Galerie respektieren `prefers-reduced-motion`. Lupe nur mit Maus, Vollbild am Desktop gut. `ia-lupe-d.png`, `ia-vollbild-d.png` |

## 3. Mängelliste (25 Punkte, nach Priorität)

P1 kostet Vertrauen, Umsatz oder Bedienbarkeit. P2 ist eine sichtbare Lücke zu den Referenzen. P3 ist Feinschliff.

### P1

**1. Produktseite, alle vier Produkte, 390×664: Preis und Kaufaktion fehlen im ersten Bildschirm**

- **Was:**
  - Die Galerie belegt 72–560 px (488 px), der H1 beginnt bei 576 px.
  - Topper 414: Preis bei 661 px, Knopf bei 832 px. Extension 436: Preis bei 686 px, Knopf bei 877 px. Perücke 287 und Herren 241 sind gleich gebaut.
  - Die Sticky-Leiste erscheint erst, wenn `#buy-anchor` oberhalb der Kopfzeile liegt (`StickyBuyBar.tsx`, Zeile 26: `setPassed(!isIntersecting && top < 72)`).
  - Damit bleiben zwei der vier Besucherfragen aus `besucher.md` im ersten Bildschirm unbeantwortet: was es kostet und wie man fragt.
- **Beleg:** `pdp-de-topper-m-01.png`, `pdp-de-ext-m-01.png`; Selektoren `.af-pdp__gallery`, `.pdp-plate__price`, `.af-sticky[data-visible=false]`.
- **Fix:**
  - (a) Leiste zeigen, **solange** `#buy-anchor` nicht im Bild ist, also auch davor: `setPassed(!entry.isIntersecting)`. Ein doppelter Kaufknopf entsteht dadurch nie.
  - (b) Zusätzlich am Handy `.af-pdp__gallery { max-height: 52svh }` (etwa 345 px), damit der Preis bei etwa 520 px steht.
- **Bereich:** shop-conversion. **Aufwand:** S.

**2. Kasse am Handy (de/pt/es): Gesamtsumme und „Zahlungspflichtig bestellen“ liegen etwa 590 px auseinander**

- **Was:**
  - Gemessen sind `.af-sum__total` bei etwa 2905 px und `button.af-cta-band` bei 3496 px (pt 3683, es 3598).
  - Dazwischen stehen `dl.af-review__dl` (Lieferzeit, Zahlung) und `fieldset.af-fieldset` (AGB, Widerruf, Datenschutz).
  - Das widerspricht der Inhaber-Entscheidung, dass zwischen Gesamtsumme und Knopf nichts steht (§ 312j BGB). Auch am Desktop gilt im DOM dieselbe Reihenfolge.
- **Beleg:** `kasse-de-m-06.png` (Summe), `kasse-de-m-07.png` (Hinweise und Knopf).
- **Fix:**
  - Reihenfolge in `Checkout.tsx`: Positionen → `dl.af-review__dl` → `fieldset.af-fieldset` → Versand → **Gesamtsumme → Knopf**.
  - Oder DL und Fieldset in `.af-checkout__notes` verschieben; das liegt vor der Zusammenfassung und passt zur zweiten Inhaber-Entscheidung.
- **Bereich:** shop-conversion, Abnahme durch legal-compliance. **Aufwand:** S.

**3. Produktdaten und Bildtiefe: Wichtige Kaufangaben fehlen**

- **Was:**
  - Topper 414, Perücke 287 und Herren 241 haben je **ein** Bild. Bei keinem Stück gibt es ein Tragebild, ein Bild im Maßstab oder eine Nahaufnahme der Basis.
  - Lücken im Katalog:

    | Kategorie | Fehlt |
    | --- | --- |
    | Topper | Basismaß bei 23 von 37 |
    | Perücken | Kappengröße bzw. Basis bei 3 von 3 |
    | Herren | Basis bei 3 von 3, Farbe bei 3, Länge bei 2 |

  - 10 Stücke außerhalb der Pflege haben **keine Farbe**: 421, 420, 419, 417, 407, 241, 238, 110, 88, 21.
  - „Echthaar-Topper (R)“ (Nr. 420) hat weder Farbe noch Länge; die Karte zeigt nur „Feines Echthaar aus Vietnam“.
  - Unbearbeitete Originalfotos liegen für 48 Stücke vor, werden aber in `produkt/[slug]/page.tsx`, Zeile 88, ausgefiltert. Das ist laut `COMPLIANCE.md` bewusst so.
- **Beleg:** `pdp-de-wig-m-01.png`, `pdp-de-men-m-02.png` (kein Datenblock), `kol-wig-m-02.png` (`.af-card__sub`), `pdp-de-topper-m-08.png`.
- **Fix:**
  - (a) Andrea liefert je Stück drei Fotos: am Kopf bzw. Modellkopf von vorn und von der Seite, Basis mit Maßband in cm, Scheitel im Detail. Dazu die fehlenden Maße. **Nichts schätzen.**
  - (b) Übergangslösung, wo `base` leer ist: Zeile „Basismaß: misst Andrea Ihnen gern nach“ mit WhatsApp-Link. Wo `color` leer ist: „Farbe: bitte anfragen“ statt des Herkunfts-Satzes.
  - (c) Die Inhaberin entscheidet, ob das Originalfoto als letzte Folie „Originalfoto, unbearbeitet“ erscheint (legal-compliance).
- **Bereich:** shop-conversion, Inhaberin. **Aufwand:** L für die Fotos, S für die Übergangslösung.

**4. Kollektion, 390×664 und 1440×900: Im ersten Bildschirm ist kein Produkt zu sehen**

- **Was:**
  - Am Handy beginnt die erste Karte bei 640 px (Alle), 667 px (Extensions) bzw. 534 px (Topper); am Desktop bei 662 von 900 px.
  - Darüber stehen untereinander:
    - H1
    - Einleitung über drei Zeilen (mit Trennung „Ex-tensions“)
    - Link
    - `.kf-cats__list`
    - `.kf-bar`
    - `.kf-count` über zwei Zeilen („Aus-wahl“)
    - KI-Hinweis
    - `.kf-light` (Lichtvorschau)
    - `.af-stagenote`
- **Beleg:** `kol-all-m-01.png`, `kol-ext-m-01.png`, `kol-all-d-01.png`.
- **Fix:**
  - Bis 760 px Breite die Einleitung auf eine Zeile kürzen oder unter das Raster setzen.
  - Die Trefferzahl rechts in `.kf-bar` setzen („62 Stücke“).
  - Lichtvorschau ins Filter-Sheet verschieben.
  - KI-Hinweis als eine Zeile in `.kf-bar` oder als Bildunterschrift; mit legal-compliance abstimmen, nicht entfernen.
  - **Ziel:** erste Karte bei ≤ 360 px am Handy und ≤ 480 px am Desktop.
- **Bereich:** shop-conversion. **Aufwand:** M.

**5. Warenkorb, alle Größen: widersprüchliche Versandangabe und keine Gesamtsumme**

- **Was:**
  - `.af-sum__row` zeigt „Versand kostenlos“, direkt darunter steht `.af-sum__vat` mit „zzgl. Versandkosten“.
  - Versand wird auf einer Seite viermal erwähnt: Zeile, „zzgl.“, „Versand in Deutschland ist für diese Bestellung kostenlos.“ und die Tabelle „Versand nach Deutschland: 6,00 € …“.
  - Es gibt nur „Zwischensumme 1.080,00 €“, auch in `.af-cartbar`; eine Gesamtsumme fehlt. Das Warenkorb-Fenster und die Kasse zeigen dagegen eine Gesamtsumme.
- **Beleg:** `wk-zwei-m-02.png`, `wk-zwei-m-03.png`, `ia-warenkorb-menge-m.png`.
- **Fix:**
  - Ist der Versand nach Deutschland bekannt, die Zeile `cart.plusShipping` weglassen.
  - Eine Zeile `.af-sum__row.af-sum__total` „Gesamt inkl. Versand nach Deutschland“ ergänzen, dazu eine Zeile „EU: zzgl. 15,00 €“.
  - Den Hinweis auf die Freiversand-Schwelle nur zeigen, solange sie nicht erreicht ist.
  - Die Leiste unten mit „Gesamt“ beschriften. Neue Schlüssel in allen vier Sprachen anlegen.
- **Bereich:** shop-conversion, i18n. **Aufwand:** S.

**6. Zahlungszeitpunkt: vier verschiedene Aussagen auf dem Weg**

- **Was:**

  | Ort | Aussage |
  | --- | --- |
  | Produktseite | „Bezahlen gleich oder nach der Auftragsbestätigung“ |
  | Warenkorb | „Sie bezahlen jetzt noch nichts. Ihr Stück wird zuerst persönlich geprüft …“ |
  | Kasse, direkt unter dem Bestellknopf (`.af-checkout__undecided`) | „Sie bezahlen erst nach der persönlichen Bestätigung.“ |
  | Bestätigung | „Sie können gleich hier bezahlen …“ und „Mit Echtzeitüberweisung ist das Geld meist in Sekunden im Atelier.“ |

  - Das zentrale Vertrauensversprechen aus `REFERENZEN.md` („Sie bezahlen erst nach persönlicher Bestätigung“) wird auf der Bestätigungsseite zum Drängen auf Sofortzahlung.
- **Beleg:** `pdp-de-topper-m-02.png`, `wk-zwei-m-01.png`, `kasse-de-m-07.png`, `bestaetigung-de-m-02.png`, `bestaetigung-de-m-04.png`.
- **Fix:**
  - **Ein** einheitlicher Satz an allen vier Stellen (in allen vier Sprachen), zum Beispiel: „Bezahlt wird erst nach dem Absenden: gleich per QR-Code oder PayPal oder in Ruhe nach Andreas Bestätigung, spätestens 7 Tage danach.“
  - Den Satz „in Sekunden im Atelier“ streichen.
  - Auf der Bestätigungsseite beide Wege gleichrangig zeigen.
- **Bereich:** shop-conversion, i18n, legal-compliance. **Aufwand:** S.

### P2

**7. Kollektion, Filter-Sheet am Handy**

- **Was:**
  - Optionen in `.kf-sheet__group` sind Links von 48 px Höhe. Jede Wahl lädt die Seite neu (`?farbe=blond&kategorie=topper`), setzt `scrollY` auf 0 und schließt das Sheet.
  - Optionen haben keine Trefferzahl.
  - In `.kf-chips` werden gesetzte Filter rechts abgeschnitten („ab 46…“).
- **Beleg:** `ia-filter-m-offen.png`, `ia-filter-m-nach-wahl.png`.
- **Fix:**
  - Sheet bleibt offen; `router.replace(url, { scroll: false })`.
  - Trefferzahl je Option („Blond (9)“), Optionen ohne Treffer deaktivieren.
  - Fuß des Sheets: „9 Stücke zeigen“ in `.kf-sheet__btn`.
  - Chip-Zeile mit `overflow-x: auto` und „Alle löschen“.
- **Bereich:** shop-conversion. **Aufwand:** M.

**8. Kasse, Formular**

- **Was:**
  - Ein leeres Absenden zeigt nur „5 Felder brauchen noch Ihre Aufmerksamkeit.“ (`.af-msg`, Seite springt nach oben). Die Felder werden weder genannt noch verlinkt.
  - Jedes Feld meldet nur „Bitte füllen Sie dieses Feld aus.“
  - „anna@“ und anschließendes Verlassen des Feldes erzeugen keinen Fehler.
  - Die Postleitzahl hat kein `inputMode`.
  - `#packvideo` (Video per WhatsApp) lässt sich ohne Telefonnummer wählen.
- **Beleg:** `kasse-de-m-leer-1.png`, `kasse-de-m-email-falsch.png`.
- **Fix:**
  - Fehlerzusammenfassung als Liste von Links (`href="#street"`) mit Feldnamen.
  - Eigene Texte je Feld, zum Beispiel „Bitte prüfen Sie die E-Mail-Adresse: nach dem @ fehlt etwas.“
  - Prüfen beim Verlassen eines Feldes, sobald etwas getippt wurde.
  - Für Deutschland `inputMode="numeric"` und Prüfung auf fünf Ziffern.
  - Ist `#packvideo` gewählt, wird das Telefon Pflicht, mit dem Hinweis „Für das Video brauchen wir Ihre Handynummer“.
- **Bereich:** shop-conversion, i18n. **Aufwand:** M.

**9. Bestätigungsseite, 390×664**

- **Was:**
  - `.af-lead` trennt die Bestellnummer („AF-NT-“ und „DFZL“) und „E-Mail“.
  - H1 „Danke, Prüf. …“ und gleich danach „Vielen Dank, Prüf! …“.
  - Zuerst kommen neun Zeilen Rechtstext, dann der QR-Block vor der Bestellübersicht.
  - Die Übersicht ist reiner Text ohne Bilder.
  - Es fehlen die Schrittfolge, ein Kontaktblock und ein Druck-Knopf; der Druck-Hinweis ist nur Text.
- **Beleg:** `bestaetigung-de-m-01.png`, `-02.png`, `-06.png`.
- **Fix:**
  - Bestellnummer in `<span class="af-nowrap">` mit `hyphens: manual`.
  - Neue Reihenfolge:
    1. H1 „Danke, {name}.“
    2. Drei Schritte: Eingang ✓ · Andrea prüft persönlich, Antwort binnen drei Werktagen · Versand mit DHL in 2–5 Werktagen nach Zahlung
    3. Übersicht mit 56-px-Bildern (wie `.af-ksum__img`)
    4. Zahlung: QR-Code und PayPal gleichrangig
    5. Rechtstext
    6. Kontakt
  - Den Widerrufsbereich beibehalten.
- **Bereich:** shop-conversion, legal-compliance. **Aufwand:** M.

**10. Warenkorb-Fenster am Handy mit zwei Stücken**

- **Was:**
  - „ZUR KASSE“ liegt unter dem Rand, weil `.af-drawer__actions` nicht angeheftet ist.
  - Im Fenster lässt sich nichts entfernen.
  - „EINZELSTÜCK: GIBT ES NUR EINMAL“ bricht in zwei Zeilen um.
- **Beleg:** `drawer-m-3-two.png`.
- **Fix:**
  - `.af-drawer__in` als Flex-Spalte; die Liste bekommt `flex: 1; overflow: auto`.
  - `.af-drawer__actions { position: sticky; bottom: 0; background: var(--af-bg); border-top: 1px solid var(--af-rule); padding-bottom: max(16px, env(safe-area-inset-bottom)) }`.
  - Textlink „Entfernen“ je Position.
  - Bezeichnung kürzen auf „Einzelstück“.
- **Bereich:** shop-conversion. **Aufwand:** S.

**11. Maßanfertigung, Assistent**

- **Was:**
  - Schritt 1 hat 12 ungruppierte `.mf-choice`. „Weiter“ endet bei 1068 px am Handy.
  - Schritte 2, 3 und 5 sind je ein optionales Freitextfeld (Länge, Farbe, Fülle).
  - Schritt 6:
    - „Ihre Nachricht *“ ist Pflicht, obwohl der Wunsch schon erfasst ist.
    - Es gibt keine Übersicht der Antworten.
    - Pflicht-Häkchen `#privacy`.
    - Die Telegram-Einwilligung (fünf Zeilen) steht direkt über „ANFRAGE SENDEN“.
    - Die Knopf-Reihenfolge kehrt sich um (Senden vor Zurück).
- **Beleg:** `mf-m-schritt-1.png`, `mf-m-schritt-2.png`, `mf-m-schritt-5.png`, `mf-d-schritt-5.png`.
- **Fix:**
  - Schritt 1 gruppieren (Extensions-Methoden · Topper/Perücke/Pony · Herren · weiß nicht) und nach der Wahl automatisch weitergehen.
  - Länge als Chips wie die Filter (bis 30 / 31–45 / ab 46 cm / weiß nicht), dazu ein optionales Zahlenfeld mit `inputMode="numeric"`.
  - Farbe als Farbfamilien-Chips (Blond, Braun, Kupfer und Rot, Grau, Weitere).
  - Nachricht optional machen.
  - Liste „Ihre Angaben“ mit „Ändern“-Links vor dem Senden.
  - Navigation immer: Zurück links, Weiter bzw. Senden rechts.
- **Bereich:** shop-conversion, legal-compliance (Häkchen). **Aufwand:** M.

**12. Produktseite am Handy: drei WhatsApp-Wege**

- **Was:** Ein Kreis-Symbol steht in `.af-buyrow` rechts neben „IN DEN WARENKORB“, etwa 150 px darunter die Pill `.pdp-ask` „PER WHATSAPP FRAGEN“; beide sind im selben Bildschirm. Dazu kommt der Kreis in `.af-sticky`.
- **Beleg:** `pdp-de-topper-m-02.png`, `pdp-de-men-m-02.png`.
- **Fix:**
  - Bis 760 px Breite das Symbol in `.af-buyrow` ausblenden.
  - Die Pill mit der Frage „Fragen zu Farbe oder Passform?“ bleibt.
  - Die Leiste behält ihren Kreis; sie ist nie gleichzeitig mit `.af-buyrow` sichtbar.
- **Bereich:** shop-conversion. **Aufwand:** S.

**13. Gleiche Aktion in unterschiedlicher Schreibweise**

- **Was:**
  - `.af-cta-add` zeigt „IN DEN WARENKORB“ (Geist 600, 0.8125rem, Versalien, .14em); `.af-sticky__btn` zeigt „In den Warenkorb“ (17 px, normale Schreibung).
  - Im Warenkorb steht „ZUR KASSE“ neben `.af-cartbar` mit „Zur Kasse“.
  - pt und es haben dieselben Brüche („ADICIONAR À SACOLA“ / „Adicionar à sacola“).
  - Laut `DESIGN-ROYAL.md` ist Knopfschrift immer in Versalien mit .14em.
- **Beleg:** `pdp-de-topper-m-02.png` und `-03.png`, `wk-zwei-m-01.png` und `-03.png`, `pdp-pt-ext-m-03.png`.
- **Fix:** `.af-sticky__btn` bekommt die Regeln von `.af-glass--caps`.
- **Bereich:** shop-conversion. **Aufwand:** S.

**14. Silbentrennung auf allen Seiten ohne Grenzen**

- **Was:**
  - `globals.css`, Zeile 107: `.af-body { hyphens: auto }` ohne Mindestlängen.
  - Ergebnis zum Beispiel: „ei-genen“, „Sekun-den“, „hauch-dünne“, „Schrit-ten“, „wer-den“, „Ex-tensions“, „Aus-wahl“, „AF-NT-DFZL“.
  - Das wirkt wie Zeitungssatz und erschwert 60+-Lesern das Lesen.
- **Beleg:** `pdp-de-topper-m-03.png`, `mf-m-seite-01.png`, `kol-all-m-01.png`, `bestaetigung-de-m-01.png`.
- **Fix:**
  - `.af-body { hyphenate-limit-chars: 10 4 4 }`, für Safari zusätzlich `-webkit-hyphenate-limit-before: 4; -webkit-hyphenate-limit-after: 4`.
  - `hyphens: manual` für `.af-lead`, Bestellnummern, Preise und Codes.
- **Bereich:** home-design (Basis in `globals.css`) in Abstimmung mit shop-conversion. **Aufwand:** S.

**15. Extension 436: Doppelungen und Länge**

- **Was:**
  - Das Produkt-FAQ „Reichen 50 g für mich?“ und `objections.packQ` „Wie viele Packungen brauche ich?“ stehen beide da; Letzteres hängt `page.tsx`, Zeile 125, an jede Extension an.
  - `.af-headline` „Dunkelbraun und 55 cm lang, glatt bis in die Spitzen“ wiederholt Name und Untertitel.
  - Die Seite ist 9126 px hoch.
  - Akkordeons sehen unterschiedlich aus: „Für wen es passt“ klein mit Rosé-Linie, „Was Sie davon haben“ groß, dazwischen etwa 90 px Lücke.
- **Beleg:** `pdp-de-ext-m-07.png` (Akkordeons), `pdp-de-ext-m-03.png` (`.af-headline` über der Datentabelle mit denselben Werten).
- **Fix:**
  - `packQ` weglassen, wenn das Produkt-FAQ schon eine Packungsfrage hat (Kennzeichen im Katalogtext).
  - `copy.headline` nur zeigen, wenn sie Neues sagt.
  - Alle Akkordeons nach `DESIGN-ROYAL.md` gestalten (Display 1.25rem, Zeilen 56 px, Haarlinie).
- **Bereich:** shop-conversion. **Aufwand:** S–M.

**16. Sticky-Leiste am Handy: Preisstapel über drei Zeilen**

- **Was:** `.af-sticky__info` und `.af-sticky__unit` brechen in drei Zeilen um, zum Beispiel „€ 120,00 / pacote de 50 g · / € 2.400,00 / 1 kg“. Das „·“ hängt am Zeilenende, alles ist eng neben dem Kreis-Symbol.
- **Beleg:** `pdp-pt-ext-m-03.png`, `pdp-es-ext-m-03.png`.
- **Fix:**
  - Höchstens zwei Zeilen: Preis, darunter „50 g · 2.400,00 €/kg“ mit `white-space: nowrap` und 0.75rem.
  - Den Trenner über `gap` setzen statt als Textzeichen.
  - Unter 360 px Breite den Kreis in der Leiste ausblenden.
- **Bereich:** shop-conversion, i18n. **Aufwand:** S.

**17. Warenkorb: Die Mengenauswahl schneidet die Ziffer ab**

- **Was:**
  - `.af-qty select` ist 44 px hoch, `.af-ui-field` hat oben und unten je 14 px Innenabstand, dazu 2 px Rand (`border-box`).
  - Es bleiben 14 px für eine Zeilenhöhe von 25.6 px; die „2“ ist halb verdeckt.
- **Beleg:** `zoom-warenkorb-menge.png`, `ia-warenkorb-menge-m.png`.
- **Fix:** `.af-body .af-qty select { padding-block: 0 }` oder Höhe `var(--af-btn-h)`.
- **Bereich:** shop-conversion. **Aufwand:** S.

**18. Kollektion, Dialog „Eigenhaar abgleichen“**

- **Was:** Der Titel „Farbe Ihres Haares abgleichen“ läuft unter den runden Schließen-Knopf `.af-modal__x`.
- **Beleg:** `ia-eigenhaar-m.png`, `zoom-eigenhaar-dialog.png`.
- **Fix:** `.kf-matcher .af-h3 { padding-right: 56px }` oder den Kopf als Raster `1fr 44px`.
- **Bereich:** shop-conversion. **Aufwand:** S.

**19. Kollektion: Lichtvorschau und uneinheitliche Bildsprache**

- **Was:**
  - `.kf-light` „Warmes Licht“ färbt alle Produktfotos. Bei einem farbkritischen Kauf zeigt das Farben, die das Stück nicht hat.
  - Die Bildgründe wechseln: dunkler Atelier-Puppenkopf, Weiß bzw. Hell, Verpackungsbild.
- **Beleg:** `ia-licht-warm-m.png`, `kol-all-m-03.png`.
- **Fix:**
  - Lichtvorschau aus der Kollektion nehmen. Falls sie bleiben soll, nur auf der Produktseite mit dem Hinweis „Simulation“ und automatischem Zurücksetzen.
  - Ein Grund für alle Hauptbilder, die Verpackung erst als spätere Folie.
- **Bereich:** shop-conversion, Inhaberin (Fotos). **Aufwand:** M.

**20. Merkliste: Sackgasse**

- **Was:**
  - Positionen in `.af-wishlist` haben nur den Link zum Produkt und die Pill „♥ Gemerkt“, deren Text in der Pill unterstrichen ist.
  - Es gibt keine Aktion „In den Warenkorb“ oder „Anfragen“ und keinen nächsten Schritt.
- **Beleg:** `ml-voll-m-01.png`.
- **Fix:**
  - Je Position eine kompakte Aktion „In den Warenkorb“ (bei Einzelstücken) und den Textlink „Entfernen“ (wie `.af-line__remove`) statt der Pill.
  - Bei verkauften Stücken „Ähnliches Stück anfragen“ (gibt es auf der Produktseite schon).
- **Bereich:** shop-conversion. **Aufwand:** S.

**21. Anfrage und Schritt 6 der Maßanfertigung: Pflicht-Häkchen und Telegram-Text**

- **Was:**
  - `#privacy` mit „Ich habe die Datenschutzerklärung gelesen“ ist Pflicht (`InquiryForm.tsx`, Zeile 111). Die Kasse kommt nach Inhaber-Entscheidung ohne Häkchen aus.
  - Die Telegram-Einwilligung (fünf Zeilen) steht direkt vor dem Senden-Knopf.
  - Eine Antwortzeit wird nirgends genannt.
- **Beleg:** `anfrage-m-03.png`, `mf-d-schritt-5.png`.
- **Fix** (legal-compliance entscheidet):
  - Das Pflicht-Häkchen durch einen Hinweissatz mit Link ersetzen, wie bei der Kasse.
  - Das Telegram-Opt-in über das Nachrichtenfeld setzen oder einklappen.
  - Eine Antwortzeit nur nennen, wenn Andrea sie zusagt.
- **Bereich:** legal-compliance, shop-conversion. **Aufwand:** S.

**22. Versand und Zahlung**

- **Was:**
  - Die Seite steht unter „Rechtliches“ und ist als nummerierter Paragrafentext geschrieben.
  - Es gibt keine Übersicht und keine Rückgabe-Schritte.
  - Der PayPal-Empfänger `a.da.costa@gmx.de` weicht ohne Erklärung von der Shop-Adresse (gmail) ab.
- **Beleg:** `versand-m-01.png` bis `-03.png`.
- **Fix:**
  - Oben ein Block „Auf einen Blick“ mit Werten aus `src/config/shipping.ts`:
    - Deutschland 6 €, ab 150 € frei; EU 15 €
    - DHL, 2–5 Werktage
    - Bezahlen per Überweisung/QR oder PayPal
    - 14 Tage Widerruf, die Rücksendekosten tragen Sie
  - Die drei Schritte `pdp.returnStep1–3` wiederverwenden.
  - Ein Satz zum PayPal-Empfänger.
- **Bereich:** legal-compliance, shop-conversion. **Aufwand:** S.

### P3

**23. Produktseite: Eigenschaften-Plakette wiederholt Angaben**

- **Was:**
  - `.xe-plate.pd-sheet__plate` (doppelter Rahmen) wiederholt die Angaben aus der Datentabelle und der Beschreibung („Struktur: Glatt, gestylt“, Nano-Skin-Basis). Dieselben Fakten stehen so dreimal da.
  - „9 x 11 cm“ mit Buchstabe x statt ×.
  - Der Herren-Untertitel „Haarsystem für Männer“ wiederholt den Namen.
- **Beleg:** `pdp-de-topper-m-04.png` und `-05.png`, `pdp-de-men-m-01.png`.
- **Fix:**
  - In `sheetLists()` Einträge auslassen, deren Schlüssel schon in der Datentabelle steht.
  - Das Maß mit „×“ (U+00D7) über `tieUnits()` setzen.
  - Den Untertitel leer lassen, wenn er gleich dem Namen ist.
- **Bereich:** shop-conversion. **Aufwand:** S.

**24. Kollektion: Ende der Liste**

- **Was:**
  - `.kf-sold` „Verkauft? Ein ähnliches Stück entsteht gern nach Maß.“ erscheint, obwohl in der Liste nichts verkauft ist, und direkt über `.kf-strip` mit gleicher Botschaft.
  - „MASSANFERTIGUNG ANFRAGEN“ bricht in der Pill in zwei Zeilen um.
  - Die Perücken-Dreierbühne zeigt am Handy 2 + 1 mit leerer Zelle.
- **Beleg:** `kol-wig-m-03.png`, `kol-wig-m-04.png`, `kol-wig-m-02.png`, `pdp-de-topper-m-07.png`.
- **Fix:**
  - `.kf-sold` nur zeigen, wenn die Liste ein verkauftes Stück enthält.
  - Den Knopf kürzer beschriften („Nach Maß anfragen“) oder `white-space: nowrap`.
  - Dreierbühne am Handy als 1 + 2 oder einspaltig.
- **Bereich:** shop-conversion, i18n. **Aufwand:** S.

**25. Kleinigkeiten mit Wirkung**

- **Was:**
  - `.pdp-seal` „EINZELSTÜCK“ ist 0.7rem (11,2 px); laut `STAND.md` wurden Labels sitewide auf 12 px angehoben.
  - „Einzelstück“ steht in 17 px Fließtextgröße unter dem Preis jeder Karte und konkurriert mit ihm.
  - „Auch noch da.“ klingt nach Resteposten.
  - Hover am Hauptknopf: `#1e1813` → `#0d0a08`, kaum sichtbar.
  - Der Herstellerhinweis nennt eine gmail-Adresse.
- **Beleg:** `pdp-de-topper-d-01.png`, `kol-wig-m-02.png`, `pdp-de-topper-m-07.png`, `ia-hover-kaufen-d.png`, `pdp-de-topper-m-04.png`.
- **Fix:**
  - Siegel auf 0.75rem.
  - Auf der Karte ein Mono-Label (0.6875–0.75rem, muted) statt Fließtext.
  - Überschrift zum Beispiel „Ebenfalls im Atelier.“ (in allen vier Sprachen).
  - Hover zusätzlich mit Haarlinie in Gold oder Pfeil-Bewegung wie bei `.af-cta-gold`.
  - Eine eigene Domain-Adresse klärt die Inhaberin.
- **Bereich:** shop-conversion, i18n, Inhaberin. **Aufwand:** S.

## 4. Schon auf Referenzniveau

- **Vertrauen ohne Tricks:** Einzelstück-Hinweis nur dort, wo er stimmt. Keine Sterne, keine Countdowns. Ehrliche KI-Kennzeichnung am Bild.
- **Tageslichtvideo vor dem Versand** und **neutraler DHL-Karton**: leise, persönlich, im Markt einzigartig.
- **Verkauft-Zustand:** Die Produktseite bietet sofort „Ein ähnliches Stück anfragen“ (`?ref=` mit Bild in der Anfrage). Die Merkliste zeigt „Inzwischen verkauft“. Es gibt keine tote Seite.
- **Leere Zustände** in Warenkorb und Merkliste führen mit `CategoryWays` weiter.
- **Grundpreise**, ein echter Freiversand-Fortschritt im Warenkorb-Fenster, Lieferzeit und Widerruf direkt unter dem Knopf.
- **Kasse:**
  - Ruhiger eigener Kopf („Zurück zum Warenkorb“, „Hilfe“), „Bestellsumme inkl. Versand“ ganz oben.
  - Labels über 52 px hohen Feldern, korrekte `autocomplete`-Werte, Fokus springt zur Fehlerzusammenfassung.
  - Kein Pflicht-Häkchen, Knopf-Beschriftung nach § 312j, pt und es sauber.
- **Bestätigung:** QR-GiroCode mit Kopierfeldern (44-px-Pills), PayPal mit vorbefülltem Betrag, Widerrufsbereich direkt erreichbar.
- **Desktop-Produktseite:** Lupe nur mit Maus, Vollbild, gut sichtbarer doppelter Fokusring. Die Extension-Seite hat Film und gravierte Technik-Plaketten.
- **„Der Scheitel gehört Ihnen“** (Links/Mitte/Rechts) erklärt einen echten Vorteil zum Anfassen. „Mit Vertrauensperson teilen“ passt zum sensiblen Kauf.
- **Maßanfertigung:** „Mit dieser Anfrage kaufen Sie noch nichts …“, ein ehrlicher Foto-Hinweis, die Bitte um keine Gesundheitsdaten und die Schrittliste I–VI am Desktop.
- **Bewegung:** `prefers-reduced-motion` wird überall beachtet. Keine Glas-Effekte, die `.af-glass`-Klassen sind neutralisiert.

## 5. Offene Fragen

**An die Inhaberin:**

1. Kann sie die Fotos liefern: am Kopf bzw. Modellkopf, Basis mit Maßband, Scheitel?
2. Kann sie die fehlenden Angaben liefern? Konkret: Basismaß bei 23 Toppern, Kappengröße bei 3 Perücken, Basis, Länge, Farbe und Dichte bei 3 Herren-Systemen, Farbe bei 10 Stücken, und wofür „(R)“ im Namen von Nr. 420 steht.
3. Sollen unbearbeitete Originalfotos auf der Produktseite gezeigt werden? Bisher sind sie bewusst ausgeblendet (`COMPLIANCE.md`, Punkt 115).
4. Gibt es eine verbindliche Antwortzeit für Anfragen?
5. Sollen bestellte, aber noch nicht bezahlte Stücke „Reserviert“ statt sofort „Verkauft“ heißen? Was geschieht, wenn nicht gezahlt wird?
6. Soll eine eigene Domain-Adresse die gmail-Adresse im Herstellerhinweis und die gmx-Adresse beim PayPal-Empfänger ersetzen?

**An legal-compliance:**

7. Ist das Pflicht-Häkchen für die Datenschutzerklärung in Anfrage und Maßanfertigung nötig?
8. Darf der KI-Hinweis in der Kollektion als eine Zeile in der Filterleiste stehen?

**An den Orchestrator:**

9. Der Demo-Server zeigt 414 und 422 bis zum Neustart als verkauft.
10. `CLAUDE.md` nennt „Extensions (6 Methoden)“, die Seite nennt sieben Techniken.
