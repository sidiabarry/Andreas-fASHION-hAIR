# Reels 1 bis 4: Abnahmeprotokoll

Stand: 25. Dezember 2026. Was geprüft wurde, was sich geändert hat, was noch offen ist.

**Kurz:** Die vier Dateien in `studio/shortform/out/fertig/` sind die gültige Fassung. Alles, was vorher verschickt wurde, bitte löschen und nicht posten, auch die vier Vorschauen vom Nachmittag des 25. Dezember (Gründe unten). Vor dem ersten Posten fehlen drei Dinge, die nur Menschen können: Andrea vergleicht die Farbe mit dem Stück in der Hand, Andrea gibt die ergänzten Sätze frei, und jemand sieht alle vier Reels einmal mit Ton auf dem Handy an.

## Die Dateien

| Reel | Datei | Länge | Cover |
|---|---|---|---|
| 1 „Ihr Joker“ | `reel-1-ihr-joker.mp4` | 23,6 s | `cover-reel-1-ihr-joker.jpg` |
| 2 „Fünf Klicks“ | `reel-2-fuenf-klicks.mp4` | 18,2 s | `cover-reel-2-fuenf-klicks.jpg` |
| 3 „Nicht deine Farbe?“ | `reel-3-nicht-deine-farbe.mp4` | 17,1 s | `cover-reel-3-nicht-deine-farbe.jpg` |
| 4 „Ist das echt?“ | `reel-4-ist-das-echt.mp4` | 15,2 s | `cover-reel-4-ist-das-echt.jpg` |

Alle vier: 1080 × 1920 Pixel, 30 Bilder je Sekunde, H.264, 18,1 bis 20,1 Mbit/s, Ton −14 LUFS mit höchstens −1,5 dBTP. Dazu `farbbericht-422.png`. Die Dateien liegen nicht im Repository (zu groß), sondern nur in der Arbeitsumgebung: bitte herunterladen und sichern.

## Warum die alten Zwischenstände nicht raus dürfen

| Reel | Was dort zu sehen war |
|---|---|
| 1 | Handfläche um 1,6 bis 2,0 s, Oberteil über den Fingern um 3,5 s und ein Stück Schürze um 4,2 bis 5,4 s fehlten. Weiße Flecken unter dem Arm um 5,3 bis 6,7 s. Hand halb durchsichtig um 10,6 bis 11,4 s. Fell kurz golden um 16 s, Daumenspitze fehlte um 15,8 bis 17,7 s. |
| 2 | Linke Hand und Unterarm fehlten von 8 bis 11 s zum größten Teil. Wand zwischen Arm und Haar braun eingefärbt um 3,3 bis 5,4 s und 11,5 bis 11,8 s. |
| 3 | Löcher im kleinen Finger um 9,2 bis 9,4 s. Die gezogene Strähne blieb um 10,7 bis 11,2 s blaugrau. Stücke von Ärmel und Hand fehlten um 3,6 bis 3,9 s und 5,3 bis 5,7 s. |
| 4 | Daumenspitze halb abgeschnitten um 4,3 bis 6,9 s. Der Lupengriff lief quer über Andreas Gesicht. Im Ton fehlten einmal 67 Millisekunden. |
| alle | Heller Strich an Haarkanten, Ohrringe halb abgeschnitten, Clips weiß statt champagnerfarben, Glanz goldener als der Rest des Haars. |

Die vier Dateien mit „VORSCHAU“ im Namen sind besser, aber nicht fertig: In Reel 1 fehlt eine Fingerkuppe um 17,7 bis 19,2 s, in Reel 2 ein Keil am Unterarm um 8,3 s, in Reel 3 eine Fingerkuppe um 4,2 bis 5,8 s. Der Haaransatz ist dort noch zu rot.

## Was sich geändert hat

- **Schärfe:** Jedes Bild wird aus bis zu 13 Nachbarbildern derselben Aufnahme gerechnet, die Kompressionsklötzchen sind geglättet, geschärft wird nur, wo echte Kanten liegen. Es wird kein Detail erfunden. Mehr als im Rohvideo steckt (576 × 1024 Pixel, 0,8 Mbit/s), kann kein Verfahren zurückholen. Der größte Sprung kommt mit der Originaldatei vom Handy.
- **Haarfarbe:** je Szene auf den gemessenen Ton geeicht. Farbabstand im Median 0,32, höchstens 0,85, im Rohvideo 13,8 bis 23,5. Nach dem Komprimieren, also in den fertigen Dateien, liegt er je Reel im Median zwischen 0,54 und 0,88, höchstens bei 1,93. Einzelheiten in `HAARFARBE-422.md`.
- **Haaransatz und Clips:** Der Ansatz im Lampenlicht hat jetzt denselben Ton wie die Längen, vorher war er karamellbraun. Die Clips sind in jeder Szene champagnerfarben. In allen zwölf Messbildern liegt ihr Gelbton im Bereich des Atelierfotos.
- **Haarspitzen und feine Haare:** Im Schwung laufen die Spitzen Strähne für Strähne aus. Andreas eigene feine Haare über dem Scheitel sind durchgehende Bögen statt loser Striche. Sie sind im leeren Raum daneben gemessen, nicht gemalt.
- **Freistellung:** Rund 222.000 Pixel von Andrea oder dem Haarteil waren anfangs fälschlich weggeschnitten (gezählt in Quellgröße über alle Reels, überall dort, wo der leere Raum im ganzen Video nie zu sehen war). In den fertigen Reels meldet dieselbe Zählung noch 3.120 Pixel, und das ist das schwarze Kabel an der Wand. Entscheidungen werden über die Nachbarbilder beruhigt.
- **Kanten:** In Reel 4 zeigten vorher 64 von 193 Bildern einen schmalen hellen Saum zwischen Haar und Haut. Dieselbe Suche findet heute an der Haut nichts mehr, nur noch neun Stellen an verwischten Haarspitzen vor der dunklen Schürze.
- **Zähne, Haut, Nägel:** Nichts aufgehellt, nichts gemalt. Dunkle Dreiecke in den Zähnen kamen aus der Kompression und werden nicht mehr nachgeschärft. Die Haut ist im Mittel so hell wie im Rohvideo (L* 52,8 vorher, 52,9 nachher) und etwas wärmer, weil der Blaustich der Aufnahme wegfällt.
- **Schrift:** Alles, was man lesen muss, endet links von x = 960, damit die Knöpfe der Apps nichts verdecken. Kurze Wörter und die Schlusskarten stehen länger.
- **Ton:** Die Musik macht im Sprachbereich Platz. Eine Spracherkennung, die Laute zählt, versteht heute 40, 39 und 55 % der Laute falsch (Reel 1, 2, 3), vorher 45, 51 und 61 %. Andreas Stimme allein liegt bei 33, 34 und 41 %: Der Rest ist die Aufnahme selbst.

## Prüfungen

| Runde | Was | Ergebnis |
|---|---|---|
| 1 | Film, unabhängig | 33 Befunde, 12 bestätigt. Einen Befund zu den Händen haben wir damals zu Unrecht verworfen, er war richtig und ist behoben. |
| Code 1 | Rechenweg der Freistellung | 7 Befunde, alle bestätigt und behoben |
| Doku | Texte gegen Code und Messwerte | 21 Befunde, alle bestätigt und behoben |
| 2 | Film, unabhängig, mit Gegenprüfung | 84 Befunde und 47 aus der Gegenprüfung, eingearbeitet |
| 3 | Film, unabhängig, mit Gegenprüfung | 37 Befunde, 34 bestätigt, dazu 34 aus der Gegenprüfung, keiner schwer. Beide Prüfer hielten alle vier Reels für postbar. Was man beim Ansehen bemerkt, ist eingearbeitet. |
| Code 2 | Neue Regeln für Haaransatz, Clips, Haarspitzen, feine Haare | 5 Befunde, 4 bestätigt und behoben, einer widerlegt. Der wichtigste: Die Regel für Haarspitzen verwischte am Anfang von Reel 3 Fingerkante und Nagel. |
| 4 | Film, unabhängig: Sind die Stellen besser, ist etwas Neues kaputt? | 19 Befunde, keiner schwer. 8 gegengeprüft: 7 bestätigt, einer widerlegt, dazu einer aus der Gegenprüfung. Beide Prüfer hielten alle vier Reels für postbar. Neun Stellen in den Reels 2, 3 und 4, die man beim zweiten Ansehen bemerken konnte, sind danach behoben (Liste unten). |
| 5 | Reels 2 bis 4: nur die neun geänderten Stellen und die dafür neu gerechneten Szenen. Reel 1 ist unverändert. | Sechs der neun Stellen behoben, drei deutlich besser. 12 Befunde, alle klein und nur im Standbild zu sehen, deshalb ohne Gegenprüfung. Alle drei Reels postbar. |

Dazu läuft jede Datei durch dieselben Messungen: Bildformat, Schlüsselbilder, Lautheit, Tonlücken, Lippenversatz, falsche Bildsprünge, Farbe des Haars im ausgelieferten File.

Geprüft haben unabhängige KI-Prüfer an Einzelbildern und Messwerten. Auf dem Handy und mit Ton hat die Endfassung noch niemand geprüft.

Nach Runde 4 behoben:

- **Reel 2:** Die Haarkuppe unter „Verdichtung“ sprang um 6,2 s von einem Bild aufs nächste und läuft jetzt glatt. Ein einzelnes feines Haar über Andreas Scheitel verschwand um 1,7 s und bleibt jetzt stehen. Ein grauer Fleck an der Steckdose um 11,8 s hat den Ton der Wand daneben.
- **Reel 3:** Am Schnitt bei 6,8 s wurde das Haar zehn Helligkeitsstufen heller, obwohl es im Rohvideo gleich hell ist. Jetzt gleiten Belichtung und Weißabgleich in dieser Szene mit dem Licht, es bleibt der kleine Schritt aus dem Rohvideo (rund eine Stufe). Die Clips wechseln nicht mehr sprunghaft den Ton. Ein zerrissener Streifen Ärmel um 11,3 s ist wieder ganz.
- **Reel 4:** Die Beschriftung der Lupe lag auf Andreas Kinn und sitzt jetzt frei. Die Szene „Schau genau hin“ beginnt deutlich näher an der Helligkeit der Szene davor, der Sprung ist mehr als halbiert. Ein brauner Krümel über dem Scheitel um 4,6 s ist bis auf einen winzigen Rest weg.

## Bekannte kleine Reste

Alles hier haben Prüfer in der Vergrößerung gefunden. Die Stellen dauern meist ein bis drei Bilder (ein Bild ist eine Dreißigstelsekunde), einige wenige bis zu einer halben Sekunde. Wir lassen sie bewusst stehen, weil eine weitere Korrektur dort mehr verändert als verbessert.

| Reel | Sekunde | Was im Standbild zu sehen ist |
|---|---|---|
| 1 | 1,3 bis 1,6 | ein Nagel zur Hälfte beige, heller Punkt am Haar |
| 1 | 3,8 | hellblauer Rand unter einem Nagel |
| 1 | 5,4 bis 6,1 | goldene Tupfen am Finger, Nägel leicht fliederfarben |
| 1 | 6,7 bis 7,7 | heller Strich im Haar, ausgefranster Saum am Haarende vor der fallenden Karte, Haarspitze am Ärmel, schmaler Streifen Ärmel fehlt |
| 1 | 8,4 | hellblauer Fleck zwischen Haar und Ärmel, zwei Bilder lang |
| 1 | 10,6 bis 10,8 | Lücke in der gezogenen Strähne mit eckigem Rand |
| 1 | 14,0 bis 14,2 | winzige weiße Punkte in den Haarbögen vor der hellen Karte |
| 1 | 16,0 bis 16,2 | ein dunkler Haarkrümel über dem Hinterkopf |
| 1 | 16,3 | eine Strähnenspitze weiß statt golden |
| 1 | 16,7 bis 16,8 | kleiner weißer Zwickel zwischen Haar und Ärmelkante |
| 1 | 18,5 | kleine Beule am Ärmel |
| 2 | 0,5 bis 1,2 | goldene Krümel am Fell |
| 2 | 1,6 bis 1,7 | das einzelne feine Haar über dem Scheitel ist drei Bilder lang blasser |
| 2 | 2,7 bis 3,3 | Zähne der Clips weißlich, Haarspitzen in weichen Zacken |
| 2 | 2,9 bis 3,1 | hellblauer Fleck zwischen Haar und Ärmel |
| 2 | 3,1 bis 3,6 | im ersten Bild nach dem Schnitt endet das Haar zu glatt, winzige rosa Krümel neben der Wange |
| 2 | 4,3 bis 4,4 und 6,8 | der schwarze Stecker an der Wand scheint durch das schwingende Haar, kurz mit hellem Rand |
| 2 | 4,8 bis 5,2 | Schürzenlogo golden, wo Haar davor hängt |
| 2 | 6,5 | die Haarkuppe springt um ein Bild |
| 2 | 8,2 und 8,9 | dunkler Bogen, rosa Lücke |
| 2 | 8,3 | weißer Keil am rechten Rand, die Ärmelecke fehlt ein Bild lang |
| 2 | 9,0 bis 9,5 | ockerfarbener Fleck am Handballen, so groß wie ein Fingernagel |
| 2 | 10,6 bis 12,4 | fliederfarbener Rand am Nagel, Krümel, ein Stück Fußleiste, heller Fleck an der Steckdose |
| 2 | 11,2 | Unterkante der schnellen Hand neben dem Ring leicht stufig |
| 2 | 11,6 | ein kleines Stück Wand im Haar zwei Bilder lang dunkler |
| 3 | 0,5 bis 0,7 | rosa Krümel im Haar |
| 3 | 1,8 und 3,5 | einzelne lose Strähne, blauer Punkt |
| 3 | 4,3 und 5,4 bis 5,7 | brauner Ansatz unter einem Nagel, Fingerkante etwas hart |
| 3 | 8,3 bis 8,7 | Kern eines Clips leicht grünlich |
| 3 | 9,3 bis 9,4 | brauner Saum am kleinen Finger |
| 3 | 10,0 bis 10,9 | heller Strich am Finger, ein Stück Schürzenleder rosa hinter dem Haar |
| 3 | ab 11,0 | grauer Dunst am unteren Rand |
| 4 | 0,1 bis 0,3 | gewölbtes Wandstück neben dem Haar |
| 4 | 1,7 bis 2,3 | dunkler Mundwinkel (steht so im Rohvideo), kleine Kerben, ein hauchdünner Schleier Strähnen fehlt für drei Bilder |
| 4 | 2,9 bis 4,2 | schmaler goldener Wandstreifen zwischen Ohr und Haar in fünf einzelnen Bildern, ein heller Fleck |
| 4 | 4,5 bis 4,7 | kleiner dunkler Rest über dem Scheitel |
| 4 | 4,7 bis 5,1 | Fingerkuppe etwas schmal, Kerben, eine Strähnenspitze weiß, Lederlasche unter dem Haar |
| 4 | 5,3 bis 5,5 | Zacken in der Haarkante am linken Bildrand |
| 4 | 5,7 bis 6,3 | helle Punkte, zwei goldene Tropfen, Wand leicht fleckig |
| 4 | 5,8 bis 6,0 | Ecke des Fotohinweises berührt den Lupengriff, wellige Haarkante an der Wange |

## Was nur Menschen entscheiden können

1. **Andrea, Farbe:** das Stück bei Tageslicht neben jedes fertige Reel halten. Stimmen Farbton und Helligkeit?
2. **Andrea, Wortlaut:** die 13 Fragen zu den ergänzten Sätzen beantworten. Die fertige WhatsApp-Nachricht steht in `REELS-1-BIS-4-TEXTE.md`.
3. **Einmal mit Ton auf dem Handy ansehen**, am besten mit einer Frau aus der Zielgruppe, die Andrea nicht kennt. Frage danach: „Was würdest du als Nächstes tun?“

## Die größte Lücke

Alle Prüfer kamen aus Sicht der Kundin zum selben Schluss: Niemand trägt das Stück, man sieht keinen Scheitel, kein Vorher und Nachher. Das kann kein Schnitt lösen. Die Drehliste dafür steht in `SHORTFORM-STRATEGIE.md`, Abschnitt 10. Priorität hoch sind Einstellung 1 bis 3.
