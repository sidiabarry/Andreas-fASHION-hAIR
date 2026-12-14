# Atelier Royal – Gestaltungssystem (ab 14.12.2026)

Auftrag des Inhabers: die ganze Website auf Award-Niveau heben, königlich, ruhig, bedienfreundlich, **kein KI-Look** –
und sie muss verkaufen. **Vorhandene Elemente werden recycelt, nicht ersetzt** („unsere Elemente so gut wie es geht
recyceln“). Zuerst wird die Haut vorhandener Klassen umgestellt, Markup nur dort geändert, wo es nötig ist.

## Leitbild: ein Haus, kein Shop-Template

| Referenz | Prinzip, das wir übernehmen |
| --- | --- |
| Maison Alaïa (AKQA Paris, Awwwards-Eintrag Produktseite/Startseite) | Das Stück allein im Raum. Text klein und exakt. Kaufleiste schlicht, ohne Dekor. |
| Moncler (R/GA, Fast Company Innovation by Design 2026, UX) | Die Liste zeigt nicht alles auf einmal: redaktionelle Pausen im Raster. |
| Cartier 365 / Watches & Wonders 2026 (Awwwards Site of the Day) | Antiqua aufrecht + kursiv in einer Zeile, Kapitelziffern, Langsamkeit. |
| Aesop | Text als Material, Serifen, viel Raum, jedes Bauteil gleich sorgfältig. |
| Hermès | Handwerk als Erzählung, Zeichnung statt Stockfoto – bei uns: Kupferstich-Tafeln, Technik-Skizzen. |
| Byredo | Wenig Text je Bildschirm, große Marke, Warenkorb immer greifbar. |
| Unser **Titelblatt** (Handy-Startseite, vom Inhaber gewählt) | Flach, Elfenbein/Tinte, Pillen-Knöpfe mit Pfeil-Medaille, gesperrte Versalien. **Das ist die Grammatik für alles.** |

Ältere Referenzliste: `docs/REFERENZEN.md`.

## Unsere Elemente (bleiben, werden veredelt)

Phönix und Masthead · Titelblatt (Startseite Handy) und Desktop-Titelseite · römische Kapitelziffern mit Haarlinie ·
kursive Goldbetonung in Überschriften (`<em>`) · Kupferstich-Tafeln und Technik-Skizzen (`MethodDiagram`) · Atelierfilme
mit Passepartout · Goldnaht (nur als feine Linie, nicht als Glitzerband) · Medaillons im Extensions-Menü ·
Bedarfs-Einstieg „Wonach suchen Sie?“ · Scheitel-Kompass, Höhen-Simulator, Spitzen-Vergleich · Andréias Zitate.

## Anti-KI-Liste (gilt überall)

Verboten: Glas mit Glanz, Spiegellicht, Verlauf oder leuchtender Kante · Gold als Knopffläche · Glow-Schatten ·
Schatten unter Karten · Karten in Karten · Pillen auf Karten, Bildern oder Feldern · mehr als zwei Eckenradien ·
Icon-in-Kästchen-Raster als Merkmalsliste · grüne Punkte als Deko · Mono-Kicker mit Goldpunkt · mehr als ein Kicker je
Abschnitt · zentrierter Fließtext über drei Zeilen · Glitzer-/Partikelstreifen als Schmuck · dieselbe Abschnittsform
zweimal hintereinander · doppelte Kaufknöpfe im selben Bildschirm · Elemente, die sich überlagern.

## System

**Flächen.** Elfenbein `--af-bg`. Sand `--af-surface` nur für ganze Bänder oder Bildgründe. Keine weißen Karten.
Gliederung über Haarlinien `--af-rule` (Tinte 14 %), nicht über Kästen.

**Ecken.** Genau zwei Formen (Entscheid der Inhaberin, 14.12.2026: „runde Knöpfe“). `0` für Bilder, Bänder, Tafeln,
Karten; `2px` nur für Eingabefelder. **Pille** (`--af-pill`, 999 px) für alles, was man drückt oder wählt: Knöpfe,
Auswahl-Marken, Filter, Segmente, Tags auf Bildern. Kreis für Icon-Knöpfe, Farbmuster, Menü-Medaillons und die
Pfeil-Medaille. Ausnahme: Zeilen-Auswahl mit Radio (Maßanfertigung `.mf-choice`) bleibt eine Linie ohne Rundung.

**Schatten.** Keine. Nur schwebende Ebenen (Menü, Schublade, Dialog, Sticky-Leiste): `--af-shadow-l`.

**Schrift.**
- Display (Cormorant Garamond 500): H1 `clamp(2.5rem, 5vw, 4.5rem)`/1.04 · H2 `clamp(2rem, 3.6vw, 3.25rem)`/1.08 ·
  H3 1.5rem/1.2 · Betonung `em` kursiv in `--af-gold`.
- **Produktnamen in Display** (Karte 1.1875rem, Produktseite `clamp(2rem, 4vw, 2.75rem)`), Untertitel Geist muted.
- Fließtext Geist 400, 1rem (Desktop 1.0625rem), Zeilenhöhe 1.65, höchstens 62 Zeichen breit. Zielgruppe liest auch
  mit 60+: nie unter 0.875rem für Inhalt, nie unter 0.6875rem für Labels.
- Label/Kicker: Geist Mono 0.6875rem, Versalien, Sperrung .2em, `--af-muted`, ohne Punkt davor.
- Preis: Geist 500, `font-variant-numeric: tabular-nums`, Tinte (nicht Gold, nicht Mono). Grundpreis 0.8125rem muted.
- Knopfschrift: Geist 600, 0.8125rem, Versalien, Sperrung .14em.

**Knöpfe – genau drei Arten.**
1. *Primär* (`.af-cta-gold`, `.h-btn--gold`, `.af-glass--gold`, `.af-cta-band`, `.af-cta-add`, `.af-sticky__btn`,
   `.af-sheet__btn--gold`): Tinte, Schrift Elfenbein, 52 px hoch, Pille, Hover tiefer.
   Auf dunklen Fotos invertiert (Elfenbein `#f7f0e5`, Tinte). Das Titelbild hat seit 14.12.2026 eine helle
   Leinenwand: dort steht die normale Tinten-Pille, die Medaille füllt sich beim Hover in Papierfarbe.
2. *Sekundär* (`.af-glass` als Knopf, `.h-btn`, `.af-sheet__btn`): 1 px Tinte-Rahmen, transparent, gleiche Maße.
   **Pfeil-Medaille:** Steht ein Pfeil (`<Arrow />`, Klasse `.af-arrow`) im Knopf, sitzt er in einem 40-px-Kreis mit
   6 px Luft zum Pillenende (konzentrisch). Primär: Haarlinie in Papierfarbe, Hover füllt die Medaille Elfenbein.
   Sekundär: Medaille in Tinte, Hover lässt sie über die ganze Pille auslaufen (`clip-path`), Schrift wird Papier.
   Der Pfeil läuft einmal hindurch (hinaus, von links herein). Breite Bänder: Text mittig, Medaille am Ende.
   Ohne Bewegung nur Farbwechsel. Farben ausschließlich über `--af-ink`/`--af-bg`, damit dunkle Zonen umkehren.
   Newsletter: Feld und Knopf in einer gemeinsamen Pille.
3. *Textlink* (`.af-cta-line`): 1 px Unterstrich mit 4 px Abstand, Pfeil; Hover: Unterstrich Gold.
   WhatsApp ist ein Sekundärknopf mit Glyphe in Tinte – kein Grün.

**Auswahl** (`.af-pill`, `.af-tab`, `.af-chip`, `.kf-chip`, `.xt-pill`, `.rg-pill`, Tabs): Wort mit Unterstrich-Anzeige
(aktiv 1 px Tinte, Hover Gold) oder Pille mit Haarlinie, aktiv Tinte gefüllt, 20 px Innenabstand. Mindesthöhe 44 px.

**Felder.** 52 px, 2 px Ecke, 1 px `--af-field-line`, Fokus 1 px Tinte + Fokusring. Label über dem Feld.

**Akkordeon.** Haarlinie oben/unten, Titel Display 1.25rem, Plus aus zwei 1-px-Linien, 56 px Zielhöhe.

**Produktkarte.** Bild 4:5 randlos (Ecke 0, Grund `--af-surface`), darunter Name (Display), Untertitel muted, Preis.
Kein Rahmen, kein Schatten, kein Glas-Badge. „Einzelstück“ als kleine Textzeile; „Verkauft“ als einziges Overlay.

**Ikonen.** 1.25-px-Linie, 20 px, Tinte; nur mit Bedeutung (Lupe, Warenkorb, Merkliste, Teilen, Schließen, Pfeil).

**Bewegung.** Bild-Hover `scale(1.03)` über 900 ms `--af-ease`. Einblenden einmal (24 px, 600 ms) und danach
sichtbar lassen. Unterstriche wachsen. `prefers-reduced-motion` und Pause-Schalter respektieren.

**Raster.** Rand `clamp(24px, 4vw, 64px)`. Abschnittsabstand Desktop 128 px, Tablet 96 px, Handy 72 px.

## Abnahme je Seite

Screenshots 390 × 844, 320 × 568, 768 × 1024, 1024 × 768, 1440 × 900. Nichts überlagert sich (auch nicht mit dem
DEMO-Schild), kein waagrechtes Scrollen, Konsole ohne Fehler, axe ohne „serious/critical“, Kontrast AA,
Zielgröße ≥ 44 px, alle vier Sprachen ohne abgeschnittene Texte. KI-Hinweise nach `docs/COMPLIANCE.md` 4e.
