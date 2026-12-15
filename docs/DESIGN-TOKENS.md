# Design-Tokens

Alle Tokens stehen als CSS-Variablen in `src/app/globals.css` unter `:root`. **Ergänzen ist erlaubt, umbenennen nicht** (andere Bereiche hängen daran).

## Farben (Palette aus dem design-brief, Kontrast geprüft)

| Token | Wert | Verwendung | Kontrast auf `--af-bg` |
| --- | --- | --- | --- |
| `--af-bg` | `#100e0d` | Grund | – |
| `--af-surface` | `#181513` | Flächen | – |
| `--af-raise` | `#201c19` | erhöhte Flächen (Menüs) | – |
| `--af-line` | `#2c2622` | Haarlinien (dekorativ) | – |
| `--af-field-line` | `#857a70` | Rahmen von Eingabefeldern, Pillen | 4,6:1 (≥ 3:1, WCAG 1.4.11) |
| `--af-ink` | `#f4efe8` | Text | 16,8:1 |
| `--af-muted` | `#a89e94` | Nebentext | 7,3:1 (AA ✓, keine Anpassung nötig) |
| `--af-gold` | `#e0a526` | einziger Akzent | 8,8:1 (AA ✓) |
| `--af-gold-light` / `--af-gold-deep` | `#f0c45a` / `#b9851a` | Verlauf im Namenszug | – |
| `--af-ok` / `--af-err` | `#9fc5a2` / `#e79a8c` | Status | 10,1:1 / 8,6:1 |

Gold-Button: dunkle Schrift `#100e0d` auf Gold = 8,8:1. Das Logo-SVG nutzt `#E8AE23`.

## Schrift (`src/app/fonts.ts`, selbst gehostet über next/font, OFL)

| Token | Schrift | Verwendung |
| --- | --- | --- |
| `--af-sans` | Geist | Oberfläche, Fließtext |
| `--af-mono` | Geist Mono | Preise, Mikro-Beschriftungen |
| `--af-display` | Cormorant Garamond (500/600, kursiv) | Namenszug, editoriale Überschriften |
| `--af-script` | „Snell Roundhand“, cursive (keine Webschrift) | nur Reserve; der Claim „HaarManufaktur“ ist `public/assets/brand/claim.svg` (Pinyon Script als Vektor, `scripts/brand/claim.py`) |

Alle mit `latin-ext` (Polnisch, Türkisch).

## Bewegung

| Token | Wert |
| --- | --- |
| `--af-ease` | `cubic-bezier(0.22, 1, 0.36, 1)` (Standard aus dem Export) |
| `--af-ease-out` | `cubic-bezier(0.16, 1, 0.3, 1)` |
| `--af-ease-in-out` | `cubic-bezier(0.65, 0, 0.35, 1)` |
| `--af-dur-fast` / `--af-dur` / `--af-dur-slow` | 180 / 360 / 600 ms |

`prefers-reduced-motion: reduce` setzt alle Animationen und Übergänge global auf praktisch 0.

## Maße

Seit „Atelier Royal“ (14.12.2026, siehe unten): `--af-radius-s` / `--af-radius` 2 px (Knöpfe, Felder, Tags), `--af-radius-l` / `--af-radius-xl` 0 (Bilder, Karten, Bänder). `--af-space-1…9` (4–96 px), `--af-section` clamp(72 px, 9vw, 128 px), `--af-gutter` clamp(24 px, 4vw, 64 px), `--af-container` 1312 px und `--af-wrap` min(`--af-container`, 100 % − 2 × Randabstand) – eine linke Kante für Inhalt, Startseite und Fuß (bei 1440 px x 64), `--af-container-wide` 1560 px und `--af-wrap-wide` (Kopfzeile und Titelbild: bis 1440 px auf der Inhaltskante, darüber breiter), `--af-measure` 42ch (Lesemaß für Fließtext: `ch` ist die Ziffer „0“, in Geist ≈ 0,66 em, ergibt bei 17–18 px rund 60 Zeichen je Zeile; nie feste `62ch`/`52ch` oder px-Breiten für Absätze), `--af-btn-h` 52 px (Knöpfe, Felder), `--af-nav-h` (72 px, fixierte Kopfleiste), `--af-touch` (44 px Mindestzielgröße).

## Lichtatelier (hell, seit 21.11.2026)

Der Auftraggeber wollte die Seite durchgehend hell („hell ist fröhlicher und hebt die Kauflaune“). Die frühere Hybrid-Lösung (dunkle Bühnen, helle Zonen) ist damit aufgehoben: `:root` und `.af-zone-light` tragen dieselben hellen Werte.

| Token | Wert | Verwendung |
| --- | --- | --- |
| `--af-bg` / `--af-surface` / `--af-raise` | `#fbf7f1` / `#f5ede3` / `#ffffff` | Elfenbein, Sand, Karten |
| `--af-ink` / `--af-muted` | `#1e1813` / `#685b50` | Text 16,5:1 / Nebentext 6,2:1 |
| `--af-gold` | `#8c5e06` | Gold als **Text und Linie** (5,3:1) |
| `--af-gold-fill` + `--af-on-gold` | `#e8ae23` + `#1e1813` | Gold als **Fläche**, Schrift immer dunkel (8,8:1) |
| `--af-cream` / `--af-blush` | `#f8eed9` / `#f7e4d8` | warme Lichtschimmer |
| `--af-shadow-s/-/-l` | überholt, siehe Atelier Royal | – |
| `--af-focus` | `#1e1813` | Fokusring |

- **Glas:** überholt – seit Atelier Royal flach (siehe unten).
- **Dunkle Inseln** nur, wo Text auf einem Foto steht: `.af-ondark` (Film-Kachel, Maßanfertigungs-Kachel im Hero) und die gerahmte Abschlusskarte `.close` der Startseite.
- **Hero „Schaufenster“** (`HeroShowcase.tsx`, `.af-hx*`): Versprechen mit Live-Zahl echter Einzelstücke und Einstiegen nach Bedarf, der Film „Wie neu geboren“ als eine 15-s-Datei (`public/assets/world/journey*.mp4`, quadratisch zugeschnitten) mit Kapitelstrichen und Pause-Knopf, Extensions mit Preis und Grundpreis im Wechsel, Kachel Maßanfertigung.

## Atelier Royal (seit 14.12.2026, verbindlich: `docs/DESIGN-ROYAL.md`)

Ersetzt die Glas- und Schattenwelt des Lichtateliers. Namen bleiben, Werte sind neu.

| Token | Wert | Verwendung |
| --- | --- | --- |
| `--af-rule` | `rgba(30,24,19,.14)` | Haarlinien (Abschnitte, Listen, Kopfzeile beim Scrollen) |
| `--af-rule-strong` | `rgba(30,24,19,.28)` | Unterstriche, Tag-Rahmen, Social-Kreise |
| `--af-ink-deep` | `#0d0a08` | Primärknopf beim Überfahren |
| `--af-ivory` | `#f7f0e5` | Primärknopf auf Fotos (`.af-ondark`, umgekehrt) |
| `--af-shadow-s` / `--af-shadow` | `0 0 #0000` | **kein Schatten** (gültiger Nullwert, auch in Listen) |
| `--af-shadow-l` | Haarlinie + weicher Fallschatten | nur schwebende Ebenen (Mega-Panel, Sprachmenü, Einstellungen) |

In `.af-ondark` und `.af-zone-dark` sind `--af-rule`/`--af-rule-strong` hell umdefiniert.

**Knöpfe – genau drei Arten** (Geist 600, 0.8125rem, Versalien .14em, 52 px, Ecke 2 px):

1. **Primär** (Tinte, Schrift Elfenbein; Pfeil gleitet 4 px): `.af-cta-gold`, `.af-cta-band`, `.af-cta-add`, `.af-glass--gold`, `.h-btn--gold`, `.af-sheet__btn--gold`, `.af-mega__cta`. Auf Fotos (`.af-ondark`) umgekehrt: Elfenbein `#f7f0e5`, Schrift Tinte.
2. **Sekundär** (1 px Tinte, durchsichtig): `.af-glass`, `.h-btn`, `.af-cta-frame`, `.af-chip`, `.af-sheet__btn`, `.af-seg-btn`. WhatsApp ist Sekundär mit Tinten-Glyphe, nie grün.
3. **Textlink** (1 px Unterstrich, 4 px Abstand, Gold beim Überfahren): `.af-cta-line`, `.af-link`, `.af-mega__all`, `.af-sheet__all`.

**Auswahl:** unterstrichenes Wort (`.af-tab`) oder 2-px-Tag (`.af-pill`, `.af-choice`, `.af-chips`); aktiv = Tinte; Ziel ≥ 44 px.
**Glas abgeschafft:** `.af-glass*` sind flach (kein backdrop-filter, kein Verlauf, kein Glanz). `.af-glass--badge` = Elfenbein-Plakette mit Mono-Schrift.
**Felder:** 52 px, 2 px Ecke, 1 px `--af-field-line`, Fokus Tinte + Ring, Beschriftung darüber, Fehler mit 3-px-Balken links.
**Demo-Hinweis:** senkrechtes Schild im linken Randabstand (19 px), Erklärtext nur für Screenreader/`title`.

## Runde 4 (15.12.2026): Kante, Lesemaß, Trennung, Pause

- **Eine Kante:** Inhalte nutzen `.af-wrap` (`--af-wrap`), Kopf `--af-wrap-wide`, Titelbild `--cv-pad` = (100 % − `--af-wrap-wide`) / 2. Keine eigenen Containerbreiten pro Seite.
- **Lesemaß:** Fließtext `max-width: var(--af-measure)`; Display-Absätze in Cormorant behalten ihr eigenes Maß.
- **Silbentrennung:** `body` trennt automatisch, aber nur Wörter ab 10 Zeichen mit mindestens 4 Zeichen je Seite (`hyphenate-limit-chars: 10 4 4`). Vor einem Gedankenstrich steht ein geschütztes Leerzeichen.
- **Pillen** (`.h-btn`) bleiben einzeilig (`white-space: nowrap`); nur unter 360 px dürfen sie umbrechen und laufen dann über die volle Breite. Beschriftungen entsprechend kurz halten.
- **Pause-Schalter** (WCAG 2.2.2) sitzen am bewegten Element (`fx/MotionSwitch`, Klasse `.af-motion`, 44 px, aria-pressed), nicht schwebend über Inhalt. Sie schalten den globalen Zustand `html[data-motion="paused"]`; bei `prefers-reduced-motion` sind sie ausgeblendet, weil sich dann nichts bewegt.

