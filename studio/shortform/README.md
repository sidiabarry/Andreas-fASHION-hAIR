# Shortform-Studio

Aus einem langen Video von Andrea werden fertige Reels: 1080 × 1920, 30 Bilder pro Sekunde, Ton auf Social-Lautheit.
Was wir warum erzählen, steht in [`docs/SHORTFORM-STRATEGIE.md`](../../docs/SHORTFORM-STRATEGIE.md). Fertige Beitragstexte stehen in [`docs/REELS-1-BIS-4-TEXTE.md`](../../docs/REELS-1-BIS-4-TEXTE.md), die Farbmessung in [`docs/HAARFARBE-422.md`](../../docs/HAARFARBE-422.md).

## Ablauf für ein neues Video

| Schritt | Was passiert | Werkzeug |
|---|---|---|
| 1. Sichten | Video ansehen, Produkt im Live-Shop bestimmen, Preis und Verfügbarkeit prüfen | von Hand |
| 2. Wörter | Stimme aus dem Original holen und säubern, mitschreiben, jedes Wort zeitlich festlegen | `ffmpeg`, `tools/align.py` |
| 3. Auswählen | Eine Angst, ein Beweis, ein nächster Schritt. Schnitte und Kamerafahrt in `reels/<name>.json` eintragen | von Hand |
| 4. Arbeitskopie | Das Original bleibt unangetastet. Für Masken und Schnittpunkte gibt es eine Kopie mit gleichmäßig 30 Bildern pro Sekunde. Eine Liste hält fest, welches Originalbild an jeder Stelle steht. Gezeigt wird später das Original, Bild für Bild | `ffmpeg`, `tools/zuordnung.py` |
| 5. Freistellen | Haar und Andrea getrennt verfolgen, leeres Zimmer als Vergleichsbild. Anderer Raum oder Bildausschnitt: zuerst die Maße des Zimmers anpassen (siehe unten) | `tools/maske.py`, `tools/matte.py`, `tools/platte.py` |
| 6. Hochrechnen | Jedes gebrauchte Bild aus dem Original auf doppelte Größe bringen (1152 × 2048) | `tools/hochrechnen.py` |
| 7. Farbe eichen | Farbe des Stücks messen, Weißabgleich in `tools/natur.py` eintragen (`ROH` = Haar im Video, `ZIEL` = gemessenes Stück), fertige Bilder nachmessen, je Schnitt `weiss` eintragen, noch einmal messen. Nach dem Mastern dieselben Bilder in der fertigen Datei messen | `tools/farbprobe.py`, `tools/farbprobe_fertig.py`, `tools/farbbericht.py` |
| 8. Bauen | Bilder und Zeitdaten für jede Szene rechnen, Kamerafahrt einrechnen | `tools/build.py` |
| 9. Prüfen | Einzelbilder neben dem Rohbild ansehen, Löcher im Motiv suchen lassen und jede Stelle am Bild entscheiden | `tools/bildprobe.py`, `tools/loecher.py` |
| 10. Gestalten | Typografie, Licht und Effekte | `src/reels/<Name>.tsx` |
| 11. Ton | Musik und Geräusche erzeugen, mit der Stimme mischen, am fertigen Reel prüfen | `tools/sound.py`, `tools/mix.py`, `tools/tonpruefung.py` |
| 12. Rendern | Verlustfreie Einzelbilder in den Encoder, danach Ton, Filmkorn und Endfassung | `tools/render.mjs`, `tools/master.py` |
| 13. Freigabe | Andrea vergleicht Farbe und Wortlaut mit dem echten Stück | **Mensch entscheidet** |

**Maße des Zimmers.** Vier Stellen im Code kennen dieses eine Zimmer in diesem Bildausschnitt (Quellpixel, 576 × 1024). Bei einem neuen Raum oder einer anderen Kameraposition stimmen sie nicht mehr, und die Freistellung vergleicht dann mit einer erfundenen Wand, ohne zu warnen:

| Stelle | Was dort steht | Neuer Raum |
|---|---|---|
| `tools/frei.py`, `Frei.__init__`, Türrechteck | x 208 bis 314, y 376 bis 592: Tür hinter dem Kopf, nie frei zu sehen, wird aus den Leisten darüber fortgesetzt | Rechteck auf die nie gesehene Stelle setzen oder die drei Zeilen streichen |
| `tools/frei.py`, `Frei.__init__`, `zone` | Zwei Vielecke unten links und rechts: Fell und Wand, wo Zimmerreste vorkommen | Vielecke neu setzen |
| `tools/zwickel.py`, `reste`, Lagegrenzen | x bis 128 sowie ab 424 mit y ab 790: Wo kaltgraue Flecken Zimmer sein dürfen | Grenzen neu setzen |
| `tools/zwickel.py`, `DINGE` | Der schwarze Knopf am Sofa | Eigene kleine Gegenstände eintragen oder leer lassen |

Dazu kommt der Ohrring (Suchstreifen und `anker`, siehe unten). Ist keiner zu sehen, `anker` leeren und `tools/ohrring.py` trotzdem aufrufen, sonst gilt die Bahn aus dem alten Video weiter.

## Woher die Schärfe kommt

Ein Messenger-Video hat 576 × 1024 Bildpunkte und ist stark komprimiert. Jede Stufe unten ist gemessen, nicht geschätzt.

| Stufe | Was passiert | Warum |
|---|---|---|
| Original statt Kopie | Die Bilder zum Zeigen kommen direkt aus der Originaldatei | Zwei Kompressionsstufen weniger als über die Arbeitskopie |
| Jedes Bild einmal | Liegt `original.mp4` im Quellordner, zeigt das Reel die Originalbilder der Reihe nach | Handys filmen nicht gleichmäßig. Die Arbeitskopie gleicht das aus, indem sie etwa alle 21 Bilder eines doppelt zeigt und eines auslässt. Das sieht man als Ruckler. Das Bild läuft dadurch höchstens ein bis zwei Bilder vor dem Ton, das ist die unauffällige Richtung |
| Entblocken | Leichter klassischer Filter vor dem Netz (`spp=4:3`) | Sonst bleibt auf glatter Haut das 4×4-Raster der Kompression als feines Mosaik stehen. Haar, Augen und Clips verlieren dabei 1 bis 3 % Feinzeichnung |
| Zeitliches Netz | 13 Bilder gehen hinein, das mittlere kommt doppelt so groß heraus (`tools/zeitnetz.py`) | Was die Kompression in einem Bild zerstört hat, steht oft noch im Nachbarbild. Das Netz trägt echte Inhalte zusammen und flimmert von allen geprüften Verfahren am wenigsten |
| Nachschärfen | Unscharfmaske mit Schwelle (`look.scharf`) | Hebt Kanten. Rauschen und Blockreste unter der Schwelle bleiben liegen |
| Zähne ausgenommen | Zwischen den Lippen wird nicht geschärft, die Helligkeit kommt dort zur Hälfte aus dem weichgezeichneten Rohbild (`tools/mund.py`) | Der Codec streut dunkle Körner in die Zähne. Hochgerechnet und geschärft sahen sie aus wie Zahnlücken. Gezeichnet oder gebleicht wird nichts |
| Ebenengröße | Alles Sichtbare wird in 1152 × 2048 gerechnet, die Kamerafahrt mit Lanczos eingerechnet | Der Browser skaliert nur bilinear, das kostet rund ein Viertel der Feinzeichnung |
| Ebenen verlustfrei | `fg/*.png` statt WebP | WebP mit Güte 96 kostet an dieser Stelle 4 % Feinzeichnung |
| Rendern | PNG-Einzelbilder in den Encoder (`crf 8`) | Keine JPEG-Stufe dazwischen |
| Endfassung | H.264 High, `crf 15`, geschlossene Bildgruppen | Die Plattform rechnet jede Datei neu. Je sauberer die Vorlage, desto besser das Ergebnis |
| Filmkorn | Weiches Korn nur auf der Helligkeit, Stärke 10 (`KORN`), in 12 Bit gerechnet | Verbindet Bild und Grafik und gibt geglätteten Flächen wieder eine Oberfläche. Gemessen nach einer Kompression wie auf der Plattform: bis Stärke 14 geht unter 1 % Feinzeichnung verloren, bei 28 sind es 5 % |

Die Grenze: Was die Quelle nicht enthält, entsteht nicht. Einzelne Haare und das Netz der Montur gibt ein Messenger-Video nicht her, und erfunden wird nichts. Der größte Hebel ist deshalb die Originaldatei vom Handy: in WhatsApp als **Dokument** schicken oder per Drive-Link teilen, nie als Video.

## Befehle

Einmalig (Python 3.13, Node 22, `ffmpeg` im Pfad):

```bash
npm install
```

```bash
pip install -r requirements.txt
```

Die Netze zum Hochrechnen, Verfolgen und Mitschreiben lädt das jeweilige Werkzeug beim ersten Lauf selbst. Nur das Netz für die Personenmaske holt man von Hand:

```bash
mkdir -p models && curl -L -o models/rvm.onnx https://github.com/PeterL1n/RobustVideoMatting/releases/download/v1.0.0/rvm_mobilenetv3_fp32.onnx
```

Das ist RobustVideoMatting von Peter Lin (GPL-3.0). Es läuft hier als Werkzeug und liegt nicht im Repo (`models` steht in `.gitignore`). Unsere Datei kam von einem Spiegel auf Hugging Face (`LPDoctor/video_matting`), SHA-256 `88d4531297118f595bf2fd60f6f566aec2e559393802d1f436c380f0cbbd2828`.

`$Q` ist der Ordner mit den Quellen (Arbeitskopie, Masken, hochgerechnete Bilder), `$W` die Datei mit den Wortzeiten, `original.mp4` die unveränderte Datei.

Ist die Handydatei eine HDR-Aufnahme (so filmen viele iPhones), zuerst umrechnen, sonst wird das ganze Bild fast neun Stufen L\* zu dunkel und blasser. `ffprobe handy.mov` zeigt dann `bt2020nc` und `arib-std-b67`:

```bash
ffmpeg -i handy.mov -vf "zscale=t=linear:npl=203,format=gbrpf32le,zscale=p=bt709,tonemap=clip,zscale=t=bt709:m=bt709:r=tv,format=yuv420p" -c:v libx264 -crf 8 -color_primaries bt709 -color_trc bt709 -colorspace bt709 -color_range tv -c:a copy original.mp4
```

Geprüft an zwölf Bildern, die wir nach HDR und zurück gerechnet haben: im Mittel höchstens 0,1 Stufen daneben. An einer echten iPhone-Datei steht die Probe noch aus. Glanzlichter, die nur in HDR Zeichnung haben, werden dabei weiß.

Stimme herausholen und säubern. Die Filterwerte passen zu dieser leisen Aufnahme, bei einer anderen zuerst `volume` anpassen:

```bash
ffmpeg -i original.mp4 -vn -ac 1 -ar 48000 stimme48.wav
```

```bash
ffmpeg -i stimme48.wav -af "highpass=f=85,afftdn=nr=16:nf=-52:tn=1,equalizer=f=240:t=q:w=1.1:g=-2,equalizer=f=3400:t=q:w=1.2:g=2.5,acompressor=threshold=-42dB:ratio=3:attack=8:release=140:makeup=1,volume=21dB,alimiter=limit=0.7" stimme-sauber.wav
```

Wortzeiten. `saetze.json` ist die gegengelesene Mitschrift mit Sekunden: `[[31.9, 36.6, "Es ist eine Sache die man auch benennen kann wie ein Joker"], …]`:

```bash
python tools/align.py stimme-sauber.wav saetze.json $W
```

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

Personenmaske über den ganzen Film, in Stücken. Der Dateiname ist die Startsekunde, so findet `build.py` sie wieder:

```bash
mkdir -p $Q/matte && python tools/matte.py $Q/base30.mp4 0 34 $Q/matte/0.mkv && python tools/matte.py $Q/base30.mp4 34 68 $Q/matte/34.mkv
```

Haarteil und Person je Schnitt getrennt verfolgen. Zuerst Anfang und Ende in Sekunden, dann der Name, die Rechengröße (1024 genau, 640 dreimal schneller) und vier Punktlisten: auf dem Haar, neben dem Haar, auf der Person, neben der Person. `RUECK=1` verfolgt von hinten nach vorn, wenn das Haar erst am Ende gut zu sehen ist. Danach entstehen `k5.mkv` (Haar) und `k5p.mkv` (Person):

```bash
QUELLE=$Q python tools/maske.py 27.7 30.2 k5 640 "371,667;269,752;439,498" "134,490;252,498" "134,490;142,413;252,498" "371,667;66,888;371,430"
```

Das leere Raumbild (`tools/platte.py $Q`) nach dem Rechnen ansehen und nachbessern. Schnelles Haar kennt die Maske nicht, deshalb mischt der Median an einzelnen Stellen Haarreste und verschiedenes Licht. Hier standen ein brauner Keil über der Steckdose und Schürzenränder, die als Wand galten. Sechs Zahlen ersetzen ein Rechteck durch den Median weniger Bilder, in denen die Wand sichtbar frei ist (`x0,y0,x1,y1,von,bis`, Bilder der Originaldatei). Vier Zahlen melden ein Rechteck als „nie frei gesehen“. Für dieses Video:

```bash
python tools/platte.py $Q 376,815,470,1024,2560,2596
```

```bash
for r in 380,985,442,1024 442,1000,448,1024 448,1010,456,1024; do python tools/platte.py $Q $r; done
```

Den Ohrring verfolgen (eine Viertelminute, `kontrolle.jpg` zeigt jeden vierten Treffer). Gelesen wird nur Bildzeile 420 bis 620 der Quelle: Hält Andrea den Kopf in einem neuen Video höher oder tiefer, `OBEN` und `UNTEN` in `tools/ohrring.py` anpassen. Vorher in `src/data/ohrring.json` je Szene und Ohr Ankerpunkte setzen. Dreht sich der Kopf schnell, alle sechs bis acht Bilder einen, dazwischen gilt die gerade Linie. Ist vom Ring nur ein schmaler Rest zu sehen (Kopf fast im Profil), die Bilder im Abschnitt als `"eng": [[von, bis]]` eintragen, sonst bleibt ein rundes Stück Wand daneben stehen:

```bash
python tools/ohrring.py $Q kontrolle.jpg
```

Den Mund finden, damit die Zähne nicht geschärft werden (anderthalb Minuten). Das Netz ist YuNet aus dem OpenCV Zoo (MIT-Lizenz, 230 KB, SHA-256 `8f2383e4dd3cfbb4553ea8718107fc0423210dc964f9f4280604804ed2552fa4`), gespeichert werden nur die Mundwinkel:

```bash
curl -L -o models/yunet.onnx https://huggingface.co/opencv/face_detection_yunet/resolve/main/face_detection_yunet_2023mar.onnx
```

```bash
python tools/mund.py original.mp4 models/yunet.onnx src/data/mund.json reels/*.json
```

Die goldene V-Linie auf die echte Kante der Montur legen. Verfolgt sind nur Clips und Spitze, eine Gerade dazwischen läge bis zu 40 Pixel daneben. Die Bildbereiche stehen in `SEITEN`:

```bash
python tools/vkante.py original.mp4 src/data/spur-v-topper.json src/data/v-kante.json kontrolle-v.jpg
```

Alle Bilder hochrechnen, die die Reels brauchen (40 Minuten je Filmminute auf vier Kernen, ein abgebrochener Lauf macht weiter). Beim ersten Lauf lädt das Werkzeug die Netzgewichte und prüft ihre Prüfsumme, `NETZE` ist der Ordner dafür. Fehlt dem Prozessor AMX (`grep amx /proc/cpuinfo` bleibt leer), vorher einmal `tools/zeitnetz8.py` laufen lassen, sonst dauert es achtmal so lange:

```bash
NETZE=$Q/netze KERNE=4 python tools/hochrechnen.py original.mp4 $Q reels/joker.json reels/klicks.json
```

Eine Szene schnell prüfen (etwa 15 Sekunden, mit `ROH=1` steht dasselbe Originalbild daneben):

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

`KERNE` nach dem Speicher wählen: Jeder Schnitt läuft in einem eigenen Prozess und liegt dabei ganz im Speicher, ein langer (110 Bilder) braucht rund 3,5 GB. Reicht es nicht, bricht der Bau ab und nennt die Schnitte, die fehlen. Dann nur diese mit `NUR` und weniger `KERNE` neu bauen.

Löcher im Motiv suchen, bevor gerendert wird (rund 15 Sekunden je Reel). Die Bögen zeigen links das Rohbild, rechts die Deckung. Darüber stehen Schnitt, Bilder im Schnitt und Ort in Quellpixeln, das sind genau die Zahlen für ein Feld (`schutz`, `fest`, `roh`). Die meisten Funde sind echte Lücken, das entscheidet nur ein Blick auf das Bild:

```bash
KERNE=4 python tools/loecher.py joker $Q public out/loecher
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

Musik und Geräusche einmal erzeugen (alles selbst gerechnet, keine fremden Aufnahmen), dann je Reel mischen. `master.py` braucht die Mischung:

```bash
python tools/sound.py klang
```

```bash
python tools/mix.py reels/joker.json src/data/joker.json stimme-sauber.wav klang out/joker.wav
```

```bash
python tools/master.py joker out/fertig/reel-1-ihr-joker.mp4
```

Am fertigen Reel prüfen, ob die Stimme bildgenau sitzt und jedes Wort trotz Musik zu verstehen ist:

```bash
python tools/tonpruefung.py out/fertig/reel-1-ihr-joker.mp4 reels/joker.json src/data/joker.json stimme-sauber.wav
```

Das Cover ist ein Bild aus dem fertigen Reel, 110 Pixel nach unten geschoben, damit die Schrift im Profilraster Luft hat (Bildnummern der ersten vier Reels: 45, 8, 26, 34):

```bash
python tools/titelbild.py out/fertig/reel-1-ihr-joker.mp4:45 out/fertig/cover-reel-1-ihr-joker.jpg 110
```

Beim Hochladen in Instagram unter „Erweiterte Einstellungen“ den Schalter „In höchster Qualität hochladen“ einschalten, bei TikTok vor dem Posten die HD-Option (in der englischen App „Upload HD“). Sonst rechnet die App die Datei schon vor dem Hochladen klein.

`public` ist im Bündel nur verlinkt. Während ein Render läuft, dieses Reel nicht neu bauen und nicht bündeln. `BILD=jpeg` vor `render.mjs` ist schneller und reicht für Proben.

Das Nahbild für Lupe, Riesenlinse und die Buchstaben „HAAR“ in Reel 4 ist ein Ausschnitt aus dem echten Atelierfoto des Stücks. Es wird nur gedreht und beschnitten, nicht retuschiert, nicht geschärft, nicht umgefärbt:

```bash
python tools/nahfoto.py atelierfoto.jpg public/gemeinsam/nahfoto.jpg
```

Das Haarteil auf der Schlusskarte ist ein freigestelltes Atelierfoto. Der Saum wird für jeden Pixel ausgerechnet, damit einzelne Härchen stehen bleiben (braucht zusätzlich `pip install pymatting==1.1.16`, am besten in einer eigenen Umgebung). Vielecke am Ende schützen helle, glatte Teile, die sonst als Tuch gelten. Mit `tuch:` davor gilt das Gegenteil: Dort liegt sicher Tuch, hier der cremefarbene Schein, den die Handykamera links neben das Haar legt.

```bash
python tools/produktfoto.py atelierfoto.jpg public/gemeinsam/v-topper-haar.webp 1240 tuch:128,520,93,582,78,644,73,706,79,768,94,830,117,892,146,954,182,1016,217,1078,258,1140,287,1202,322,1264,348,1314,240,1314,150,1140,60,1000,20,850,20,600,60,520
```

```bash
python tools/produktfoto.py atelierfoto-clips.jpg public/gemeinsam/v-topper-clips.webp 1240 474,316,529,296,577,404,532,426
```

In Reel 4 steht unter der Lupe „Foto: dasselbe Stück im Atelier“. Der frühere Nahfilm aus dem Produktfilm wird nicht mehr gezeigt, das Werkzeug dazu ist entfernt: Hochgerechnet sah er aus wie Holzmaserung, und eine Lupe, die weniger zeigt als das Bild daneben, beweist nichts.

Schalter für die Freistellung, zum Vergleichen (Standard ist jeweils an):

| Schalter | Wirkung |
|---|---|
| `SPALT=0` | schmale Risse zwischen Haarteil und Hand bleiben offen (`zwickel.spalt`, über die Zeit beruhigt von `zwickel.ruhig`) |
| `HAERCHEN=0` | Andreas eigene feine Haare über dem Scheitel stehen nur als lose Striche da. Sonst wird ihre Deckung am leeren Raum gemessen: Die Kamera steht still, also zeigt der Unterschied zur Wand je Bildpunkt, wie viel Haar davor liegt. Es zählt nur, was am Kopf hängt (`zwickel.haerchen`) |
| `SCHWUNG=0` | verwischte Haarspitzen behalten eine harte Kante (`zwickel.schwung` aus, auch in den Feldern `auslauf`) |
| `WAND=10` | Weichheit des Randes für ein wanderndes `ohne`, wenn der Schnitt kein `ohne_weich` nennt (sonst 6) |
| `LAMPE=0.5` | wie viel vom gelben Stich der Deckenlampe in den Feldern `lampe` herausgerechnet wird (sonst 0.8, 0 = nichts, 1 = alles) |
| `SAUM=0` | die Haarmaske wächst nicht bis zur Hand (`Natur._bis_zur_hand`), der Weißabgleich endet dann ein paar Pixel vor den Fingern |
| `RAND=0` | der äußerste Haarrand vor Haut wird nicht nach der Helligkeit gefärbt (`Natur._hautrand`), dort bleibt ein heller Strich stehen |
| `NAHT=0` | die Naht zwischen Haar und Haut behält den fliederfarbenen oder weißen Strich aus dem Rohfilm (`Natur._naht`) |
| `STOFF=0` | loses Haar vor schwarzem Stoff wird als dichte Fläche gefärbt statt als durchscheinende Strähnen (`Natur._stoffrand`) |
| `TON=0` | alle Strähnen bekommen denselben Farbton. Sonst sind dunkle warmbraun und helle fast aschig, so wie am echten Stück gemessen (`Natur._straehnen`, Standard 0.8) |
| `WARM=0` | der Haaransatz im Licht der Zimmerlampe wird nicht örtlich nachgeglichen und steht karamellbraun da. Sonst zieht ein zweiter und dritter Durchgang auf kleiner Fläche (9 und 5 Quellpixel) ihn auf denselben Farbton wie die Längen, kleine Unterschiede bleiben (`Natur.faerben`, Standard 0.9) |
| `METALL=0` | die Clips werden wie helle Strähnen behandelt und sehen beigegrau aus. Sonst behalten sie in den Feldern `clips` ihren Metallton (`Natur._metall`) |
| `STETIG=0` | Deckung und Haarfarbe werden nicht über die Zeit beruhigt (`tools/stetig.py`, Standard: drei Bilder davor und danach) |
| `MUND=0` | die Zähne werden geschärft wie der Rest |
| `NUR=schnitt,schnitt` | baut nur diese Schnitte neu |

So bleiben die Hände ganz (`tools/frei.py`):

- **Haut und Tür sind im Fensterlicht fast gleich hell und gleich bunt.** Regeln, die Reste des Raums über Helligkeit und Abstand suchen, halten eine beleuchtete Hand deshalb für die Tür. In den ersten Fassungen fehlten so in Reel 1 eine Handfläche und in Reel 2 über 50 Bilder fast die ganze linke Hand.
- **`eigen` misst stattdessen die Farbrichtung.** Licht und Schatten verschieben die Wand nur zwischen Gelb und Blau. Haut weicht zwischen Grün und Magenta ab, das rohe Haar ist blauer, als die Wand je wird. Gemessen an rund 1,1 Millionen Pixeln aus allen Schnitten: rund 95 % der Haut vor der Tür erkannt, 0,02 % der Tür verwechselt. Haut und Haar werden getrennt gemeldet, weil für sie verschiedene Regeln gelten.
- **`gleich` vergleicht die Kanten mit dem leeren Raum.** Die Kamera steht still. Wo das Bild dieselben Kanten an derselben Stelle zeigt, ist es Raum, auch wenn der Farbton im Schatten kippt.
- **`nur_raum` entscheidet je Fleck.** Ein Fleck mitten im sicheren Motiv fällt nur weg, wenn er beweist, dass er Raum ist: durch dieselbe Zeichnung wie der leere Raum oder, vor der glatten Tür, durch genau deren Farbe und Helligkeit.
- **`festhalten` gilt zuletzt.** Was sicher Haut oder Haar ist, nimmt keine Regel mehr weg. Zwischen Haut und Haut schließt es Ring, Nägel und Schatten der Handfläche. Zwischen Haut und Haar schließt es nichts, dort liegt fast immer der Raum.
- **`schwarz` erkennt schwarze Kleidung am leeren Raum dahinter.** Schürze, Ärmel und Schultern liegen oft abgetrennt hinter dem Haarteil und fielen deshalb als loser Rest weg. Die Kamera steht, also zählt der Vergleich: Was höchstens 60 % so hell ist wie dieselbe Stelle im leeren Raum, kann kein Schatten sein. Gemessen an 15 Millionen Raumpixeln: 0,01 % verwechselt, 95 bis 98 % der dunklen Kleidung erkannt.
- **`anders` ist das Gegenstück.** Was heller oder bunter ist, als Licht den leeren Raum machen kann, gehört zum Motiv (0,06 % verwechselt).
- **`motiv` fasst beides mit Haut und Haar zusammen** und gilt auch gegen die Möbelregel (`moebel`) und gegen das Vieleck `ohne`: Beide nehmen nur noch weg, was nicht sicher Motiv ist.
- **`hand`** (Feld im Schnitt) holt eine schnell bewegte, verwischte Hand zurück, die schon der rohen Freistellung fehlt. Es kommen nur echte Bildpunkte dazu.
- **Im Zweifel bleibt etwas stehen.** Ein Rest des echten Raums im Motiv fällt kaum auf, weil dahinter derselbe Raum steht, nur unscharf. Ein Loch in der Hand fällt sofort auf.
- **Haut im Motiv ist nie durchsichtig** (`zwickel.weg`, letzter Schritt). Vor braunem Korb und Holz ist sich schon die rohe Freistellung bei Fingern und Armen unsicher, dann scheint der Raum durch den Finger. Was Haut ist und mehr als ein paar Bildpunkte innerhalb der Kante liegt, deckt deshalb voll. Die weiche Kante bleibt weich.
- Zum Prüfen Bilder nie per Sprung aus der WhatsApp-Datei lesen: Ihre Zeitstempel sind ungleichmäßig, `cv2` landet dann stellenweise ein Bild daneben. `original()` in `build.py` zählt in Dateireihenfolge und trifft immer.

So bleibt die Freistellung ruhig (`tools/zwickel.py`):

- **Risse an den Händen** schließt `spalt` je Bild nur als Vorschlag. `ruhig` entscheidet über den ganzen Schnitt: Eine Füllung bleibt, wenn sie mindestens sieben Bilder hält, auch wenn der Riss dabei ein paar Pixel wandert. Am Anfang und Ende des Schnitts zählt nur, was der Schnitt selbst zeigt. Kürzere Füllungen bleiben nur dort stehen, wo sie einen Aussetzer der Freistellung flicken: Die Stelle deckt kurz davor und kurz danach, dazwischen fällt sie für wenige Bilder aus.
- **Je Bild wird danach nichts mehr entschieden.** `schliesse` legt die beruhigte Füllung nur noch auf. Jede Entscheidung je Bild kippt an ihrer Schwelle und flackert.
- **Zum Schluss wird jeder Schnitt als Ganzes beruhigt** (`tools/stetig.py`). Zeigen die Nachbarbilder an einer Stelle dasselbe, müssen Deckung und Haarfarbe dort auch dasselbe entscheiden. Verglichen wird entlang der Bewegung und am festen Ort. Eine zweite Bedingung schützt schwingendes Haar: Nur wenn die Bilder davor und die Bilder danach sich einig sind, ist das Bild dazwischen ein Ausreißer. Läuft eine Kante durch, gilt das einzelne Bild. In drei geprüften Szenen kippt die Deckung in ruhigen Bereichen dadurch 26 bis 47 % seltener.
- **Gegenstände im Raum** (`DINGE`, zurzeit der schwarze Knopf am Sofa) gehören nicht zum Motiv. `ring` misst je Bild, wie frei der Knopf steht (Anteil heller Wand im Ring um seinen Kopf: frei 100 %, Schürze am Knopf 33 bis 50 %). `gewicht` macht daraus über den ganzen Schnitt die Entscheidung: Der Knopf zählt nur zum Raum, wo er zwei Bilder davor und danach frei steht, der Wechsel läuft über zwei Bilder. `dinge` nimmt dann aus der Deckung, was schwarz ist wie der Knopf, in seinem Umriss liegt und helle Wand neben sich hat. Liegt Haar davor, bleibt das Haar. Liegt die dunkle Schürze oder ein Ärmel am Knopf, bleibt alles stehen: Dunkel auf Dunkel fällt nicht auf, und der Rand der Kleidung bleibt ruhig.
- **Kein Zimmer in Haarfarbe.** In schneller Bewegung nimmt die Haarmaske für einzelne Bilder Fell, Wand oder Schrank neben dem Haar mit. Dort griffe dann der Weißabgleich des Haars, und das weiße Fell würde kurz goldbraun. `zimmer` vergleicht jede Stelle unter der Haarmaske mit dem nächsten Bild, in dem sie frei ist: Zeigt sie dasselbe, ist es das Zimmer und fällt aus der Haarmaske. Was einmal als Zimmer erkannt ist, bleibt es, solange die Stelle dasselbe zeigt. Die Regel ist streng, weil graue Strähnen vor grauer Wand ähnlich aussehen und ein Loch im Haar mehr auffällt als ein Stück goldene Wand. In geprüften Feldern (`zimmer` im Schnitt) greift sie großzügiger.
- **Einzelne Strähnen vor schwarzem Stoff gehören zum Haar.** Zwischen ihnen und dem Haarteil liegt oft eine dunkle Lücke, dort endet die Haarmaske. Ohne eigene Regel bleibt an der Haarkante ein bläulich-silberner Strich stehen (`_bis_zur_hand`, letzter Teil: schmal, heller als der Stoff daneben, farblos wie rohes Haar).
- **Das erste Bild einer Verfolgung bekommt die Maske des zweiten, entlang der Bewegung zurückgezogen** (`Umzug`). Die Verfolgung liefert dort nur einen groben Umriss. Ohne den Bewegungsausgleich stand das Haar in Reel 2 für ein Bild grau neben seiner Maske.
- **Kein blaues Stück Haarteil zwischen den Fingern.** Die Verfolgung lässt schmale Stücke zwischen Fingern und Nägeln oft aus. Ungeprüft bleiben sie blaugrau stehen, und der Blick geht genau dorthin. Gesucht wird mit einer Messung über alle Bilder, eingetragen wird von Hand (Feld `haarteil`), weil auch Zähne, Ringe und die Schürzenschnallen farblos sind.
- **Die Clips laufen durch denselben Weißabgleich wie das Haar.** Sie sind champagnerfarben, nicht weiß. Eine frühere Ausnahme für „kleine, sehr helle Punkte“ hat sie weiß gelassen und nebenbei Glanzlichter im Haar getroffen, die dann als weiße Flecken an der Haarkante standen. Belege in `docs/HAARFARBE-422.md`.
- **Blasse Haut wird nie golden** (`Natur._blasse_haut`). Eine Handfläche im Fensterlicht ist fast so farblos wie rohes Haar, und die Haarmaske wuchs deshalb in Handflächen und Fingerspitzen hinein. Entscheidend ist jetzt der Vergleich mit dem Haar daneben: Haut ist rötlicher. Wo die helle Kante der Montur genauso aussieht, steht ein Feld `montur`.
- **Kein heller Strich zwischen Haar und Gesicht** (`Natur._hautrand`). Im Handyvideo ist die Helligkeit scharf, die Farbe aber nur in groben Blöcken gespeichert. Wo Haar an Haut grenzt, färbt deren Rot deshalb auf die letzten Haarpixel ab. Die Hautregel hielt sie für Haut, sie blieben silbrig stehen, und das Haar sah aus wie ausgeschnitten. Jetzt entscheidet an diesem Rand die Helligkeit, wie viel vom Licht eines Pixels vom Haar kommt und wie viel von der Haut. Der Rand übernimmt die Haarfarbe von innen und geht in keine Messung ein. Ist die Haut fast so hell wie das Haar (Handfläche im Fensterlicht), lässt sich nichts trennen, und es bleibt bei der Hautregel.
- **Fingernägel in der Haarmaske behalten ihre Farbe** (`_naegel`: hell und rosa; rötliches Haar im Lampenlicht ist zugleich gelb und bleibt Haar).
- **Schwarzer Stoff behält seine Kante** (`schwarzer_stoff`). Die Regeln, die Raumlücken öffnen, nahmen am Rand auch drei bis acht Pixel Ärmel und Schürze mit: wellige Kanten, runde Lückenspitzen. Was groß, schwarz und in der rohen Freistellung Motiv ist, bleibt deshalb stehen. Geprüft als Umriss über alle 30 Schnitte.
- **Der Ohrring hat eine eigene Bahn** (`tools/ohrring.py`, `src/data/ohrring.json`). Er glänzt, ist ein gutes Dutzend Pixel groß und hängt genau an der Kante zwischen Wange und Wand. Jede Regel gegen Zimmerreste hat ihn halb weggebissen. Deshalb stellt ihn eine von Hand verankerte Bahn frei. In Abschnitten mit `eng` ist nur ein Rest des Rings zu sehen. Dort vergleicht `zwickel.stein` den Kreis mit der Farbe der Wand direkt daneben und lässt nur den Ring stehen. Wo er nicht zu verfolgen war (verdeckt, verwischt), gilt weiter die normale Freistellung.
- **Verwischtes Haar läuft weich aus** (`zwickel.schwung`). Schwingt das Haar schnell, zeigt der Film an den Spitzen Haar und Wand zugleich. Freigestellt und gefärbt stand es als braune Schaufel mit scharfem Rand da. Weil die Kamera steht, ist der leere Raum dahinter bekannt, und an jeder Stelle lässt sich ausrechnen, wie viel Haar die Mischung enthält. Dieser Anteil wird zur Deckung, die Wand wird aus der Farbe herausgerechnet. Das geschieht nur, wo das Haar sich schnell bewegt (gemessen am Bildfluss, `Umzug.tempo`), und nur so tief ins Haar hinein, wie die Bewegung reicht. Sehen Haar und Wand fast gleich aus, wird nicht geraten: Dort läuft nur der Umriss aus. Ruhiges Haar, Haut und Kleidung behalten ihre Kante. Hinter Andrea war der Raum nie zu sehen: Bis 45 Quellpixel über den gesehenen Rand hinaus wird er weitergeführt, dahinter läuft ebenfalls nur der Umriss aus. Schatten im Haar erkennt die Regel an der Farbrichtung, sonst hielte sie ihn für durchscheinende Wand.
- Einzelbilder für Proben und Messungen (`PROBE`, `tools/farbprobe.py`) laufen ohne `ruhig`, ohne `gewicht`, ohne `stetig` und ohne `zimmer`, weil sie keinen Zeitverlauf haben: Dort entscheidet das Bild allein.

## Zweiter Schnittplatz: ruhige Reels als Schleife

Für Reels mit wenigen langen Einstellungen, Schrift an der echten Wand und geschlossener Schleife. Ohne Remotion, direkt aus dem Rohfilm. Die Regeln dafür stehen in `.claude/skills/reels/SKILL.md`, die Felder der Schnittliste im Kopf von `tools/koenig.py`, Beispiele in `reels/koenig/`.

Einmalig die Schrift aus dem Paket holen (`public/` liegt nicht im Repo, `brotli` wird gebraucht):

```bash
mkdir -p public/schrift && python -c "
from fontTools.ttLib import TTFont
for a, b in (('normal', 'gerade'), ('italic', 'kursiv')):
    f = TTFont(f'node_modules/@fontsource/cormorant-garamond/files/cormorant-garamond-latin-600-{a}.woff2'); f.flavor = None; f.save(f'public/schrift/{b}.ttf')"
```

Rohschnitt als schnelle Vorschau (jedes 15. Bild). In `FILME` liegen `v1.mp4`, `v2.mp4` … und dazu die gereinigten Stimmen `stimme1.wav`, `stimme2.wav` …

```bash
FILME=filme SPRUNG=15 python tools/koenig.py reels/koenig/buegel.json bild vorschau.mp4
```

Steht der Schnitt, die benutzten Bilder auflisten und mit `tools/hochrechnen.py` nach `hoch/v<Film>/hoch` rechnen:

```bash
FILME=filme python tools/koenig.py reels/koenig/buegel.json liste
```

### Goldener Faden

Ein Faden zeichnet an Andreas echte Wand, hinter Haar und Händen: `faden` in der Schnittliste, entweder mit Punkten, mit Formen, die ineinander übergehen, oder mit `wort` (die Nadel schreibt). Beispiele: `fluegel.json` (Zeichnung), `druck.json` und `wunsch.json` (Formen), `minuten.json` (Uhr), `selbst.json` (Wort), `seiten.json` (zwei Aufnahmen, der Faden ist die Trennlinie).

Einmalig je Film die leere Wand rechnen. `RVM` zeigt auf die Personenmaske aus dem Abschnitt „Einmalig“ oben:

```bash
RVM=models/rvm.onnx python tools/leerwand.py filme/v1.mp4
```

Endfassung: Bild in voller Güte, Ton, beides zusammen.

```bash
FILME=filme HOCH=hoch python tools/koenig.py reels/koenig/buegel.json bild out/teile/buegel-1.mp4
```

```bash
FILME=filme python tools/koenig.py reels/koenig/buegel.json ton out/buegel.wav
```

```bash
KORN=5 python tools/master.py buegel out/fertig/extensions-a-bis-es-klickt.mp4
```

Der Look ist absichtlich keiner: `tools/licht.py` nimmt nur die Hälfte des Blaustichs aus den dunklen Flächen. Das Bild besteht zu 60 % aus dem hochgerechneten und zu 40 % aus dem originalen Bild, damit Haar und Haut nicht gemalt wirken. Musik und Geräusche rechnet `tools/klang.py` selbst, ohne fremde Aufnahmen.

## Dritter Schnittplatz: Andreas Stimme und echte Gegenstände

So entstehen die Reels seit dem 2. Januar 2027. Andreas Sätze tragen das Reel, zu ihren Schlüsselwörtern steht je ein in Blender gerechneter Gegenstand in ihrem Zimmer, hinter Haar, Händen und Bügel. Alles liegt in `stimme/` und rechnet nur auf diesem Rechner, ohne Grafikkarte.

Zwei Ordner außerhalb des Repos, per Umgebungsvariable gesetzt (Einzelheiten im Kopf von `stimme/ort.py`): `ARBEIT` mit den Rohfilmen `v1.mp4`, `v2.mp4`, `v3.mp4`, `MODELLE` mit den Netzen.

**Einmalig je Film**, aus `stimme/`:

```bash
python ../tools/leerwand.py $ARBEIT/v1.mp4 && python entrauschen.py 1 && python klangbild.py 1
```

**Wortlaut.** Zwei Modelle gegeneinander lesen, den geprüften Text in `saetze.json` eintragen, dann silbengenau auf den Ton legen:

```bash
python wortlaut.py 1 loop/s1-moss.wav Systran/faster-whisper-large-v3 4 gross && python wortzeiten.py
```

Klingt eine Stelle mehrdeutig, sagt `lesart.py`, welche Fassung der Ton am besten trägt (je näher an 0, desto besser). So zeigt es auch, ob ein Geräusch ein Wort verdeckt: einmal mit der trockenen Stimme, einmal mit der Mischung.

```bash
python lesart.py "2|12.3|13.7|perfekt|also perfekt"
```

**Plan.** Sätze in `plan.py`, Gegenstände, Kamera, Schrift und Geräusche in `reels/<id>.json`, Bewegungen in `szene-<id>.py`. Muster für die Gegenstände einmal zeichnen:

```bash
python raum.py && python vorlagen.py && python vorlagen2.py && python vorlagen3.py && python vorlagen4.py
```

**Schrift der Sehtafel** einmal holen (Arvo Bold, freie Lizenz SIL OFL; `public/` liegt nicht im Repo, `brotli` wird gebraucht). Aus `studio/shortform`:

```bash
npm pack @fontsource/arvo --pack-destination "${TMPDIR:-/tmp}" && tar -xzf "${TMPDIR:-/tmp}"/fontsource-arvo-*.tgz -C "${TMPDIR:-/tmp}" && mkdir -p public/schrift && python -c "
import os; from fontTools.ttLib import TTFont
f = TTFont(os.environ.get('TMPDIR', '/tmp') + '/package/files/arvo-latin-700-normal.woff2'); f.flavor = None; f.save('public/schrift/sehtafel.ttf')"
```

**Grobe Vorschau**, ein bis zwei Minuten Rechenzeit, dann ansehen:

```bash
./bau.sh zwei grob
```

```bash
GROB=1 ROHBILD=1 python dreh.py zwei still 0,0.5,1.2,4.5,8.4 blick.jpg
```

**Fertig bauen**, vom Tonschnitt bis zur Datei in `out/fertig/`:

```bash
./bau.sh zwei
```

**Abnehmen**, in dieser Reihenfolge: messen, gegenhören, dann Bild für Bild ansehen, was `pruefen.py` als Sprung meldet:

```bash
python pruefen.py ../out/fertig/stimme-1-zwei-minuten.mp4 zwei && python hoeren.py t ../out/fertig/stimme-1-zwei-minuten.mp4
```

Bei den Topper-Reels (Film 4) zusätzlich die Haarfarbe in der fertigen Datei gegen das echte Stück messen, nicht nur in der Vorstufe:

```bash
python haarton.py ../out/fertig/stimme-10-tschuess-hallo.mp4 tschuess
```

Was schon gerechnet ist und noch stimmt, bleibt liegen. Ändert sich eine Bewegung, rechnet Blender nur die Bilder neu, deren Lage sich geändert hat. Gerechnet wird je Bild nur das Rechteck, in dem der Gegenstand steht (viermal so schnell, bildgleich geprüft).

| Datei | Aufgabe |
|---|---|
| `tonschnitt.py`, `mischen.py`, `hoeren.py` | Sätze schneiden, leise Geräusche dazumischen (−14 LUFS, keine Musik; `weich: 1` lässt ein Geräusch ausweichen, sobald Andrea spricht), gegenhören |
| `tageslicht.py` | Blaustich ganz heraus, Helligkeit und warme Farben bleiben Punkt für Punkt |
| `requisit.py` | Die Gegenstände: Stoppuhr, Karte, Siegel, Lupe, Falter, Feder, Wanduhr, Schild, Pusteblume, Maßband. Spiegelt Andreas echtes Zimmer |
| `magnolie.py` | Magnolienzweig, der wächst und Blüte für Blüte aufgeht, dazu lose Blütenblätter |
| `gestirn.py` | Sonne und Mond an Messingarmen, die hinter Andreas Kopf gelagert sind; die Mondkugel dreht sich von der Sichel zum Vollmond |
| `krone.py` | Krone aus 72 Einzelteilen: schwebt als Collier, setzt sich Teil für Teil zusammen, fliegt wieder auseinander |
| `tafel.py` | Sehtafel aus Emaille an zwei Lederriemen, sechs Zeilen Buchstaben aus Lack, die hinter der Spitze des Zeigestocks golden werden. `satz()` rechnet den Schriftsatz ohne Blender |
| `wendeschild.py` | Ladenschild an zwei Ketten, das Wort für Wort umklappt; mit laufender Uhr, Ketten, die länger und dichter werden |
| `sanduhr.py` | Sanduhr aus Messing und Glas, drehbar um ihre Mitte. Der Sand läuft nach der Uhr des Tonschnitts, `menge()` in `szene-trotzdem.py` rechnet, wann er leer ist |
| `kalender.py` | Abreißkalender: Blätter biegen sich, reißen und fliegen; unter dem letzten liegt die Jokerkarte verdeckt |
| `faecher.py` | Farbfächer: zwölf Farbkarten und sieben Wortkarten an einem Niet. Die Wortkarten spielen ihr Wort: „Länger“ wächst, „Kürzer“ schrumpft, „Lockig“ ringelt sich |
| `haarmaske.py` | Wo ist das Haar? Übernimmt vorhandene Masken und verfolgt es mit SAM 2.1 (klein, lokal) durch jedes weitere Bild; füllt einzelne Lücken entlang der Bewegung und verfolgt Teile, die SAM für etwas anderes hielt (`teil`, ab gesetzten Klicks, in Reel 13 die Innenseite des Toppers), und holt fliegende Strähnen zurück, die SAM verloren hat (`straehnen`). Nimmt außerdem heraus, was kein Haar ist: Lederriemen (`weg`), Lücken zwischen Strähnen (`aus`), den Tisch unter auslaufenden Spitzen (`schleier`) und alles, was `leerraum.py` als leeren Raum erkennt (`raum`). Welche Bilder, Klicks und Felder, steht in `reels/haar-film-4.txt`, die Kopfzeilen dort erklären jedes Wort. Reihenfolge: `teil`, `straehnen`, `raum` |
| `leerraum.py` | Lernt aus den Bildern, in denen das Haar gerade woanders ist, wie Tisch und Fell dahinter aussehen, und findet die Stellen, an denen die Haarmaske den Raum mitnimmt. Sonst wird die Tischkante blond. Nur für die Abschnitte eintragen, in denen der fertige Film den Fehler zeigt, und die Kanten danach in voller Größe ansehen |
| `blond.py` | Gleicht das Licht auf blondem Haar an (Film 4), nur innerhalb der Haarmaske und im hellen Saum, den das Handy darum zeichnet. Ziel ist der gemessene Ton des echten Stücks, und er geht mit dem Licht mit: dunkle Stellen bekommen weniger Farbe, helle mehr. Den blauen Streifen, den das Handy vom Haar auf die Wand schmiert, ersetzt es durch die Farbe der Wand daneben. Finger und Nägel bleiben, erkannt am Farbton (rötlich und dabei wenig gelb), weil der goldene Ansatz genauso rötlich ist wie Haut |
| `haarton.py` | Misst die Haarfarbe in der fertigen Datei gegen das echte Stück; die Maske läuft durch Schnitt und Kamerafahrt mit |
| `lesart.py` | Vergleicht Lesarten einer Stelle am Ton |
| `gemein.py`, `szene-<id>.py` | Bewegungen auf ihre Worte, Landen auf verfolgten Haarpunkten |
| `dreh.py` | Setzt alles zusammen: leere Wand erkennen, Schatten, Lupenvergrößerung, Kamerafahrt, Schrift |
| `ort.py` | Orte aller Dateien und die Bildfolge: Die Aufnahme läuft Bild für Bild durch, ohne den Zeitstempeln zu trauen (WhatsApp stempelt krumm, sonst steht alle 0,6 s ein Bild doppelt) |
| `schau.py` | Blicke während der Arbeit: volle Auflösung, Wandmaske, Raster, Wörter |
| `wege.py <id> <ding>` | Findet Sprünge in einer Bewegung, bevor lange gerechnet wird; Schnitte und alles außerhalb des Bildes zählen nicht |
| `pruefen.py` | Abnahme der fertigen Datei: Format, Lautheit, stehende Bilder, stärkste Sprünge hin und zurück, pinke Bilder, Nahtstelle der Schleife gegen die Schnitte |
| `titelbild.py` | Titelbild zum Hochladen: `python titelbild.py <film> <sekunde> <bild.jpg>`. Filmbild um 240 nach unten gerückt, oben Kopfleiste mit Logo, damit im Profilraster (mittlere 3:4) nichts abgeschnitten ist |
| `posten.py` | `python posten.py <ziel.html>`: baut aus `docs/REELS-ANDREAS-STIMME-TEXTE.md` die Handy-Seite „Andreas Reel-Plan“ (Termine, alle Texte mit Kopier-Knopf, Abhaken). Vorlage `posten.html`, Gegenstände in `wand/`. Liegt als private Seite im Claude-Konto; nach Änderungen an den Texten neu bauen und dort neu veröffentlichen |
| `wandheilen.py` | Hat ein Film eine verschmierte leere Wand, aus einem anderen Film derselben Kameraposition füllen |

**Plan eines Gegenstands** in `dinge`: `ort` ist `hinten` (an der Wand, hinter Haar und Händen) oder `vorn`, `feld` das Rechteck der Rechnung im Rohbild. `hell` gleicht ihn an ihr Zimmerlicht an, `schatten` ist die Stärke des Wurfschattens, `schattenmax` zeigt ihn erst, wenn der Gegenstand der Wand so nahe ist (für alles, was angeflogen kommt). `fein` glättet das Korn in durchscheinendem Gewebe und lässt Härchen stehen. `davor` legt den Gegenstand für wenige Bilder vor alles, wenn die Maske etwas sehr Schnelles nur halb erkennt.

**Schrift an der Wand** in `texte` mit `"ort": "wand"`: `ruhe` lässt den Wind die Buchstaben bringen und mitnehmen, `wisch` gibt sie hinter einem Gegenstand frei, der nach rechts wegzieht, `vor` hält ein Schlüsselwort vor den Dingen an der Wand, `hart` lässt sie bis zum Schnitt stehen.

**Geräusche** in `klang`: Wind, Flattern, Knistern und Aufblühen weichen bis zu 13 dB aus, sobald Andrea spricht.

**Pink heißt: Blender konnte ein Oberflächenbild nicht lesen.** So geschehen beim Maßband, als zwei Arbeiter dieselbe Datei gleichzeitig schrieben und lasen. `requisit.py` bricht jetzt ab, statt pink weiterzurechnen, und `pruefen.py` sucht im fertigen Film danach. Wer in einem Gegenstand ein Bild erzeugt: unter eigenem Namen speichern, dann mit `os.replace` tauschen.

**Grenzen.** Die leere Wand gilt nur, solange die Kamera steht. Wo Andrea im ganzen Film sitzt, ist die Wand unbekannt, dort kann nichts hinter ihr liegen. Die Spracherkennung ersetzt kein Ohr: Vor dem Posten muss ein Mensch jedes Reel einmal mit Kopfhörern hören.

## Felder in `reels/<name>.json`

| Feld | Bedeutung |
|---|---|
| `in`, `out` | Sekunden im Quellvideo |
| `kamera` | Fahrt des Schnitts: `{"z": [von, nach], "at": [x, y]}`, Zoom am Anfang und Ende und der Punkt, auf den sie zielt (Endpixel) |
| `haar` | Haarmaske: `datei`, `start`, `person` (Personenmaske daneben), `spitzen` (die oberen Spitzen der Montur samt Clips gehören zum Haarteil) |
| `arm` | Maske für eine Hand, die der Freistellung fehlt |
| `farbe` | Farbsimulation auf dem gefilmten Haar, zum Beispiel `{"keys": [[0,"original"],[15,"schwarz"]], "dauer": 9}` (Bild im Schnitt, Farbe; Dauer des Wechsels in Bildern). In keinem Reel mehr benutzt: Das umgefärbte Haar sah künstlich aus. Andere Farben zeigt Reel 3 als gezeichnete Mustersträhne (`Straehne` in `src/lib/Woerter.tsx`) |
| `ohne`, `ohne_ab`, `ohne_weich` | Vieleck, das ganz aus der Haarmaske fällt. Aus dem Bild fällt dort nur, was dem leeren Raum gleicht oder hell und farblos ist, Haut und schwarze Kleidung bleiben stehen. `ohne_ab` ist das erste Bild des Schnitts, ab dem es gilt (sonst 0): für Schnitte, in denen das Haar am Anfang noch durch das Vieleck schwingt. `ohne` darf auch wandern, als Vieleck an Schlüsselbildern wie bei `lampe`: für Wand neben einer Strähne, die im Rohfilm genauso hellgrau ist wie das Haar und deshalb in der verfolgten Maske landet. Was darin hell und farblos ist, fällt als letzter Schritt weg. `ohne_weich` ist die Weichheit des Randes in Quellpixeln (sonst 6): Mit 18 geht verwischtes Haar so allmählich in die Wand über, wie es gefilmt ist. Hat der Schnitt schon ein festes `ohne`, heißt das wandernde `wand` |
| `bleibt` | Vieleck an Schlüsselbildern, in dem das Rohbild stehen bleibt, samt der echten Wand darin. Meist zusammen mit einem wandernden `ohne`: Statt an einer geschnittenen Kante endet die Strähne so, wie sie gefilmt ist, und im Vieleck von `ohne` wird dann nichts gefärbt. Nur dort einsetzen, wo die Wand glatt ist, denn sie steht scharf neben dem unscharfen Raum. Ohne `ohne` holt es einen schmalen Streifen Ärmel zurück, den die Freistellung verliert |
| `wandton` | Feld in `bleibt`, in dem die Wand neben dem Haar ihr Rot zurückbekommt. Die Kompression des Handyfilms zieht das Grau des Haars in die Wand, und als farbloses Stück neben dem unscharfen Raum sieht sie aus wie ein grauer Lappen am Haar. Die siebte Zahl ist der fehlende a\*-Wert (sonst 4), gemessen gegen dieselbe Wandstelle in Bildern, in denen sie frei ist. Haar und dunkler Stoff bleiben unberührt |
| `zwickel` | Felder mit beigen Zimmerresten in der Armbeuge. Genau vier Zahlen, sie gelten den ganzen Schnitt |
| `durchblick` | Feld, in dem man zwischen Haarteil und Unterarm auf das Wandbild sieht: Gelb bis Braun fällt weg, auch unter der Haarmaske |
| `hell`, `weg` | Helles oder alles im Feld entfernen. Bei `hell` ist die siebte Zahl die Helligkeit, ab der etwas als Wand gilt (sonst 66). Unter der Haarmaske bleibt alles stehen |
| `stoff`, `fest` | Ärmel schließen, Feld immer deckend. Bei `stoff` ist die siebte Zahl die Breite der Risse, die geschlossen werden (sonst 9 Pixel) |
| `schutz` | Feld, in dem keine Regel etwas wegnimmt, was die rohe Freistellung zum Motiv zählt. Für schmale Lücken zwischen Arm und Körper: Dort bleibt das Originalbild stehen, statt von Bild zu Bild zwischen Original und unscharfem Raum zu wechseln |
| `roh` | Feld, in dem die rohe Freistellung allein gilt, in beide Richtungen. Für Lücken, die sie sauber trennt und die nur durch die Regeln flackern |
| `zimmer` | Feld, in dem `zimmer` großzügiger Raum aus der Haarmaske nimmt (Fell und Wand direkt neben dem Haar). Eine siebte Zahl ist die Grenze, bis zu der das Gebiet wächst: größer nimmt mehr Wand, kleiner schont graue Strähnen (sonst 12). `false` schaltet die Regel für den Schnitt aus: nötig, wo verwischte Haarspitzen vor dem Fell stehen und nichts zu retten ist |
| `zimmer_aus` | Liste einzelner Bilder des Schnitts, in denen `zimmer` nicht gilt. Für Bilder, in denen die Maske das Fell oder die Wand als Ganzes schluckt und die Regel nur Beulen herausbeißt: Dort steht die Grenze von Hand als wanderndes `ohne` |
| `hand` | Feld, in dem eine verwischte Hand ergänzt wird, die der rohen Freistellung fehlt (nur hautfarbene Bildpunkte, die nicht der leere Raum sind) |
| `haut` | Feld, in dem eine Hand oder ein Arm in der Haarmaske oder direkt daneben liegt. Dort wächst die Haarmaske nicht |
| `montur` | Feld, in dem die Regel für blasse Haut nicht gilt: heller Rand der Montur, Clip-Ecken und Haar im Lampenlicht sehen ihr sonst zu ähnlich |
| `verlauf` | Feld, in dem Haar vor einer gleich grauen Wand endet. Die Haarfarbe läuft dort weich aus, statt mit einer Kante zu enden, kleine graue Inseln werden Haar. Was Haar ist, sagt hier allein die Haarmaske (plus 10 Pixel nach unten): An der Farbe entlang wüchse das Haar in Klötzchen in die Wand. Das Feld muss die Wand ganz fassen, auch den Streifen an der Schürze. Die siebte Zahl ist die Breite des Auslaufs (sonst 24 Pixel) |
| `haarteil` | Feld, in dem der verfolgten Haarmaske ein Stück des Haarteils fehlt (Montur und Clips zwischen den Fingern, Haar zwischen zwei Fingern, lose Strähnen vor dem Ärmel). Dort zählt zum Haar, was wie rohes Haar aussieht: farblos bis bläulich und heller als schwarzer Stoff. Eine siebte Zahl ist die Farbgrenze (sonst 4; 7, wo die Montur rosa Licht abbekommt), `true` an achter Stelle lässt auch Fliederfarbenes zu. Ringe, Schnallen und das Logo sind auch farblos, die Felder sparen sie aus |
| `straehne` | Dasselbe wie `haarteil`, aber als Vieleck: `[von, bis, Farbgrenze, [x, y], [x, y], ...]`. Für eine Strähne, die die Hand schräg aus dem Haarteil zieht. Ein Rechteck träfe dort immer auch Finger, Schürzenleder oder Metall |
| `auslauf` | Feld, in dem Haar auch dann weich ausläuft, wenn der Bildfluss dort kein Tempo findet (siehe „Verwischtes Haar“ oben). Die siebte Zahl ist die Breite des Auslaufs in Quellpixeln. Breite 0 schaltet das Auslaufen dort ab, nötig für eine schnelle, verwischte Hand unter der Haarmaske. Eine negative Breite (−1) lässt nur den Umriss auslaufen: Haar im Schatten vor gleich heller Wand sähe sonst durchsichtig aus wie Glas. War der leere Raum hinter dem Haar nie zu sehen, lässt er sich nicht herausrechnen, dann läuft nur der Umriss aus |
| `faser` | Haarspitzen vor einer Wandlücke laufen Strähne für Strähne aus, statt rund ausgestanzt zu enden (`zwickel.faser`). Die Deckung wird entlang der Haarrichtung gemittelt, die im Rohbild gemessen ist, und folgt dessen heller und dunkler Zeichnung. Die siebte Zahl ist die Weichheit längs der Strähnen in Quellpixeln (20 bis 26), eine achte die Weichheit quer dazu (sonst 3, bei stark verwischtem Haar 5 bis 9). Gemittelt wird zwischen Haar und Wand, schwarzer Stoff und kräftige Hautfarbe behalten ihre Kante. Blasse Haut im Fensterlicht ist dagegen so hell und grau wie die Wand: Soll eine Hand im Feld scharf bleiben, nimmt eine neunte Zahl `1` sie aus. Wirkt auch in ruhigen Bildern, deshalb mit `von` und `bis` auf den Schwung begrenzen |
| `clips` | Wo die Clips sind, als wandernde Kreise: `[[Halbmesser, [Bild, x, y], [Bild, x, y], ...], ...]`. Darin behält Metall seinen Ton: Auf dem Atelierfoto ist es auch im Licht gelb, helles Haar wird dort aschig. Welche Bildpunkte im Kreis Metall sind, entscheidet die Farbe im Rohbild |
| `lampe` | Haar im Licht der Deckenlampe. Es ist im Rohfilm so gelb wie Tür und Wand, der Weißabgleich ließ es deshalb aus und die Enden blieben cremeweiß. Das Feld ist ein Vieleck an Schlüsselbildern, `[[Bild, [x, y], ...], ...]`, alle mit gleich vielen Ecken. Dazwischen wandert es gleichmäßig mit, davor und danach gilt es nicht. Darin wird der Lampenstich örtlich gemessen und zu 80 Prozent entfernt. Haut und Nägel bleiben außen vor. Hilft auch bei einer einzelnen Strähne neben dem Lederriemen, auf die dessen Rot abfärbt. Soll es zwischen zwei Stellen nichts tun, bekommt es dort ein Schlüsselbild mit einem Vieleck unterhalb des Bildes (y ab 1060) |
| `fehlt` | Haar, das die verfolgte Haarmaske verloren hat, zum Beispiel dünne, grau durchscheinende Spitzen vor grauer Wand. Vieleck an Schlüsselbildern wie bei `lampe`, es kommt zur Haarmaske dazu. Gilt nach `ohne` und `zimmer`: Was von Hand eingetragen ist, nimmt keine Regel wieder heraus |
| `kontur` | Von Hand gezogene Kante, Vieleck an Schlüsselbildern wie bei `fehlt`: Was darin liegt, fällt ganz weg, auch unter der Haarmaske. Für Stellen, an denen Haar und Hintergrund dieselbe Farbe haben und jede Regel rät (Reel 2: das Blatt im Wandbild hinter der Haarkuppe). Mit `fehlt` auf der anderen Seite steht die Kante fest |
| `haerchen` | Schmales Vieleck um ein einzelnes Haar von Andrea, das die Regel für feine Haare sonst ein paar Bilder lang verliert. Gerechnet wird wie überall: nur so viel Haar, wie vor der Wand zu messen ist |
| `tiefe` | Belichtung des Haarteils in diesem Schnitt (0 = wie gefilmt, sonst zwischen .3 und .72). Das Handy belichtet auf die dunkle Kleidung, das helle Haarteil steht je Szene verschieden stark überbelichtet im Bild. Der Wert ist so gewählt, dass es in allen Szenen ähnlich hell wirkt und nah am Atelierfoto auf der Schlusskarte liegt. Wandert das Haar in der Szene durch verschiedenes Licht, steht statt der Zahl eine Liste `[[Bild, Wert], ...]`, dazwischen gleitet der Wert. Sonst springt die Helligkeit am Schnitt, obwohl sie im Rohvideo gleich bleibt (Reel 3, `farben`: rund elf Stufen L\* statt einer) |
| `weiss` | Weißabgleich dieser Szene, `[a*, b*]`: um wie viel das rohe Haar hier röter und gelber ist als `ROH`. Fensterlicht und Lampe mischen sich auf dem Haar je Szene anders, und das Handy stellt seinen Weißabgleich nach (dieselbe Wandstelle liegt im Rohvideo zwischen a* 6 und 10). Dasselbe Stück kippt dadurch zwischen rötlich und oliv. Fast überall ein fester Wert je Schnitt, nichts pumpt. Gleitet `tiefe`, kann `weiss` mitgleiten: `[[Bild, a*, b*], ...]`. `farbprobe.py` misst nach und schlägt den Wert vor (letzte Spalte) |
| `stumm` | `true` lässt die Stimme in diesem Schnitt weg |

Felder stehen in Quellpixeln (576 × 1024) als `[x0, y0, x1, y1, von, bis, wert]`. `von` und `bis` zählen Bilder innerhalb der Szene. Ohne sie gilt das Feld den ganzen Schnitt.

Für das ganze Reel, neben `cuts`:

| Feld | Bedeutung |
|---|---|
| `musik` | `datei` aus dem Klangordner, `ab` (Startsekunde), `db` (Lautstärke), `duck` (wie weit sie unter der Stimme zurückgeht), `mitte` (wie weit sie unter der Stimme im Sprachbereich von 250 bis 5000 Hz zusätzlich ausweicht, sonst −14 dB), `sofort` (ohne Einblenden) |
| `ton_mitte` | dasselbe für die Geräusche (sonst −5 dB) |
| `ton` | Liste der Geräusche: `s` (Datei), `db` und der Zeitpunkt als `wort` (mit `nr`, wenn es mehrmals fällt), `cut`, `ende` (Bilder nach dem letzten Schnitt) oder `f` (Bildnummer), dazu `plus` in Bildern |
| `stimme_db` | Lautstärke der Stimme (sonst 6,5) |
| `betont` | Einzelne Wörter lauter oder leiser: `[{"von": Wort, "bis": Wort, "db": 4}]`, mit `nr`, wenn das Wort mehrmals fällt. Der Pegel läuft über eine Zehntelsekunde hin und zurück |
| `abspann` | Länge der Schlusskarte in Bildern |
| `nachlauf` | So viele Bilder läuft der letzte Schnitt unter der Blende weiter |

## Regeln, die nicht verhandelbar sind

- Das Haar im Bild ist das Haar aus dem Video. Hochgerechnet wird nur mit einem Netz, das auf Treue trainiert ist und zusammenträgt, was in den Nachbarbildern wirklich steht. Kein generatives Modell, keine erfundenen Strähnen, kein nachgezeichnetes Gesicht.
- Die Haarfarbe ist ein Weißabgleich auf die gemessene Farbe des Stücks plus eine Belichtungskorrektur, beides nur im Haarteil. Dazu folgt der Ton der Helligkeit wie am echten Stück: dunkle Strähnen warm braun, helle fast aschig (`natur._straehnen`, Stärke `TON`). Eine andere Haarfarbe bekommt das gefilmte Haar nie. Andreas Haut wird nicht gezielt aufgehellt: Über das ganze Bild läuft nur eine leichte Kontrastkurve (`natur.abgleich`), die mittlere Helligkeit der Haut bleibt gleich (L* 53,3 vorher, 52,9 nachher), sie wird nur etwas satter und kontrastreicher. Kühler wird dabei nur, was hell und zugleich gelblich ist: Lampenlicht auf der Wand. Helle Haut, Nägel, Zähne und weißes Fell sind ausgenommen, sonst werden Handflächen fliederfarben.
- Farbe wird nur an Bildern gemessen, die `tools/bildlesen.py` gelesen hat, auch Standbilder und Cover kommen von dort. `cv2.VideoCapture` und `ffmpeg` ohne `accurate_rnd+full_chroma_int` runden jedes Bild rund eine von 255 Stufen zu dunkel (Haar: L* 0,5 zu tief, a* 0,3 zu hoch). `build.py`, `hochrechnen.py` und die Werkzeuge für Masken lesen noch auf dem schnellen Weg. Beim Haar gleicht die Eichung das aus, Haut und Raum sind dadurch rund eine halbe Stufe L* dunkler als gefilmt, das sieht man nicht. Beim nächsten Video zuerst dort umstellen, dann eichen. Nie zwischen Eichen und Bauen wechseln. Beim Schreiben gilt dasselbe: Ohne die beiden Schalter kommt jedes Bild mit etwas weniger Rot und mehr Gelb in die Datei (Haar: a* 0,8 zu tief, b* 0,6 zu hoch). `stimme/dreh.py` schreibt seit dem 2. Januar 2027 genau. Die Reels 1 bis 9 aus Andreas Stimme sind noch auf dem alten Weg geschrieben; der Unterschied (ΔE rund 1) ist nebeneinander kaum zu sehen und verschwindet beim nächsten Neubau. Kommt die Originaldatei als HDR-Aufnahme vom Handy, zuerst nach BT.709 umrechnen (Befehl oben unter „Befehle“): `bildlesen.py` bricht sonst mit einem Hinweis ab, die Bauwerkzeuge merken es nicht.
- Andere Haarfarben werden gezeichnet (Mustersträhne), nie auf das gefilmte Haar gelegt. Ein echtes Foto im Film ist als Foto beschriftet. Nur das Produktfoto auf der Schlusskarte braucht keinen Hinweis, dort ist es als Foto erkennbar.
- Die Reels heißen nirgends „unbearbeitet". Sie zeigen Person und Stück, wie sie sind, und das genügt.
- Preis, Verfügbarkeit und „Einzelstück" vor jedem Export im Live-Shop prüfen.
- Bilder und Videos von Personen verlassen diesen Rechner nicht. Die Netzgewichte kommen einmal aus dem Netz, gerechnet wird hier.
