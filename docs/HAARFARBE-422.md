# Haarfarbe V-Topper, Artikel 422

Stand: 25. Dezember 2026. Messung aus Kamerabildern, keine Messung mit einem Spektralfotometer.

**Ergebnis:** Das echte Stück ist ein warmes Dunkelblond, L* 49, a* 4,2, b* 21 (± 3 beim Gelbanteil), CIELAB unter D65. Das Handy hat es silbergrau gefilmt. In den vier Reels sitzt der Farbton wieder beim echten Stück: 30 Szenen nachgemessen, Farbabstand im Median 0,5, größter Wert 1,6. Im Rohvideo waren es 13,8 bis 23,5. Verglichen wird der Farbton, die Helligkeit haben wir entschieden (siehe Grenzen).

## Was schiefging

Zwei Lichter haben sich gemischt: kühles Fensterlicht von vorn und eine warme Lampe im Zimmer. Der automatische Weißabgleich des Handys hat sich vermutlich nach dem Zimmer gerichtet, das Haar bekam das Fensterlicht ab. Im Rohvideo liegt das Haar im Median bei b* −1,1 (Spanne −4,5 bis 2,8), also neutral bis bläulich. Blondes Haar ist nie bläulich. Der Silberton ist Licht und keine Farbe.

Dazu kommt die Belichtung: Das Handy hat das Haar im Fensterlicht rund 0,7 bis 1 Blende heller gefilmt, als die Messwege das Stück sehen (Rohvideo je Szene L* 59 bis 79, Messwege L* 48 bis 55).

## Vier Messwege zum echten Farbton

| Weg | Bezug | L* | a* | b* |
|---|---|---|---|---|
| Atelierfotos | zwei Fotos, auf neutrales Weiß gerechnet | 48,8 | 3,6 | 25,9 ± 4 |
| Nahfilm ohne Fensterglanz | kühler Lichtreflex herausgerechnet | 49 | 4,5 | 15,0 ± 3 |
| Nahfilm, Montur als Bezug | dieselbe Tüllbasis in beiden Bildern | 48 | 4,4 | 20,9 ± 3,7 |
| Handyvideo, Clips als Bezug | Clips und Basis als Weiß- und Tonwert | 54,5 | 4,0 | 22,2 ± 3,2 |
| **Zielwert** | b* zwischen gewichtetem Mittel (20,3) und Median (21,5); a* gewichtet und im Median 4,2 | **49** | **4,2** | **21 ± 3** |

**Korrektur vom 25. Dezember 2026:** Beim Rotanteil a* stand hier bisher 4,8. Diesen Wert deckt kein Messweg, sie liegen zwischen 3,6 und 4,5. Jetzt steht dort 4,2. Am Bild hat das nichts geändert, nur am Maßstab: Die Farbabstände unten sind deshalb kleiner als in der ersten Fassung (dort Median 1,1, größter Wert 2,15).

Zur Einordnung, gemessen mit Messgerät an Haarsträhnen (Journal of the Society of Cosmetic Chemists, Band 46, Heft 4): schwarzes Haar L* 17,3, a* 1,8, b* 1,6; hellbraunes Haar L* 32,6, a* 6,9, b* 14,4. Unser Zielwert liegt heller und gelber als Hellbraun. Das passt zu Dunkelblond mit hellen Reflexen. Quellen: https://library.scconline.org/v046n04/3 und https://library.scconline.org/v046n04/4

## So arbeitet die Korrektur

Die erste Fassung hat jedes Haarpixel auf eine Zielkurve gesetzt. Das traf den Messwert, sah aber gefärbt aus. Jetzt sind es ein Weißabgleich und eine Belichtungskorrektur, beide nur im Haarteil.

1. **Weißabgleich mit drei festen Faktoren, in linearem Licht:** Rot × 1,39, Grün × 0,94, Blau × 0,446. Sie führen einen festen Bezugswert für das gefilmte Haar (L* 67,3, a* 0,6, b* −0,5) auf den Farbton des echten Stücks bei dieser Helligkeit. Der Median aller Szenen liegt mit 67,3 / −0,6 / −1,1 dicht daneben, die Abweichung ist kleiner als die Unsicherheit der Messwege. Eingetragen in `studio/shortform/tools/natur.py` als `ROH` und `ZIEL`.
2. **Belichtung im Haarteil:** Die mittleren Töne gehen um bis zu eine Blende zurück, Glanzlichter und Schatten bleiben. Im Median liegt das Haar danach bei L* 52,6 statt 67,3. Das ist eine Entscheidung und keine Messung (siehe Grenzen).
3. **Warum `ZIEL` bei b* 28 steht und nicht bei 25:** Glanzlichter bekommen bewusst weniger Farbe, die Belichtungskorrektur nimmt weitere Sättigung. Mit b* 25 lag die Sättigung im fertigen Film rund ein Neuntel unter dem Mittel der Messwege. Mit b* 28 trifft sie es (0,32, echtes Stück 0,32).
4. **Nur auf dem Haarteil**, mit weicher Maske. Die Clips gehören dazu und laufen durch denselben Weißabgleich. Haut, Fingernägel, Andreas eigenes Haar, Kleidung und Raum bekommen davon nichts ab. Am äußersten Rand, wo Haar vor Gesicht oder Hand liegt, vermischt das Handyvideo die Farben beider. Dort übernimmt das Haar die Farbe von innen und geht in keine Messung ein (vorher stand dort ein heller Strich). Über das ganze Bild läuft nur eine leichte Kontrastkurve. Kühler wird dabei nur, was hell und zugleich gelblich ist, also Lampenlicht auf der Wand. Auf der Haut heißt das: Im Mittel bleibt sie gleich hell (L* 52,9 im Rohvideo, 53,0 fertig, gemessen an 2,9 Millionen Bildpunkten aus allen 30 Szenen). Dunkle Stellen werden bis zu 2,5 Stufen dunkler, helle bis zu 2,7 Stufen heller, und die Haut wirkt etwas satter (Buntheit 17,7 vorher, 20,0 nachher).
5. **Strähnen bleiben Strähnen.** Der Unterschied zwischen hellen und dunklen Strähnen ist in 26 von 30 Szenen mindestens so groß wie im Rohvideo, in vier etwas kleiner (höchstens 19 %). Gemessen als Streuung der Helligkeit im Haar: vorher 6,2 bis 12,7, nachher 6,3 bis 13,8.
6. **Glanz bleibt Glanz.** Glanzlichter bleiben hell. Großflächige Stiche durch das Mischlicht werden zu 80 % ausgeglichen. Farbrauschen wird über wenige Pixel gemittelt.
7. **Nichts wird gemalt.** Keine erfundenen Strähnen, kein Verlauf, keine Zielkurve.

## Ergebnis in den Reels

| | L* | a* | b* |
|---|---|---|---|
| Handyvideo, unbearbeitet (Median aus 30 Szenen) | 67,3 | −0,6 | −1,1 |
| Fertige Reels (Median aus 30 Szenen) | 52,6 | 4,1 | 21,9 |
| Echtes Stück (Zielwert) | 49 | 4,2 | 21 ± 3 |

Verglichen wird mit dem echten Stück bei der Belichtung des jeweiligen Bildes (ΔE 2000): Dieselbe Farbe, heller oder dunkler belichtet, behält ihr Verhältnis von a* und b* zu L* + 16. Werte unter 1 sieht das Auge kaum, Werte zwischen 1 und 2 nur im direkten Vergleich nebeneinander.

| Reel | Szenen | Median | größter Wert | Rohvideo |
|---|---|---|---|---|
| 1 „Ihr Joker“ | 11 | 0,41 | 1,18 | 14,6 bis 23,1 |
| 2 „Fünf Klicks“ | 8 | 0,49 | 1,06 | 13,8 bis 22,0 |
| 3 „Nicht deine Farbe?“ | 8 | 0,76 | 1,56 | 18,9 bis 23,5 |
| 4 „Ist das echt?“ | 3 | 0,68 | 0,75 | 18,9 bis 20,0 |
| **alle** | **30** | **0,54** | **1,56** | **13,8 bis 23,5** |

- Buntton 77,4 bis 81,1 Grad, das echte Stück liegt bei 78,7 Grad.
- Sättigung (b* geteilt durch L* + 16) 0,29 bis 0,34, Median 0,32. Das echte Stück liegt bei 0,32.
- Gelbanteil b* 20,0 bis 25,0, Rotanteil a* 3,7 bis 4,9, Helligkeit L* 44,7 bis 66,3 je nach Szene.
- Grau gebliebene Haarfläche: höchstens 0,26 % je Szene.

Gemessen wird je Szene an fünf Bildern, nur in den Längen des Haars, ohne Ansatz, Montur und Clips.

Reel 3 färbt das Haar nicht mehr um. Die Wunschfarben stehen dort als gezeichnete Mustersträhne in der Schrift, das gefilmte Haar bleibt in jeder Szene das echte Stück.

## Die Fotos in den Reels

Zwei Fotos des Stücks kommen vor, und sie sind verschieden behandelt:

| Foto | Wo | Farbe | Abstand zum Zielwert (ΔE 2000) |
|---|---|---|---|
| Atelierfoto, unverändert | Lupe, Riesenlinse und Buchstaben „HAAR“ in Reel 4 | L* 50,2, a* 3,8, b* 25,9 | 2,8 |
| Atelierfoto, auf den Zielwert gerechnet | Schlusskarten aller vier Reels | L* 49,5, a* 4,6, b* 20,5 | 0,7 |

Die Lupe zeigt das Foto bewusst so, wie es aufgenommen wurde: Es ist dort der Beweis. Auf der Schlusskarte steht dasselbe Stück direkt nach dem Film, dort soll die Farbe nicht springen. Untereinander liegen die beiden 3,1 auseinander. In Reel 4 kommen beide vor, dazwischen liegt eine Blende.

## Gegenprobe: die Clips

Die fünf Clips liegen im selben Licht wie das Haar, und ihre echte Farbe steht auf dem Atelierfoto: champagnerfarbenes Metall, kein Weiß. Trifft der Weißabgleich das Haar, muss er auch die Clips treffen.

| | L* | a* | b* |
|---|---|---|---|
| Echte Clips (Atelierfoto, Mittel aus fünf) | 79,9 | −3,2 | 19,1 (14,0 bis 24,9) |
| Clips im Rohvideo (fünf Bilder aus Reel 1 und 2) | 88,4 bis 90,2 | −5,3 bis −1,9 | −8,7 bis −5,6 |
| Clips nach dem Weißabgleich | 85,4 bis 89,0 | 0,2 bis 1,7 | 19,8 bis 21,0 |

Der Gelbanteil landet beim echten Wert. Die Clips bleiben 6 bis 9 Stufen heller als auf dem Foto (Belichtung des Handys) und 3 bis 5 Stufen weniger grün.

Ganz unabhängig ist die Probe nicht: Messweg 4 benutzt Clips und Montur als Bezug und geht mit 28 % in den Zielwert ein. Ohne diesen Weg läge das gewichtete Mittel bei b* 19,5 statt 20,3, der Unterschied ist also klein.

Bis zum 25. Dezember ließ die Korrektur die Clips aus. Sie standen dadurch weiß im Bild, und dieselbe Ausnahme traf helle Haarkanten. Beides ist behoben.

## Grenzen

- **Die Helligkeit ist eine Entscheidung.** Der Farbton ist gemessen, die Helligkeit nicht: Wie hell das Stück wirkt, hängt vom Licht ab. Die Reels zeigen es nahe am gemessenen Ton (L* 53 im Median, Messwege 48 bis 55) und damit dunkler als das Rohvideo. Ob das dem Stück bei Tageslicht in der Hand entspricht, entscheidet Andrea am echten Stück. Darum weisen die Instagram-Texte zu Reel 1, 2 und 4 auf das kostenlose Tageslichtvideo vor dem Versand hin, Reel 3 führt zur Farbberatung per WhatsApp.
- **Haar im Schatten wirkt leicht oliv.** Dunkles Gelb sieht für das Auge schnell grünlich aus. Der Buntton bleibt dabei gleich (77 bis 81 Grad), es ist kein Farbstich.
- Eine Kamera liefert drei Farbwerte und kein Spektrum. Die Reflexionskurven im Bericht sind rekonstruiert (Verfahren von Jakob und Hanika, 2019). Anteile einzelner Pigmente lassen sich daraus nicht zuverlässig bestimmen, deshalb nennen wir keine.
- Shopfoto und Shopfilm unterscheiden sich selbst um rund 7,5 ΔE. Auf der Produktseite sieht dasselbe Stück also in zwei Bildern verschieden aus.
- Handy-Bildschirme zeigen Farben unterschiedlich warm.
- Das letzte Wort hat das echte Stück: Andrea hält es bei Tageslicht neben das fertige Reel.

## Beim nächsten Dreh

1. Graukarte drei Sekunden neben das Haar halten. Damit entfällt der größte Teil der Unsicherheit.
2. Lampe aus, nur Tageslicht.
3. Fokus und Belichtung auf dem Haar festhalten (lange auf das Haar tippen).
4. Die Originaldatei schicken, nicht die WhatsApp-Fassung.

## Nachmessen

```bash
cd studio/shortform
python tools/farbprobe.py $Q public ergebnis.json reels/joker.json reels/klicks.json reels/farbe.json reels/haar.json
python tools/farbbericht.py $Q public ergebnis.json atelierfoto.jpg bericht.html
```

`$Q` ist der Ordner mit dem Quellmaterial (siehe `studio/shortform/README.md`). Der Bericht zeigt das echte Stück, das Rohvideo und das Reel nebeneinander, den Gelbanteil je Messweg und die rekonstruierten Reflexionskurven.
