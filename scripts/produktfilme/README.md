# Produktfilme aus dem Atelier

Alle Filme der Produktseiten in einer gemeinsamen Fassung „königliches Atelier“, geschnitten mit Remotion 4.0.542.
Nicht Teil des Shop-Builds, eigene Abhängigkeiten (`npm install` in diesem Ordner).

| Film | Produkt | Quelle (Rohvideos) | Szenen |
| --- | --- | --- | --- |
| `422-film-v2.mp4` | V-Toupet 46 cm | WA0047 + WA0048 (27.11.2026) | 7: Fall des Haars → Basis mit Clips → Clip → Aufsetzen → Clip schließen → Scheitel → fertiger Look |
| `426-film-v2.mp4` | Tressenband lockig 45 cm | WA0046 (27.11.2026) | 3: Locken in Bewegung → dünnes Band → Gesamtansicht |
| `429-film-v2.mp4` | Clip-in 27 cm wellig | WA0196 (29.11.2026) | 4 |
| `430-film-v2.mp4` | Clip-in 29 cm leicht gewellt | WA0205 (29.11.2026) | 3 |
| `431-film-v2.mp4` | Clip-in 55 cm kupferbraun lockig | WA0210 (29.11.2026) | 3 |
| `432-film-v2.mp4` | Invisible Tape 44 cm | WA0227 (29.11.2026) | 5 |
| `433-film-v2.mp4` | Butterfly Weft 55 cm | WA0042 (27.11.) + WA0235 (29.11.2026) | 5 |

Zeiten der Szenen: `src/films.json` (einzige Schnittliste, auch von `prepare.py` gelesen). Alle Filme 576 × 1024, 30 fps,
ohne Ton, H.264 yuv420p (bt709), `+faststart`, je höchstens 2,5 MB; Standbild `-poster.jpg` = erstes Bild mit Material.
Neue Fassung ⇒ neuer Dateiname (`-v2`, `-v3` …), sonst liefern Browser und Vercel die alte aus dem Zwischenspeicher.

## Gestaltung

- **Tafel wie aus dem Atelierhandbuch:** Elfenbein (`--af-bg`), feine Goldlinien (`--af-gold`): äußere Haarlinie,
  darin das Bild mit weichen Ecken (Passepartout), kleine Rauten in den Ecken, darunter ein schmales Band mit der
  römischen Kapitelziffer (I, II, III …) und einer goldenen Fortschrittslinie, die von der Ziffer nach außen wächst.
- **Auftakt und Schluss** auf derselben Elfenbein-Karte: Der Phönix (`public/assets/brand/phoenix.svg`) zeichnet sich als
  feine Goldlinie und füllt sich, darunter „Andréia's Fashion Hair“ und „HaarManufaktur“ mit Haarlinie. Am Schluss blendet
  das Material auf die Karte zurück, die Marke verblasst; erstes und letztes Bild sind gleich → Endlosschleife ohne Sprung.
- **Material:** je Szene stabilisiert, weiche Überblendungen (14 Bilder), sehr langsame Kamerafahrt (±3 %, abwechselnd
  hinein/heraus). **Kein Farbfilter, keine Vignette, nichts über dem Bild** – die Haarfarbe bleibt 1:1.
- **Einmaliger Lichtschimmer** gleitet kurz nach Beginn über die äußere Goldlinie (nicht über das Bild).
- **Kein Text im Bild** außer der Marke und römischen Ziffern (die Seite ist viersprachig).
- **Ausschnitt:** Die Seiten zeigen den Film beschnitten (Produktgalerie 3:4, Technik-Tafeln der Extensions-Seite 4:5,
  jeweils `object-fit: cover`). Die ganze Tafel liegt deshalb im 4:5-Fenster der Bildmitte (y 152–872); darüber und
  darunter nur Elfenbein. Bildausschnitt je Szene senkrecht verschiebbar (4. Wert in `films.json`, 0–1).
- Schriften lokal: Cormorant Garamond und Pinyon Script aus dem Next-Build (`next/font`, SIL OFL), keine CDN-Schrift.

## Ablauf

```bash
cd scripts/produktfilme
npm install                                  # einmalig; Chromium-Pfad in remotion.config.ts
python3 -I prepare.py <ordner-mit-rohvideos>  # Szenen stabilisieren → public/clips/, Schriften + Phönix → public/ (nicht eingecheckt)
python3 -I finish.py                         # alle Filme rendern; oder: python3 -I finish.py 431 433
npm run studio                               # Vorschau im Browser
```

1. `prepare.py` schneidet jede Szene, stabilisiert sie einzeln (ffmpeg vidstab, `smoothing=18:optzoom=1`), schärft leicht
   (`unsharp 0.45`) und legt sie mit crf 11 ab. Die Schriften sucht es im CSS von `.next/` (vorher `npm run build` im Shop).
2. `finish.py` rendert je Film `film-<id>` mit Remotion (crf 12, bt709), kodiert die Web-Fassung (x264 veryslow, crf ab 21
   aufwärts, bis die Datei höchstens 2,5 MB groß ist) und zieht das Standbild aus Bild 72 (Ende der Überblendung).

## Prüfung (Fassung v2, 29.11.2026)

| Film | Länge | Größe | crf | Schleife letztes→erstes (mittl. Abweichung) |
| --- | --- | --- | --- | --- |
| 422 | 28,1 s | 2,30 MB | 25 | 0,32 (normaler Bildwechsel: 3,05) |
| 426 | 15,5 s | 2,42 MB | 23 | 0,25 (4,94) |
| 429 | 10,2 s | 1,66 MB | 21 | 0,22 (3,42) |
| 430 | 10,2 s | 1,94 MB | 21 | 0,23 (5,90) |
| 431 | 8,1 s | 1,10 MB | 21 | 0,21 (3,16) |
| 432 | 10,7 s | 1,94 MB | 21 | 0,22 (4,65) |
| 433 | 12,2 s | 1,63 MB | 21 | 0,21 (2,84) |

Farbtreue (Mittelwert 400 × 400 px Haar, Film gegen stabilisierten Clip an derselben Stelle): je Kanal −0,6 bis −1,9 von
255, gleichmäßig über alle Filme (Rundung RGB→YUV beim Kodieren), kein Farbstich, mit bloßem Auge nicht sichtbar.
