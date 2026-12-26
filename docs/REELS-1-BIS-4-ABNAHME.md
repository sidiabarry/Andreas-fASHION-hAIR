# Reels 1 bis 4: Abnahmeprotokoll

Stand: 25. Dezember 2026. Was geprüft wurde, was sich geändert hat, was noch offen ist.

**Kurz:** Die vier Dateien in `studio/shortform/out/fertig/` sind die gültige Fassung. Alles, was vorher verschickt wurde, bitte löschen und nicht posten, auch die vier Vorschauen vom Nachmittag des 25. Dezember (Gründe unten). Vor dem ersten Posten fehlen vier Dinge, die nur Menschen können: Andrea vergleicht die Farbe mit dem Stück in der Hand, Andrea gibt die ergänzten Sätze frei, die Links zu Shop, WhatsApp und Impressum stehen im Profil (siehe `REELS-1-BIS-4-TEXTE.md`), und jemand sieht alle vier Reels einmal mit Ton auf dem Handy an. Dazu eine Entscheidung im Shop: das echte Foto an die erste Stelle (siehe „Nebenbei gefunden“).

## Die Dateien

| Reel | Datei | Länge | Cover |
|---|---|---|---|
| 1 „Ihr Joker“ | `reel-1-ihr-joker.mp4` | 23,6 s | `cover-reel-1-ihr-joker.jpg` |
| 2 „Fünf Klicks“ | `reel-2-fuenf-klicks.mp4` | 18,2 s | `cover-reel-2-fuenf-klicks.jpg` |
| 3 „Nicht deine Farbe?“ | `reel-3-nicht-deine-farbe.mp4` | 17,1 s | `cover-reel-3-nicht-deine-farbe.jpg` |
| 4 „Ist das echt?“ | `reel-4-ist-das-echt.mp4` | 15,2 s | `cover-reel-4-ist-das-echt.jpg` |

Alle vier: 1080 × 1920 Pixel, 30 Bilder je Sekunde, H.264, 18,1 bis 20,1 Mbit/s, Ton −14 LUFS mit höchstens −1,5 dBTP. Dazu `farbbericht-422.png`. Die Cover sind am Abend des 25. Dezember noch einmal farbgenau aus den Filmen gezogen worden. Die ersten waren nur eine Spur dunkler, das sieht man nicht. Die Dateien liegen nicht im Repository (zu groß), sondern nur in der Arbeitsumgebung: bitte herunterladen und sichern.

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

- **Schärfe:** Jedes Bild wird aus bis zu 13 aufeinanderfolgenden Bildern derselben Aufnahme gerechnet, die Kompressionsklötzchen sind geglättet, geschärft wird nur, wo echte Kanten liegen. Es wird kein Detail erfunden. Mehr als im Rohvideo steckt (576 × 1024 Pixel, 0,8 Mbit/s), kann kein Verfahren zurückholen. Der größte Sprung kommt mit der Originaldatei vom Handy.
- **Haarfarbe:** je Szene auf den gemessenen Ton geeicht. Der Farbabstand liegt nach der Farbkorrektur im Median bei 0,32 und höchstens bei 0,85, im Rohvideo bei 13,7 bis 23,5. In den fertigen Dateien, gemessen am Haar, das man im Bild wirklich sieht, sind es im Median 0,4 und höchstens 2,05 (Reel 1, „Warum?“). 27 der 30 Szenen liegen unter 1, das sieht das Auge kaum. Drei liegen zwischen 1,3 und 2,1, das sieht man nur im direkten Vergleich. Einzelheiten in `HAARFARBE-422.md`.
- **Haaransatz und Clips:** Der Ansatz im Lampenlicht passt jetzt zu den Längen und ist nur noch etwas wärmer, vorher war er karamellbraun. Die Clips sind champagnerfarben statt weiß. In allen zwölf Messbildern aus Reel 1 und 2 liegt ihr Gelbton im Bereich des Atelierfotos. Zwei kleine Ausnahmen stehen unten bei den Resten: In Reel 3 ist der Kern eines Clips um 8,3 bis 8,7 s leicht grünlich, in Reel 2 sind die Clipzähne um 2,7 s kurz weißlich.
- **Haarspitzen und feine Haare:** Im Schwung laufen die Spitzen Strähne für Strähne aus. Andreas eigene feine Haare über dem Scheitel sind durchgehende Bögen statt loser Striche. Sie sind im leeren Raum daneben gemessen, nicht gemalt.
- **Freistellung:** Rund 222.000 Pixel von Andrea oder dem Haarteil waren anfangs fälschlich weggeschnitten (gezählt in Quellgröße über alle Reels, überall dort, wo der leere Raum im ganzen Video nie zu sehen war). In den fertigen Reels 2, 3 und 4 meldet dieselbe Zählung keinen einzigen mehr, in Reel 1 noch 3.120, verteilt auf 19 Bilder einer Szene. In 18 davon ist es ein Stück heller Wand, das zu Recht weggeschnitten ist, in einem ein verwischter rosa Rand an den Fingern. Einzelne kleine Fehlstellen, die diese Zählung nicht erfasst, stehen unten bei den Resten. Entscheidungen werden über die Nachbarbilder beruhigt.
- **Kanten:** In Reel 4 meldete die Suche nach hellen Säumen neben der Haut vorher 64 von 193 Bildern, meist einen schmalen hellen Strich zwischen Haar und Haut. An der Haut findet dieselbe Suche heute nichts mehr. Sie meldet noch neun Bilder, und dort ist es jedes Mal die rötliche Lederlasche der Schürze neben dem Haar, die das Suchprogramm für Haut hält. Das galt auch für zehn der 64 alten Bilder.
- **Zähne, Haut, Nägel:** Nichts gezielt aufgehellt, nichts gemalt. Nur die leichte Kontrastkurve über das ganze Bild macht helle Stellen um bis zu drei Stufen heller. Dunkle Dreiecke in den Zähnen kamen aus der Kompression und werden nicht mehr nachgeschärft. Die Haut ist im Mittel so hell wie im Rohvideo (L* 53,3 vorher, 52,9 nachher) und durch dieselbe Kurve etwas satter. Einen eigenen Farbausgleich bekommt sie nicht.
- **Schrift:** Sätze und Schlusskarten enden bis auf wenige Pixel links von x = 960, damit die Knöpfe der Apps nichts verdecken. Zwei Ausnahmen in Reel 1: Das Fragezeichen von „Warum?“ ragt 10 Pixel darüber, und der gezeichnete Terminkalender und die Spielkarten ragen bewusst weiter hinaus: die Karten bis rund x = 1030, die Papierecke des Kalenders bis rund x = 1040. Das Wort „belegt“ im Kalender endet bei rund x = 1000. Kurze Wörter und die Schlusskarten stehen länger als vorher.
- **Ton:** Die Musik macht im Sprachbereich Platz. Andreas Stimme liegt dort 21 bis 24 dB über Musik und Geräuschen. Eine Spracherkennung, die Laute zählt, versteht in den fertigen Dateien 38, 46 und 54 % der Laute falsch (Reel 1, 2, 3), vorher waren es 45, 51 und 61 %. Andreas Stimme allein, ohne Musik, liegt bei 32, 33 und 45 %: So viel liegt an der Aufnahme selbst, der Unterschied an Musik und Geräuschen. Alle Werte sind Mittel aus fünf Messungen, eine einzelne weicht um bis zu rund fünf Punkte ab. Ganze Wörter erkennt eine zweite Software in Reel 1 und 3 zu rund 75 %, in Reel 2 nur 5 von 29. Ohne Musik und Geräusche versteht sie in Reel 2 dagegen 16 bis 22 von 29. Leisere oder andere Musik hat in den Versuchen nicht geholfen, die Software blieb in einer Wiederholung hängen. Deshalb beim Ansehen in Reel 2 besonders genau hinhören und automatische Untertitel ausschalten.

## Prüfungen

| Runde | Was | Ergebnis |
|---|---|---|
| 1 | Film, unabhängig | 33 Befunde, 17 bestätigt (ohne Mehrfachmeldungen 12). Einen Befund zu den Händen haben wir damals zu Unrecht verworfen, er war richtig und ist behoben. |
| Code 1 | Rechenweg der Freistellung | 7 Befunde, alle bestätigt und behoben |
| Doku | Texte gegen Code und Messwerte | 21 Befunde, alle bestätigt und behoben |
| 2 | Film, unabhängig, mit Gegenprüfung | 84 Befunde und 47 aus der Gegenprüfung, eingearbeitet |
| 3 | Film, unabhängig, mit Gegenprüfung | 37 Befunde, 34 bestätigt, dazu 34 aus der Gegenprüfung, keiner schwer. Beide Prüfer hielten alle vier Reels für postbar. Was man beim Ansehen bemerkt, ist eingearbeitet. |
| Code 2 | Neue Regeln für Haaransatz, Clips, Haarspitzen, feine Haare | 5 Befunde, 4 bestätigt und behoben, einer widerlegt. Der wichtigste: Die Regel für Haarspitzen verwischte am Anfang von Reel 3 Fingerkante und Nagel. |
| 4 | Film, unabhängig: Sind die Stellen besser, ist etwas Neues kaputt? | 19 Befunde, keiner schwer. 8 gegengeprüft: 7 bestätigt, einer widerlegt, dazu einer aus der Gegenprüfung. Beide Prüfer hielten alle vier Reels für postbar. Neun Stellen in den Reels 2, 3 und 4 haben wir danach nachgebessert (Liste unten). |
| 5 | Reels 2 bis 4: nur die neun geänderten Stellen und die dafür neu gerechneten Szenen. Reel 1 ist unverändert. | Sechs der neun Stellen behoben, drei deutlich besser. 12 Befunde, alle klein und nach Einschätzung der Prüfer in Bewegung kaum zu sehen, deshalb ohne Gegenprüfung. Alle drei Reels postbar. |
| Fakten | Captions, Fragen an Andrea und die Zahlen in diesem Protokoll und in `HAARFARBE-422.md`, unabhängig gegen Dateien, Messungen und Live-Shop. Nicht nachgeprüft: die Liste der alten Zwischenstände oben, die beiden Nahfilm-Messwege und die Farbwerte der echten Clips. | 41 Befunde, 18 zu Texten und 23 zu Zahlen, alle eingearbeitet. Die vier Filme mussten dafür nicht geändert werden. |
| Fakten 2 | Dieselben Texte und Zahlen noch einmal, dazu das Programm, das die Haarfarbe in den fertigen Dateien misst | 40 Befunde, 17 zu Texten, 14 zu Zahlen, 9 zum Programm, alle eingearbeitet. Der wichtigste: Das Programm las jedes Filmbild rund eine von 255 Stufen zu dunkel, der Farbabstand stand hier deshalb mit 0,7 statt 0,4. Die vier Filme sind davon nicht betroffen und unverändert. Farbbericht und Cover sind neu erzeugt. |
| Fakten 3 | Die letzte Änderung noch einmal, mit eigenen Messprogrammen der Prüfer: Haarfarbe in allen 30 Szenen, Haut, Clips, Farbbericht, Cover und die Messwerkzeuge selbst | Alle Messwerte bestätigt, größte Abweichung 0,27 Stufen im Rohvideo und 0,18 in den fertigen Dateien. Vier Ungenauigkeiten im Wortlaut und vier Lücken in den Werkzeugen, alle behoben. Die wichtigste: Beim Nachmessen wäre eine ältere Fassung eines Reels nicht aufgefallen. Einer der beiden Prüfer wurde durch einen Neustart der Rechenumgebung unterbrochen, seine Funde haben wir selbst behoben und an 55 Fällen geprüft. Filme, Cover und Farbbericht sind davon nicht betroffen und unverändert. |

Dazu läuft jede Datei durch dieselben Messungen: Bildformat, Schlüsselbilder, Lautheit, Tonlücken, Lippenversatz, falsche Bildsprünge, Farbe des Haars im ausgelieferten File.

Geprüft haben unabhängige KI-Prüfer an Einzelbildern und Messwerten. Auf dem Handy und mit Ton hat die Endfassung noch niemand geprüft.

Nach Runde 4 nachgebessert:

- **Reel 2:** Die Haarkuppe unter „Verdichtung“ sprang um 6,2 s von einem Bild aufs nächste und läuft jetzt glatt. Ein einzelnes feines Haar über Andreas Scheitel verschwand um 1,7 s und ist jetzt in jedem Bild da, drei Bilder lang etwas blasser. Ein grauer Fleck an der Steckdose um 11,8 s hat den Ton der Wand daneben.
- **Reel 3:** Am Schnitt bei 6,8 s wurde das Haar rund elf Helligkeitsstufen heller, obwohl es im Rohvideo gleich hell ist. Jetzt gleiten Belichtung und Weißabgleich in dieser Szene mit dem Licht, es bleibt der kleine Schritt aus dem Rohvideo (rund eine Stufe). Die Clips wechseln nicht mehr sprunghaft den Ton. Ein zerrissener Streifen Ärmel um 11,3 s ist wieder ganz.
- **Reel 4:** Die Beschriftung der Lupe lag auf Andreas Kinn und sitzt jetzt frei. Die Szene „Schau genau hin“ beginnt deutlich näher an der Helligkeit der Szene davor, der Sprung ist mehr als halbiert. Ein brauner Krümel über dem Scheitel um 4,6 s ist bis auf einen winzigen Rest weg.

## Bekannte kleine Reste

Alles hier haben Prüfer in der Vergrößerung gefunden. Die Stellen dauern meist ein bis drei Bilder (ein Bild ist eine Dreißigstelsekunde), einige wenige eine halbe Sekunde oder etwas länger. Wir lassen sie bewusst stehen, weil eine weitere Korrektur dort mehr verändert als verbessert.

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
| 2 | 6,5 | der linke Rand der Haarkuppe rückt einmal von einem Bild aufs nächste nach außen (kleinerer Rest neben der nachgebesserten Stelle bei 6,2 s) |
| 2 | 8,2 und 8,9 | dunkler Bogen, rosa Lücke |
| 2 | 8,3 | weißer Keil am rechten Rand, die Ärmelecke fehlt ein Bild lang |
| 2 | 9,0 bis 9,5 | kleiner ockerfarbener Fleck am Handballen, auf dem Handy etwa 1 × 2 Millimeter |
| 2 | 10,6 bis 12,4 | fliederfarbener Rand am Nagel, Krümel, ein Stück Fußleiste, heller Fleck an der Steckdose |
| 2 | 11,2 | Unterkante der schnellen Hand neben dem Ring leicht stufig |
| 2 | 11,6 | ein kleines Stück Wand im Haar zwei Bilder lang dunkler |
| 3 | 0,5 bis 0,7 | rosa Krümel im Haar |
| 3 | 1,8 und 3,5 | einzelne lose Strähne, blauer Punkt |
| 3 | 4,3 und 5,4 bis 5,7 | brauner Ansatz unter einem Nagel, Fingerkante etwas hart |
| 3 | 8,3 bis 8,7 | Kern eines Clips leicht grünlich |
| 3 | 9,3 bis 9,4 | brauner Saum am kleinen Finger |
| 3 | 10,0 bis 10,9 | heller Strich am Finger, ein Stück Schürzenleder rosa hinter dem Haar |
| 3 | 10,9 bis 11,1 | loses Haar unter der angehobenen Strähne bleibt grau |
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
2. **Andrea, Wortlaut:** die 15 Fragen zu den ergänzten Sätzen beantworten. Die fertige WhatsApp-Nachricht steht in `REELS-1-BIS-4-TEXTE.md`.
3. **Links im Profil:** Shop, WhatsApp und Impressum eintragen, bei TikTok geht nur der Shop. Adressen und Lösung für TikTok stehen in `REELS-1-BIS-4-TEXTE.md`.
4. **Einmal mit Ton auf dem Handy ansehen**, am besten mit einer Frau aus der Zielgruppe, die Andrea nicht kennt. Frage danach: „Was würdest du als Nächstes tun?“

## Nebenbei gefunden, außerhalb der Reels

| Priorität | Was | Wer entscheidet |
|---|---|---|
| hoch | **Erstes Bild im Shop.** Wer aus einem Reel auf die Produktseite 422 kommt, sieht auf dem Handy zuerst ein KI-Bild: eine Puppe mit freiem Oberkopf, direkt darunter „Mit KI bearbeitet: Form, Fülle und Anordnung inszeniert.“ Das echte Foto von der Schlusskarte liegt auf Platz 6 von 6. Damit bricht der Shop im ersten Moment das Versprechen von „Ist das echt?“. Die Umstellung ist vorbereitet und getestet (`shop-422-echtes-foto-zuerst.patch`): echtes Foto, echter Film, Innenseite mit Clips, dahinter die KI-Bilder mit ihrem Hinweis. Die 64 anderen Artikel behalten Bilder und Reihenfolge. Dazu eine Berichtigung: Unter den Atelierfotos stand „nur Licht und Weißabgleich angepasst“, das Laken wurde aber auch aufgehellt. Der Satz sagt das jetzt, in allen vier Shop-Sprachen. Er steht auch unter den Atelierfotos von 423 bis 426 und stimmt dort genauso, denn alle liefen durch dieselbe Bearbeitung. Gut zu wissen: Das heutige erste Bild hatte Andrea im November geliefert. Es bleibt in der Galerie und rückt auf Platz 4. | Am 26. Dezember hat der Auftraggeber die Entscheidung uns überlassen: Wir stellen um. Ein Push auf den Live-Zweig `claude/blissful-shannon-5zfiik` geht sofort online. |
| mittel | **Name.** Reel: „V-Topper“, Shop: „V-Toupet 46 cm“. Vorschlag für den Titel im Shop: „V-Topper (V-Toupet) 46 cm, Dunkelblond mit hellen Reflexen“. | Andrea |
| mittel | **Widerrufsrecht im Shop.** Neben dem Kaufknopf steht „14 Tage Widerrufsrecht“. Als Information ist das in Ordnung, als hervorgehobener Vorteil kann es abgemahnt werden. Bitte einmal prüfen lassen. | Fachanwalt für Wettbewerbs- oder IT-Recht |
| mittel | **Zählzeilen im Shop.** Bei Produktansicht, Warenkorb, Kasse, Bestellung und Anfrage schreibt der Shop eine anonyme Zeile ins Server-Log. Im Datenschutztext steht davon nichts, dort heißt es, Logdateien würden nicht für Statistik ausgewertet. Entweder dort kurz erklären oder abschalten. | Kanzlei mitfragen, dann wir |
| erledigt | **Herkunft und Domain.** Beides stand hier als offen, weil wir im alten Code-Stand nachgesehen hatten. Im Live-Zweig ist es geklärt: Das Haar kommt nicht aus Brasilien, sondern aus Vietnam (vom Auftraggeber am 21. November 2026 bestätigt), die Domain ist `andreasfashionhair.com`. Reels und Captions nennen weiterhin keine Herkunft. | niemand mehr |
| niedrig | **Fotos im Shop.** Foto und Film zu 422 zeigen dasselbe Haar verschieden (Farbabstand 7,8, das Foto ist viel goldener). Ein Foto bei Tageslicht mit Graukarte löst das. | Andrea |

**Der Weg vom Reel zur Kasse**, am 25. Dezember mit einem simulierten Handy (iPhone 13) durchgegangen, ohne etwas zu bestellen: Der Link aus der Kopiervorlage öffnet, Titel, Preis und Kaufknopf stehen im ersten Bildschirm. Warenkorb, kostenloser Versand, das Feld für das Tageslichtvideo und der Bestellknopf sind da. Innerhalb von rund vier Minuten kamen 4 von 10 Aufrufen aus unserer Rechenumgebung unvollständig an: Der Kaufknopf fehlte oder reagierte nicht, in dem einen Fall mit Mitschrift waren sechs Dateien mit Fehler 403 abgelehnt. Danach liefen 23 Aufrufe am Stück sauber. Der Shop selbst hat in dieser Zeit keine Anfrage abgewiesen. In den sieben Tagen davor zählte Vercel bei rund 33.000 Anfragen keinen Serverfehler und 52 abgewiesene, alle für technische Quelldateien (`.js.map`), die nur Bots abrufen. Wahrscheinlich lag es also an unserer Rechenumgebung oder an einer automatischen Sperre gegen Rechenzentren. Die Liste der gesperrten Zugriffe können wir mit unserem Zugang nicht einsehen. Zur Sicherheit vor dem ersten Posten den Link einmal auf einem echten Handy über Mobilfunk öffnen und das Stück in den Warenkorb legen.

## Die größte Lücke

Alle Prüfer kamen aus Sicht der Kundin zum selben Schluss: Niemand trägt das Stück, man sieht keinen Scheitel, kein Vorher und Nachher. Das kann kein Schnitt lösen. Die Drehliste dafür steht in `SHORTFORM-STRATEGIE.md`, Abschnitt 10. Priorität hoch sind Einstellung 1 bis 3.
