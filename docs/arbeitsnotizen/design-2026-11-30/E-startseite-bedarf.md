# Strang E: Startseite, Auswahl „Wonach suchen Sie?“ (Bedarf)

Zuerst lesen: `00-leitlinie.md` (Maßstab, Schrift, Federregeln, Vertrag 4). Auftrag der Auftraggeberin: „Das muss auch königlich überarbeitet werden.“ Der Abschnitt „Kommen Sie näher.“ bleibt unangetastet.

Der Abschnitt steht in Kapitel II der Startseite (`TopperChapter`), zwischen der Reihe der Einzelstücke und dem Knopf „Topper und Perücken ansehen“. Bauteil: `HairZoneCompass.tsx`, Stile `.af-compass*` in `globals.css` (Block „Kopf-Kompass“).

## 1. Befund

Aufnahmen: Live-Startseite `/de`, Abschnitt `.af-compass`, alle vier Zustände durch Anklicken der Reiter.

- **E1** Desktop 1440×900: Abschnitt 1320 × 373 px, vier Zustände
- **E2** Handy 390×844: Abschnitt 358 × 733 px, vier Zustände

| Nr. | Was schlecht aussieht | Warum | Aufnahme |
| --- | --- | --- | --- |
| 1 | Die Zeichnung ist 220 px breit (Handy 170 px): ein kahler Kopf mit dünner grauer Kontur, darauf ein unscharfer goldener Fleck, ein pulsierender Punkt. | Wirkt wie ein Platzhalter; keine Strichsprache, kein Haar, kein Stück zu erkennen. Passt nicht zu den Technik-Tafeln. | E1, E2 |
| 2 | Derselbe Kopf für alle vier Zustände, auch für „Haarsystem für ihn“. | Der vierte Zustand zeigt ein Frauenprofil. | E1 |
| 3 | Drei Spalten mit drei Schriftstimmen: Liste in Serifen, Plakette in Mono-Versalien, rechts „Topper“ fett in Grotesk. | Keine gemeinsame Skala, rechte Spalte wirkt wie von einer anderen Seite. | E1 |
| 4 | Das Bild, also die Antwort auf die Frage, ist das kleinste Element; Liste und Text bekommen drei Viertel der Breite. | Gewichtung verkehrt. | E1 |
| 5 | Alles liegt in einem großen Kasten mit Verlauf, darin eine weiße Karte. | Kasten im Kasten; der Maßstab steht frei auf dem Grund. | E1 |
| 6 | Plaketten „Vollmontur & Front Lace“, „Mikrohaut-Oberkopfzone“. | Fachwörter statt einer Ortsangabe am Kopf. | E1 |
| 7 | Bewegung: Zeichnen über `stroke-dashoffset`, Unschärfe beim Textwechsel, Dauerpuls am Punkt. | Verstößt gegen „nur transform und opacity“; der Puls macht den ruhigen Abschnitt unruhig. | E1 |
| 8 | Handy: erst vier Zeilen, dann der kleine Kopf, dann Text. Auswahl und Bild sind einen halben Bildschirm auseinander. | Der Wechsel ist beim Tippen nicht zu sehen. | E2 |

## 2. Maßstäbe

- **„Kommen Sie näher.“** (eigene Seite): Bild groß, Zeilen ruhig, gewählte Zeile als weiße Karte. Übernommen als Aufbau, gespiegelt (Zeilen links, Tafel rechts), damit die Abschnitte sich nicht gleichen.
- **Technik-Tafeln** (Strang C): gerahmte Federzeichnung auf Elfenbein. Übernommen: gleicher Rahmen, gleiche Strichsprache.
- **Cartier, Hermès (Auswahlhilfen, aus Kenntnis):** eine Frage, wenige Antworten, ein Bild, ein Link. Übernommen: genau ein Link je Zustand.

## 3. Zielbild

### Aufbau von oben nach unten

1. **Überschrift:** h3 mit `home.topper.needsLabel` („Wonach suchen Sie?“), Zwischentitel-Schrift (`.h-subtitle`), linksbündig über der Liste. Bisher nur als `aria-label` vorhanden.
2. **Bühne:** Liste und Tafel, frei auf dem Grund. Kein umgebender Kasten, kein Verlauf.
3. Danach wie bisher `tc__cta`.

Abstand über dem Abschnitt `clamp(56px, 7vw, 96px)`, Überschrift zur Bühne 28 px.

### Desktop (ab 901 px)

Raster `grid-template-columns: minmax(0, 1.2fr) minmax(0, 0.8fr)`, Abstand `clamp(32px, 5vw, 80px)`, senkrecht mittig. Das ist das Raster von „Kommen Sie näher.“, gespiegelt.

**Links: vier Zeilen** (`role="tablist"`, senkrecht). Je Zeile ein Reiter:

- Innenabstand 18 px 22 px 20 px, Radius 20 px, Abstand zwischen Zeilen 6 px.
- Zeile 1: Bedarf (`categories.<id>.need`) als Zeilenname (Display 1.45rem); rechts Anzahl (`cat.compassCount`, Mono 0.7rem, Sperrung 0.16em).
- Zeile 2: Haarlinie 1 px (`--af-ink` 16 %).
- Zeile 3: `categories.<id>.caption` als Lesetext 0.93rem / 1.55.
- **Gewählt:** weiße Karte (`--af-raise`, Rand `--af-line`, `--af-shadow-s`), Haarlinie in `--af-gold`, Anzahl in `--af-gold`, Text in `--af-ink`. **Nicht gewählt:** keine Karte, Name und Text in `--af-muted`.
- Die Karte ist ein `::before` der Zeile; der Wechsel läuft nur über `opacity` (360 ms). Die Höhe der Zeilen ändert sich beim Wechsel nicht.

**Rechts: die Antwort** (`role="tabpanel"`):

- **Tafel:** `figure.xe-plate`, Breite `min(100%, 460px)`, rechtsbündig in der Spalte. Darin oben die Zeichnung (quadratisch), oben rechts der Zähler „01 / 04“ (Mono 0.72rem, `aria-hidden`), unten die Legende: Tuschestrich mit `home.need.legendOwn`, Goldstrich mit `home.need.legendPiece` (Mono 0.7rem, Strichmuster 16 × 2 px).
- **Unter der Tafel**, linksbündig mit ihr: Kategorie (`categories.<id>.label`) als Zeilenname, daneben nach einem Mittelpunkt die Zone (`home.need.zone.<id>`, Mono 0.7rem). Darunter der Link (`.h-link`, 44 px hoch): `cat.compassCta`, bei genau einem Stück `cat.compassOne`. Ziel wie bisher.

### Handy und Tablett (bis 900 px)

Reihenfolge: Überschrift, Tafel, Zeilen, Antworttext.

- Tafel volle Breite, höchstens 420 px, mittig.
- Vier Zeilen untereinander, je mindestens 56 px: nur Bedarf (Display 1.15rem) und Anzahl in einer Zeile. Gewählt: weiße Karte mit Goldrand 1 px.
- Darunter der Text des gewählten Zustands: Kategorie und Zone, `caption`, Link.
- Unter 360 px Breite entfällt die Anzahl in den Zeilen.

### Zustände

- Start: erster Bedarf gewählt.
- Maus: Zeigen wählt (wie bisher, nur `pointerType === "mouse"`). Klick, Tippen und Fokus wählen. Pfeiltasten, Pos1 und Ende wechseln (bestehende Logik bleibt).
- Die Wahl bleibt stehen, wenn der Zeiger den Abschnitt verlässt.
- Fokusring `--af-focus` 2 px, Abstand 2 px.
- Erzwungene Farben und „mehr Kontrast“: Karte mit `CanvasText`-Rand.

### Bewegung

- Vier Zeichnungen liegen übereinander. Wechsel: `opacity` 0 → 1 und `translateY(6px)` → 0 in 360 ms, die alte blendet in 180 ms aus.
- Antworttext: `opacity` und `translateY(6px)` in 360 ms.
- Kein Puls, kein Zeichnen von Linien, keine Unschärfe.
- Bei `prefers-reduced-motion: reduce` und `html[data-motion="paused"]`: Wechsel ohne Übergang.

### Die vier Zeichnungen

Dateien `public/assets/illustrations/bedarf-<id>.svg` mit `<id>` = `topper`, `peruecken`, `pony`, `maenner`. Erzeugt mit `node scripts/illustrationen/bedarf.mjs`. viewBox 360 × 360, Hintergrund durchsichtig, höchstens 24 KB je Datei. Strichsprache genau nach den Federregeln der Leitlinie (dieselben Werte wie Strang C).

Gemeinsam:

- Büste im Profil, Blick nach rechts. Rand 18 Einheiten frei. Kopf zwischen x 96 und 250, y 44 und 250; Hals und Schulter laufen bei y = 332 spitz aus, dazu vier Schraffurstriche (0.5, 45°).
- Licht von links oben: Gesichtsprofil (rechts) als Kontur 2.4–2.8, Hinterkopf und Nacken 1.6–1.9.
- Gesicht nur als Profil: Stirn, Nase, Lippen, Kinn, Kiefer. Dazu Brauenbogen, geschlossene Lidlinie und Ohr als kurze Formlinien (0.9–1.1). Keine weiteren Züge.
- **Tusche** = Kopf und eigenes Haar. **Gold** `#94701f` = das Stück, mindestens 12 Goldsträhnen (1.2–1.9).
- Rand der Basis auf der Kopfhaut als gepunktete Tuschelinie (Punkte Radius 0.8, Abstand 3.2).
- Eine Hinweislinie in Gold (1.1) von der Mitte des Stücks zum rechten Rand, Endpunkt Radius 2.3 bei x = 322. Keine Ziffern, kein Text in der Datei.
- Keine Flächenfüllung, kein Verlauf, keine Maske, kein `opacity`.

| Datei | Kopf | Eigenes Haar (Tusche) | Das Stück (Gold) |
| --- | --- | --- | --- |
| `bedarf-topper.svg` | Dame | Schulterlang, fällt hinter dem Ohr; 16–18 Formlinien, am Oberkopf nur drei bis vier feine (0.9). | Vom vorderen Oberkopf über den Scheitel bis zum Wirbel; 12–14 Strähnen fallen vom Scheitel in die Längen bis Kinnhöhe und mischen sich mit dem eigenen Haar. Basisrand gepunktet als Bogen auf dem Oberkopf. |
| `bedarf-peruecken.svg` | Dame | Keines sichtbar. | Der ganze Kopf vom Stirnansatz bis über die Schulter: 24–28 Strähnen in fünf Gruppen, hintere Außenkontur der Frisur in Gold 2.2. Ansatzlinie an der Stirn bis vor das Ohr und im Nacken gepunktet. |
| `bedarf-pony.svg` | Dame | Lang, nach hinten fallend; 18–20 Formlinien. | Pony von einem kleinen Basisoval am vorderen Oberkopf nach vorn bis Brauenhöhe, seitlich als Vorhang bis zum Wangenknochen; 9–11 Strähnen, dazu zwei bis drei feine, damit mindestens 12 Goldlinien stehen. Basisrand gepunktet. |
| `bedarf-maenner.svg` | Herr: kräftigere Braue, gerade Nase, kantiger Kiefer, kräftigerer Hals | Kurz an Seiten und Hinterkopf: kurze Formstriche (3–6 Einheiten lang, 0.9–1.3), der Schädelform folgend. | Oberkopf vom Stirnansatz bis zum Wirbel; 12–14 kurze Strähnen (20–34 Einheiten), nach hinten oben gelegt. Basisrand gepunktet. |

Bei 300 px Breite muss ohne Text erkennbar sein, wo das Stück sitzt und dass es Haar ist.

## 4. Bauteile

| Bauteil | Datei | Stand |
| --- | --- | --- |
| `HairZoneCompass` | `src/components/home/HairZoneCompass.tsx` | Neu aufgebaut nach Abschnitt 3. Bleibt Client-Baustein (Reiter). Entfällt: `ZONES`, `HEAD`, Inline-SVG mit Verläufen und Filter, gleitende Pille mit `ResizeObserver`. Zeichnungen als vier `<Image unoptimized>` (720 × 720), nur die gewählte `loading="eager"`. Neue Parameter: `title`, `legendOwn`, `legendPiece`, `plateAlt`. |
| `TopperChapter` | `src/components/home/scenes/TopperChapter.tsx` | Reicht die neuen Texte durch. |
| Aufruf | `src/app/[locale]/page.tsx` | `zone` aus `home.need.zone.<id>`; neue Texte an `TopperChapter`. Außerdem Vertrag 4 (siehe unten). |
| Stile | `src/components/home/home.css` | Neuer Abschnitt am Dateiende, Klassen mit Präfix `nd-`. Einträge für reduzierte Bewegung und Pause dort mit aufnehmen. |
| Alte Stile | `src/app/globals.css` | Im Block „Kopf-Kompass“ alle Regeln und Keyframes `.af-compass*` / `af-compass-*` löschen. Sonst nichts in dieser Datei ändern. |
| Zeichnungen | neu `scripts/illustrationen/bedarf.mjs`, vier `bedarf-*.svg` | Das Skript steht für sich: Die Bausteine `rng`, `smooth`, `sample`, `line`, `swell` werden aus `technik.mjs` (Stand 88b3ac0, Zeilen 23–105) kopiert, nicht importiert, weil Strang C die Datei gleichzeitig ändert. |
| Wiederverwendet | – | `.xe-plate`, `.h-subtitle`, `.h-link`, `.h-in`, `Arrow`, `Link`. |

**Vertrag 4, „Kommen Sie näher.“ festschreiben** (`page.tsx`): `NEAR` erhält je Eintrag den heutigen Bildpfad, `shots` liest `src` daraus, die Hilfsfunktion `detail()` entfällt. Sonst ändert sich an dem Abschnitt nichts.

| id | `src` |
| --- | --- |
| 423 | `/assets/products/423-3.webp` |
| 425 | `/assets/products/425-v2-5.webp` |
| 427 | `/assets/products/427-3.webp` |
| 428 | `/assets/products/428-v2-7.webp` |

### Neue Texte (neues Objekt `need` am Ende von `home`)

| Schlüssel | de | en | es | pt |
| --- | --- | --- | --- | --- |
| `home.need.zone.topper` | Scheitel und Oberkopf | Parting and crown | Raya y coronilla | Risca e alto da cabeça |
| `home.need.zone.peruecken` | Der ganze Kopf | The whole head | Toda la cabeza | A cabeça inteira |
| `home.need.zone.pony` | Stirn und vorderer Ansatz | Forehead and front hairline | Frente y línea frontal del cabello | Testa e linha frontal do cabelo |
| `home.need.zone.maenner` | Der Oberkopf | The top of the head | La parte superior de la cabeza | O alto da cabeça |
| `home.need.legendOwn` | Eigenes Haar | Own hair | Cabello propio | Cabelo próprio |
| `home.need.legendPiece` | Das Stück | The piece | La pieza | A peça |
| `home.need.plateAlt` | Zeichnung: {label}, {zone} | Drawing: {label}, {zone} | Dibujo: {label}, {zone} | Desenho: {label}, {zone} |

`cat.compassZone.*` wird von der Startseite nicht mehr gelesen; die Schlüssel bleiben stehen.

## 5. Erlaubte Dateien

- `src/components/home/HairZoneCompass.tsx`
- `src/components/home/scenes/TopperChapter.tsx`
- `src/components/home/home.css` (nur neuer Abschnitt am Ende)
- `src/app/globals.css` (nur Löschen von `.af-compass*` und `af-compass-*`)
- `src/app/[locale]/page.tsx` (nur `NEAR`, `detail`, `shots`, `needs`, Aufruf `TopperChapter`)
- `scripts/illustrationen/bedarf.mjs` (neu), `public/assets/illustrations/bedarf-*.svg` (neu)
- `src/messages/{de,en,es,pt}.json`: nur `home.need.*`

Nicht ändern: `Near.tsx`, `RealCycler.tsx`, `useCycle.ts`, die Regeln `.near*`, `.real__*`, `.methods__bar` in `home.css`, `technik.mjs`, `technik-*.svg`, Katalog, `shop.css`.

## 6. Abnahme

- [ ] `npm run verify` und `npm run build` ohne Fehler.
- [ ] `node scripts/illustrationen/bedarf.mjs` läuft; zweiter Lauf lässt `git status` sauber. Vier Dateien, je höchstens 24 KB, ohne `mask`, `linearGradient`, `opacity`, `text`.
- [ ] Alle vier Zustände angesehen, Desktop 1440×900 und Handy 390×844, de und pt.
- [ ] Die Tafel ist am Desktop mindestens 400 px breit, am Handy mindestens 300 px.
- [ ] Jede Zeichnung zeigt bei 300 px ohne Text, wo das Stück sitzt; der vierte Zustand zeigt ein Männerprofil.
- [ ] Zeichnungen neben `technik-clip.svg` gelegt: gleiche Tusche, gleiches Gold, gleiche Strichstufen.
- [ ] Kein umgebender Kasten, kein Verlauf, nur zwei Flächen (weiße Karte der gewählten Zeile, Tafel).
- [ ] Beim Wechsel springt nichts: Höhe der Liste und der Tafel bleibt gleich (Desktop).
- [ ] Handy: Nach dem Tippen auf eine Zeile ist die Tafel ganz oder zum größten Teil im Bild.
- [ ] Tastatur: Tab erreicht den gewählten Reiter, Pfeiltasten wechseln, Tab geht weiter zum Link. `aria-selected`, `aria-controls`, `role="tabpanel"` stimmen.
- [ ] Link führt je Zustand zur richtigen Kategorie, bei einem einzigen Stück zum Stück.
- [ ] Kein `stroke-dashoffset`, kein `filter`, keine Daueranimation im Abschnitt. Bei reduzierter Bewegung und Pause-Schalter wechselt der Zustand ohne Übergang.
- [ ] pt bei 390 px: „Mais volume no topo da cabeça“ und „Prótese capilar para ele“ brechen sauber um, kein getrenntes Wort, kein Überlauf.
- [ ] **„Kommen Sie näher.“:** die vier Bildadressen (`img` in `.real__shot`) sind vor und nach der Änderung gleich; Abschnitt sieht gleich aus (Bildvergleich bei angehaltener Bewegung).
- [ ] axe ohne Verstöße auf `/de` und `/pt`, beide Breiten.

## 7. Offene Punkte

- Die Zeichnung „für ihn“ zeigt das Haarsystem auf dem Oberkopf bis zum Stirnansatz, wie die bisherige Zonenfläche. Welche Basisformen die drei Stücke im Atelier wirklich haben, ist nicht bestätigt; deshalb heißt die Zone nur „Der Oberkopf“.
- „Vollmontur“ und „Mikrohaut“ stehen nicht mehr in der Plakette. Falls die Auftraggeberin die Fachwörter dort lesen möchte, ist das eine Textentscheidung.
- Die Anzahl „36 im Atelier“ zählt alle offenen Stücke der Kategorie. Ob die Zahl an dieser Stelle gewünscht ist oder der Abschnitt ohne Zahl ruhiger wäre, entscheidet die Auftraggeberin.
- Kapitel II zeigt direkt darüber vier Stücke mit Preis und Knopf. Ob der Bedarf vor dieser Reihe stehen sollte (erst fragen, dann zeigen), ist nicht Teil dieses Strangs.
