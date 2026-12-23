# Shortform-Studio

Aus einem langen Video von Andrea werden fertige Reels: 1080 × 1920, 30 Bilder pro Sekunde, Ton auf Social-Lautheit.
Was wir warum erzählen, steht in [`docs/SHORTFORM-STRATEGIE.md`](../../docs/SHORTFORM-STRATEGIE.md). Fertige Beitragstexte stehen in [`docs/REELS-1-BIS-4-TEXTE.md`](../../docs/REELS-1-BIS-4-TEXTE.md), die Farbmessung in [`docs/HAARFARBE-422.md`](../../docs/HAARFARBE-422.md).

## Ablauf für ein neues Video

| Schritt | Was passiert | Werkzeug |
|---|---|---|
| 1. Sichten | Video ansehen, Produkt im Live-Shop bestimmen, Preis und Verfügbarkeit prüfen | von Hand |
| 2. Wörter | Sprache mitschreiben und jedes Wort zeitlich festlegen | `tools/align.py` |
| 3. Auswählen | Eine Angst, ein Beweis, ein nächster Schritt. Schnitte in `reels/<name>.json` eintragen | von Hand |
| 4. Freistellen | Haar und Andrea getrennt verfolgen, leeres Zimmer als Vergleichsbild | `tools/maske.py`, `tools/matte.py`, `tools/platte.py` |
| 5. Farbe eichen | Zielfarbe des Stücks messen, Zielkurve in `tools/look.py` eintragen, fertige Bilder nachmessen | `tools/farbprobe.py`, `tools/farbbericht.py` |
| 6. Bauen | Bilder und Zeitdaten für jede Szene rechnen | `tools/build.py` |
| 7. Prüfen | Einzelbilder neben dem Rohbild ansehen | `tools/bildprobe.py` |
| 8. Gestalten | Typografie, Licht und Effekte | `src/reels/<Name>.tsx` |
| 9. Ton | Stimme, Musik und Geräusche mischen | `tools/mix.py` |
| 10. Rendern | In zwei Hälften parallel, dann zusammensetzen | `tools/render.mjs`, `tools/master.py` |
| 11. Freigabe | Andrea vergleicht Farbe und Wortlaut mit dem echten Stück | **Mensch entscheidet** |

## Befehle

Einmalig:

```bash
npm install
```

`$Q` ist der Ordner mit den Quellen (Video in 30 Bildern pro Sekunde und Masken), `$W` die Datei mit den Wortzeiten.

Eine Szene schnell prüfen (etwa 15 Sekunden, mit `ROH=1` steht das Rohbild daneben):

```bash
ROH=1 python tools/bildprobe.py reels/joker.json $Q public pruefung.jpg hook:0,20 joker:10,30
```

Ein Reel bauen:

```bash
KERNE=4 python tools/build.py reels/joker.json $Q public $W
```

Nur eine Szene neu bauen:

```bash
NUR=joker KERNE=4 python tools/build.py reels/joker.json $Q public $W
```

Bündeln, Standbilder ansehen, rendern und zusammensetzen:

```bash
node tools/bundle.mjs
```

```bash
node tools/shots.mjs joker out/pruefung 24 120 300 420 550
```

```bash
KERNE=2 node tools/render.mjs joker 0 334 & KERNE=2 node tools/render.mjs joker 335 668 & wait
```

```bash
python tools/master.py joker out/fertig/reel-1-ihr-joker.mp4
```

`public` ist im Bündel nur verlinkt. Während ein Render läuft, dieses Reel nicht neu bauen und nicht bündeln.

## Felder in `reels/<name>.json`

| Feld | Bedeutung |
|---|---|
| `in`, `out` | Sekunden im Quellvideo |
| `haar` | Haarmaske: `datei`, `start`, `person` (Personenmaske daneben), `spitzen` (feine Spitzen aus dem Bild nachschärfen) |
| `farbe` | Farbsimulation, zum Beispiel `[[0,"original"],[15,"schwarz"]]`. Im Bild immer als „Farbe simuliert" kennzeichnen |
| `ohne` | Vieleck, das ganz aus dem Bild fällt |
| `zwickel` | Felder mit beigen Zimmerresten in der Armbeuge |
| `hell`, `weg` | Helles oder alles im Feld entfernen |
| `stoff`, `fest`, `schutz` | Ärmel schließen, Feld immer deckend, Feld vor der Automatik schützen |
| `haut` | Feld, in dem ein Handgelenk in der Haarmaske liegt |

Felder stehen in Quellpixeln (576 × 1024) als `[x0, y0, x1, y1, von, bis, wert]`. `von` und `bis` zählen Bilder innerhalb der Szene.

## Regeln, die nicht verhandelbar sind

- Das Haar im Bild ist das Haar aus dem Video. Kein KI-Upscaling, keine erfundenen Strähnen.
- Zielfarbe ist die gemessene Farbe des Stücks. Andreas Haut wird nie automatisch aufgehellt.
- Simulierte Farben tragen einen Hinweis im Bild.
- Preis, Verfügbarkeit und „Einzelstück" vor jedem Export im Live-Shop prüfen.
- Bilder und Videos von Personen verlassen diesen Rechner nicht.
