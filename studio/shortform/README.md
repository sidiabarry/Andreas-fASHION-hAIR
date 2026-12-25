# Shortform-Studio

Aus einem langen Video von Andrea werden fertige Reels: 1080 × 1920, 30 Bilder pro Sekunde, Ton auf Social-Lautheit.
Was wir warum erzählen, steht in [`docs/SHORTFORM-STRATEGIE.md`](../../docs/SHORTFORM-STRATEGIE.md). Fertige Beitragstexte stehen in [`docs/REELS-1-BIS-4-TEXTE.md`](../../docs/REELS-1-BIS-4-TEXTE.md), die Farbmessung in [`docs/HAARFARBE-422.md`](../../docs/HAARFARBE-422.md).

## Ablauf für ein neues Video

| Schritt | Was passiert | Werkzeug |
|---|---|---|
| 1. Sichten | Video ansehen, Produkt im Live-Shop bestimmen, Preis und Verfügbarkeit prüfen | von Hand |
| 2. Wörter | Sprache mitschreiben und jedes Wort zeitlich festlegen | `tools/align.py` |
| 3. Auswählen | Eine Angst, ein Beweis, ein nächster Schritt. Schnitte und Kamerafahrt in `reels/<name>.json` eintragen | von Hand |
| 4. Arbeitskopie | Das Original bleibt unangetastet. Für Masken und Schnittpunkte gibt es eine Kopie mit gleichmäßig 30 Bildern pro Sekunde. Eine Liste hält fest, welches Originalbild an jeder Stelle steht. Gezeigt wird später das Original, Bild für Bild | `ffmpeg`, `tools/zuordnung.py` |
| 5. Freistellen | Haar und Andrea getrennt verfolgen, leeres Zimmer als Vergleichsbild | `tools/maske.py`, `tools/matte.py`, `tools/platte.py` |
| 6. Hochrechnen | Jedes gebrauchte Bild aus dem Original auf doppelte Größe bringen (1152 × 2048) | `tools/hochrechnen.py` |
| 7. Farbe eichen | Farbe des Stücks messen, Weißabgleich in `tools/natur.py` eintragen (`ROH` = Haar im Video, `ZIEL` = gemessenes Stück), fertige Bilder nachmessen | `tools/farbprobe.py`, `tools/farbbericht.py` |
| 8. Bauen | Bilder und Zeitdaten für jede Szene rechnen, Kamerafahrt einrechnen | `tools/build.py` |
| 9. Prüfen | Einzelbilder neben dem Rohbild ansehen | `tools/bildprobe.py` |
| 10. Gestalten | Typografie, Licht und Effekte | `src/reels/<Name>.tsx` |
| 11. Ton | Stimme, Musik und Geräusche mischen | `tools/mix.py` |
| 12. Rendern | Verlustfreie Einzelbilder in den Encoder, danach Ton, Filmkorn und Endfassung | `tools/render.mjs`, `tools/master.py` |
| 13. Freigabe | Andrea vergleicht Farbe und Wortlaut mit dem echten Stück | **Mensch entscheidet** |

## Woher die Schärfe kommt

Ein Messenger-Video hat 576 × 1024 Bildpunkte und ist stark komprimiert. Jede Stufe unten ist gemessen, nicht geschätzt.

| Stufe | Was passiert | Warum |
|---|---|---|
| Original statt Kopie | Die Bilder zum Zeigen kommen direkt aus der Originaldatei | Zwei Kompressionsstufen weniger als über die Arbeitskopie |
| Jedes Bild einmal | Liegt `original.mp4` im Quellordner, zeigt das Reel die Originalbilder der Reihe nach | Handys filmen nicht gleichmäßig. Die Arbeitskopie gleicht das aus, indem sie etwa alle 21 Bilder eines doppelt zeigt und eines auslässt. Das sieht man als Ruckler. Das Bild läuft dadurch höchstens ein bis zwei Bilder vor dem Ton, das ist die unauffällige Richtung |
| Entblocken | Leichter klassischer Filter vor dem Netz (`spp=4:3`) | Sonst bleibt auf glatter Haut das 4×4-Raster der Kompression als feines Mosaik stehen. Haar, Augen und Clips verlieren dabei 1 bis 3 % Feinzeichnung |
| Zeitliches Netz | 13 Bilder gehen hinein, das mittlere kommt doppelt so groß heraus (`tools/zeitnetz.py`) | Was die Kompression in einem Bild zerstört hat, steht oft noch im Nachbarbild. Das Netz trägt echte Inhalte zusammen und flimmert von allen geprüften Verfahren am wenigsten |
| Nachschärfen | Unscharfmaske mit Schwelle (`look.scharf`) | Hebt Kanten. Rauschen und Blockreste unter der Schwelle bleiben liegen |
| Ebenengröße | Alles Sichtbare wird in 1152 × 2048 gerechnet, die Kamerafahrt mit Lanczos eingerechnet | Der Browser skaliert nur bilinear, das kostet rund ein Viertel der Feinzeichnung |
| Ebenen verlustfrei | `fg/*.png` statt WebP | WebP mit Güte 96 kostet an dieser Stelle 4 % Feinzeichnung |
| Rendern | PNG-Einzelbilder in den Encoder (`crf 8`) | Keine JPEG-Stufe dazwischen |
| Endfassung | H.264 High, `crf 15`, geschlossene Bildgruppen | Die Plattform rechnet jede Datei neu. Je sauberer die Vorlage, desto besser das Ergebnis |
| Filmkorn | Weiches Korn nur auf der Helligkeit, Stärke 10 (`KORN`), in 12 Bit gerechnet | Verbindet Bild und Grafik und gibt geglätteten Flächen wieder eine Oberfläche. Gemessen nach einer Kompression wie auf der Plattform: bis Stärke 14 geht unter 1 % Feinzeichnung verloren, bei 28 sind es 5 % |

Die Grenze: Was die Quelle nicht enthält, entsteht nicht. Einzelne Haare und das Netz der Montur gibt ein Messenger-Video nicht her, und erfunden wird nichts. Der größte Hebel ist deshalb die Originaldatei vom Handy: in WhatsApp als **Dokument** schicken oder per Drive-Link teilen, nie als Video.

## Befehle

Einmalig:

```bash
npm install
```

`$Q` ist der Ordner mit den Quellen (Arbeitskopie, Masken, hochgerechnete Bilder), `$W` die Datei mit den Wortzeiten, `original.mp4` die unveränderte Datei.

Arbeitskopie und Zuordnung zum Original:

```bash
ffmpeg -i original.mp4 -an -vf fps=30 -c:v libx264 -crf 12 $Q/base30.mp4
```

```bash
python tools/zuordnung.py original.mp4 $Q/base30.mp4 $Q
```

Damit das Reel die Originalbilder der Reihe nach zeigt, das Original in den Quellordner verlinken. Verfolgte Punkte, die an der Arbeitskopie gemessen wurden, einmal auf die Zählung des Originals umstellen (ein zweiter Aufruf wird abgelehnt). `ARBEITSKOPIE=1` vor `build.py` schaltet auf die alte Bildfolge zurück:

```bash
ln -s "$PWD/original.mp4" $Q/original.mp4
```

```bash
python tools/zuordnung.py spur $Q src/data/spur-v-topper.json
```

Alle Bilder hochrechnen, die die Reels brauchen (40 Minuten je Filmminute auf vier Kernen, ein abgebrochener Lauf macht weiter). Beim ersten Lauf lädt das Werkzeug die Netzgewichte und prüft ihre Prüfsumme, `NETZE` ist der Ordner dafür:

```bash
NETZE=$Q/netze KERNE=4 python tools/hochrechnen.py original.mp4 $Q reels/joker.json reels/klicks.json
```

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

Beim Hochladen in Instagram unter „Erweiterte Einstellungen“ den Schalter „In höchster Qualität hochladen“ einschalten, bei TikTok vor dem Posten die HD-Option (in der englischen App „Upload HD“). Sonst rechnet die App die Datei schon vor dem Hochladen klein.

`public` ist im Bündel nur verlinkt. Während ein Render läuft, dieses Reel nicht neu bauen und nicht bündeln. `BILD=jpeg` vor `render.mjs` ist schneller und reicht für Proben.

Das Nahbild für Lupe, Riesenlinse und die Buchstaben „HAAR“ in Reel 4 ist ein Ausschnitt aus dem echten Atelierfoto des Stücks. Es wird nur gedreht und beschnitten, nicht retuschiert, nicht geschärft, nicht umgefärbt:

```bash
python tools/nahfoto.py atelierfoto.jpg public/gemeinsam/nahfoto.jpg
```

Im Bild steht dazu „Foto: dasselbe Stück im Atelier“. Der frühere Nahfilm aus dem Produktfilm wird nicht mehr gezeigt, das Werkzeug dazu ist entfernt: Hochgerechnet sah er aus wie Holzmaserung, und eine Lupe, die weniger zeigt als das Bild daneben, beweist nichts.

Schalter für die Freistellung, zum Vergleichen (Standard ist jeweils an):

| Schalter | Wirkung |
|---|---|
| `SPALT=0` | schmale Risse zwischen Haarteil und Hand bleiben offen (`zwickel.spalt`, über die Zeit beruhigt von `zwickel.ruhig`) |
| `SAUM=0` | die Haarmaske wächst nicht bis zur Hand (`Natur._bis_zur_hand`), der Weißabgleich endet dann ein paar Pixel vor den Fingern |
| `NUR=schnitt,schnitt` | baut nur diese Schnitte neu |

So bleibt die Freistellung ruhig (`tools/zwickel.py`):

- **Risse an den Händen** schließt `spalt` je Bild nur als Vorschlag. `ruhig` entscheidet über den ganzen Schnitt: Eine Füllung bleibt, wenn sie mindestens sieben Bilder hält, auch wenn der Riss dabei ein paar Pixel wandert. Am Anfang und Ende des Schnitts zählt nur, was der Schnitt selbst zeigt. Kürzere Füllungen bleiben nur dort stehen, wo sie einen Aussetzer der Freistellung flicken: Die Stelle deckt kurz davor und kurz danach, dazwischen fällt sie für wenige Bilder aus.
- **Je Bild wird danach nichts mehr entschieden.** `schliesse` legt die beruhigte Füllung nur noch auf. Jede Entscheidung je Bild kippt an ihrer Schwelle und flackert.
- **Gegenstände im Raum** (`DINGE`, zurzeit der schwarze Knopf am Sofa) gehören nicht zum Motiv. `ring` misst je Bild, wie frei der Knopf steht (Anteil heller Wand im Ring um seinen Kopf: frei 100 %, Schürze am Knopf 33 bis 50 %). `gewicht` macht daraus über den ganzen Schnitt die Entscheidung: Der Knopf zählt nur zum Raum, wo er zwei Bilder davor und danach frei steht, der Wechsel läuft über zwei Bilder. `dinge` nimmt dann aus der Deckung, was schwarz ist wie der Knopf, in seinem Umriss liegt und helle Wand neben sich hat. Liegt Haar davor, bleibt das Haar. Liegt die dunkle Schürze oder ein Ärmel am Knopf, bleibt alles stehen: Dunkel auf Dunkel fällt nicht auf, und der Rand der Kleidung bleibt ruhig.
- Einzelbilder für Proben und Messungen (`PROBE`, `tools/farbprobe.py`) laufen ohne `ruhig` und ohne `gewicht`, weil sie keinen Zeitverlauf haben: Dort entscheidet das Bild allein.

## Felder in `reels/<name>.json`

| Feld | Bedeutung |
|---|---|
| `in`, `out` | Sekunden im Quellvideo |
| `kamera` | Fahrt des Schnitts: `{"z": [von, nach], "at": [x, y]}`, Zoom am Anfang und Ende und der Punkt, auf den sie zielt (Endpixel) |
| `haar` | Haarmaske: `datei`, `start`, `person` (Personenmaske daneben), `spitzen` (die oberen Spitzen der Montur samt Clips gehören zum Haarteil) |
| `arm` | Maske für eine Hand, die der Freistellung fehlt |
| `farbe` | Farbsimulation auf dem gefilmten Haar, zum Beispiel `[[0,"original"],[15,"schwarz"]]`. In keinem Reel mehr benutzt: Das umgefärbte Haar sah künstlich aus. Andere Farben zeigt Reel 3 als gezeichnete Mustersträhne (`Straehne` in `src/lib/Woerter.tsx`) |
| `ohne` | Vieleck, das ganz aus dem Bild fällt |
| `zwickel` | Felder mit beigen Zimmerresten in der Armbeuge |
| `hell`, `weg` | Helles oder alles im Feld entfernen |
| `stoff`, `fest`, `schutz` | Ärmel schließen, Feld immer deckend, Feld vor der Automatik schützen |
| `haut` | Feld, in dem ein Handgelenk in der Haarmaske liegt |

Felder stehen in Quellpixeln (576 × 1024) als `[x0, y0, x1, y1, von, bis, wert]`. `von` und `bis` zählen Bilder innerhalb der Szene.

## Regeln, die nicht verhandelbar sind

- Das Haar im Bild ist das Haar aus dem Video. Hochgerechnet wird nur mit einem Netz, das auf Treue trainiert ist und zusammenträgt, was in den Nachbarbildern wirklich steht. Kein generatives Modell, keine erfundenen Strähnen, kein nachgezeichnetes Gesicht.
- Die Haarfarbe ist ein Weißabgleich auf die gemessene Farbe des Stücks plus eine Belichtungskorrektur nur im Haarteil, keine Umfärbung. Andreas Haut wird nie automatisch aufgehellt.
- Andere Haarfarben werden gezeichnet (Mustersträhne), nie auf das gefilmte Haar gelegt. Ein echtes Foto im Film ist als Foto beschriftet.
- Die Reels heißen nirgends „unbearbeitet". Sie zeigen Person und Stück, wie sie sind, und das genügt.
- Preis, Verfügbarkeit und „Einzelstück" vor jedem Export im Live-Shop prüfen.
- Bilder und Videos von Personen verlassen diesen Rechner nicht. Die Netzgewichte kommen einmal aus dem Netz, gerechnet wird hier.
