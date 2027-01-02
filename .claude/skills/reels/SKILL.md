---
name: reels
description: Reels für Andrea's Fashion Hair bauen, schneiden, texten und prüfen. Nutzen bei jedem neuen Video von Andrea, bei Schnitt, Text im Bild, Schleife, Ton, Caption oder wenn ein Reel besser halten soll.
---

# Reels, die gehalten werden

Ziel: Sie bleibt dran, glaubt dem Haar und weiß, was sie als Nächstes tun kann. Hintergrund in `docs/SHORTFORM-STRATEGIE.md`, Technik in `studio/shortform/README.md`.

## Was der Auftraggeber entschieden hat
- Haar und Hintergrund bleiben so natürlich wie möglich. Kein Look, keine Farbstimmung, keine Freistellung, nichts gemalt.
- Königlich: ruhig, groß, sicher. Keine Blitze, kein Wackeln, keine Zoom-Stöße.
- Jedes Reel ist eine geschlossene Schleife. Keine Schlusskarte.
- Kein Aufruf und keine Webadresse im Bild. Am 1. Januar 2027 gebaut und verworfen: Ein Aufruf sagt „Ende“, und dann wischt sie weiter. Die Adresse gehört in die Caption, den ersten Kommentar und das Profil.
- Der Schluss führt in den Anfang zurück. Nach jeder Änderung am Schluss die Naht ansehen: letztes und erstes Bild nebeneinander.
- Die Texte sprechen die Kundin an, nie das Requisit. („Warum hängt hier Haar am Bügel?“ fiel durch, „Wie lange wartest du schon auf langes Haar?“ kam an.)
- Mit den Menschen spielen: Sie rät, sucht oder tippt mit.
- Wenig Schrift: nur was anhält oder hält. Höchstens zwei Textstellen je Reel. Alles andere erzählen Stimme, Haar und Gegenstand.

## So bauen wir jetzt: ihre Stimme, ein Gegenstand je Wort (Auftrag vom 2. Januar 2027)
Die Serie „Goldener Faden“ (13 Reels) ist durchgefallen: Sie schmückte um Andrea herum, statt sie reden zu lassen. Vorbild sind Reel 1 „Ihr Joker“ und Reel 2 „Fünf Klicks“: zuerst nehmen, was sie sagt, dann das Bild darum herum bauen.
- **Ihre Stimme trägt das Reel.** Aus zwei Minuten Rohvideo bleiben die besten Sätze, 12 bis 19 Sekunden, in einer Reihenfolge, die man ohne Vorwissen versteht. Keine Musik, nur leise Geräusche der Gegenstände.
- **Der Hook ist ihr stärkster Satz**, und er fängt bei Sekunde 0 an: „Zwei Minuten, bist du schon ganz anders.“ Nie eine Frage von uns davorsetzen.
- **Keine toten Einzelworte.** „Spitze“ und „Verdichtung“ allein sagen nichts. Ganze Sätze oder weg damit. Was das Reel verspricht, muss man zählen können: „drei Worte“ bei zwei gesagten Worten fiel sofort auf.
- **Ein fotorealistischer Gegenstand je Schlüsselwort**, genau auf die Silbe: Stoppuhr, Jokerkarte, Siegel, Lupe, Wanduhr, Feder, Falter, Messingschild. Alle aus einer Familie (Messing, Elfenbein, Phönix). Sie hängen an ihrer echten Wand, hinter Haar, Händen und Bügel, und werfen Schatten.
- **Das Wort steht auf dem Gegenstand** (Karte „Joker“, Siegel „Echthaar“, Schild „Selbst gemacht“). Freie Schrift nur für den Hook und höchstens noch eine Stelle, dunkel an der Wand.
- **Nie über ihr Gesicht**, weder Schrift noch Gegenstand. Auch nicht im Vorbeiflug.
- **Der Blaustich muss ganz heraus.** Haar, Haut und Wand bleiben sonst, wie gefilmt.
- **Die Schleife schließt der Gegenstand:** Die Uhr dreht zurück, der Falter kommt dort an, wo er losflog.

## Was draußen gemessen wurde (Stand Januar 2027)
- TikTok: das Angebot in den ersten 3 Sekunden, die ersten 6 entscheiden, Spannung oder Überraschung, Ton an, Hochformat im sicheren Bereich, 3 bis 5 klar verschiedene Fassungen, Menschen zeigen, nicht zu glatt ([TikTok](https://ads.tiktok.com/help/article/creative-best-practices?lang=en)).
- MrBeast: Was der Anfang verspricht, muss sofort eingelöst werden; ein Moment, den so niemand sonst zeigen kann ([Zusammenfassung des Handbuchs](https://simonwillison.net/2024/Sep/15/how-to-succeed-in-mrbeast-production/)).
- Meta: 9:16, Ton, die unteren 35 % frei halten ([Meta](https://developers.facebook.com/documentation/ads-commerce/marketing-api/creative/reels-ads)).
- Sorgen vor dem Kauf laut Händlerblogs, keine Umfrage: Schaden, Ziehen, Sichtbarkeit, dünne Spitzen, Haaren, Preis. Mit eigenen Kommentaren abgleichen, sobald es welche gibt.

## Ablauf
1. **Material.** Um das Original bitten: in WhatsApp als Dokument oder über Drive, nie als normales Video.
2. **Wortlaut.** Zwei verschiedene Spracherkennungen über das ganze Video, dann jede Silbe auf die Hundertstel legen. Erst lesen, was sie wirklich sagt, dann planen.
3. **Hook wählen.** Ihr überraschendster Satz, der ohne Vorwissen zündet. Daneben schreiben, welche Frage er im Kopf öffnet. Öffnet er keine, nächster Satz.
4. **Tonschnitt zuerst.** Hook, Antwort, Beweis, Haltung, zurück zum Anfang. Jede Schnittstelle liegt in einer echten Pause, nie in einer Silbe. Der Ton allein muss schon ein Reel sein.
5. **Gegenstände.** Je Schlüsselwort einer, in der Form, die das Wort erklärt (Uhr für Dauer, Lupe für dünn). Plan in `studio/shortform/stimme/reels/<id>.json`, Tonschnitt daneben in `<id>-ton.json`.
6. **Grobe Vorschau** mit jedem fünften Bild. Hier fallen Fehler auf, die später Stunden kosten: Gegenstand im Gesicht, Schrift hinter Händen, Landung neben dem Haar.
7. **Erst dann endgültig rechnen**, nur die benutzten Bilder, und je Bild nur das Rechteck, in dem der Gegenstand steht.
8. **Prüfen, verbessern, ausliefern**, Lernprotokoll ergänzen.

## Schnitt
- 12 bis 19 Sekunden. Geschnitten wird nach ihren Sätzen, nicht nach Takt. Zwischen zwei Teilen wechselt die Nähe deutlich, sonst sieht der Schnitt wie ein Hänger aus.
- Alle 2 bis 3 Sekunden etwas Neues: neue Nähe, neuer Gegenstand, neues Haar im Bild.
- Erstes Bild: ihr Gesicht, Haar in der Hand, der Gegenstand schon in Bewegung, der Hook schon zu lesen.
- Ihre Sätze dürfen die Reihenfolge wechseln, der Sinn nicht. Nichts zusammensetzen, was sie so nie gemeint hat.

## Ton
- Kette: Original, Rauschen lokal entfernen, Klang an eine nahe Stimme angleichen, −14 LUFS. Stimme nie an fremde Dienste schicken.
- **Geräusche nie auf Konsonanten.** Ein Uhrticken auf dem „Z“ machte aus „Zwei Minuten“ ein „So ein Minuten“, der Stempel verschluckte „Echthaar“. Geräusche gehören auf Vokale oder in Pausen.
- Wo ihre Aussprache schwer zu verstehen ist, hilft das Wort auf dem Gegenstand („Genius Weft“ auf dem Schild).

## Kamera und Schrift
- Langsame Fahrten, Zoom 1,0 bis 1,25. Naht: letzte und erste Einstellung bei Zoom 1,0 und Mitte.
- Schrift steht dunkel an der echten Wand, Haar und Hände schwingen davor. Höchstens sechs Wörter je Einblendung, die Frage höchstens acht.
- Über Händen und Haken nie das wichtigste Wort. Geht es nicht anders: hell auf dunklem Pullover.
- Wichtiges liegt bei 1080 × 1920 zwischen y 150 und 1260, rechts unten frei lassen.

## Wortwahl
- Kein Preis, keine Länge, keine Herkunft, keine Heilversprechen, keine Dauer als eigene Aussage im Bild.
- Was Andrea sagt, wird nicht geglättet, bis der Sinn kippt. Anführungszeichen braucht es nur, wenn das Zitat allein steht (Caption, Titelbild). Spricht sie das Wort im selben Moment, steht es ohne.
- Nichts versprechen, was das Bild nicht zeigt. „Man sieht nichts“ erst, wenn es ein Bild am Kopf gibt.
- Caption und Produktangaben immer gegen den Live-Shop prüfen.

## Prüfen
- Naht messen: Sprung letztes zu erstem Bild darf nicht größer sein als die Bewegung davor und danach.
- Fertiges Bild neben Rohbild legen: Haut, Wand, Haarfarbe. Beim Topper (Artikel 422) die Haarfarbe zusätzlich messen: `python haarton.py <film> <id>`, Ziel in `docs/HAARFARBE-422.md`.
- Jede Zeile in der fertigen Datei lesen, in Handygröße.
- Sätze in der fertigen Mischung per Spracherkennung gegenlesen. Selbst hören kann hier niemand, das sagen wir dazu.

## Lernprotokoll
| Datum | Was | Gelernt |
|---|---|---|
| 02.01.2027 | Topper-Serie (Reels 10 bis 13) | Kein künstliches Haar neben ihr echtes stellen, auch nicht als Muster: Farbkarten statt Strähnen. Ist ein Wort nicht sicher zu verstehen („blau“ oder „blond“), zeigt der Gegenstand etwas, das zu beiden Lesarten passt, und Andrea klärt den Text. Der Gegenstand spielt das Wort („Länger“ wächst), statt es nur zu zeigen. Nichts verraten, bevor sie es sagt: Die Jokerkarte liegt verdeckt, bis das Wort fällt. Flugbahnen so legen, dass kein Blatt über die Schrift zieht. Steht Schrift rechts an der Wand, darf die Kamera höchstens auf 1,03 heranfahren, sonst schneidet der Rand sie an. Haarfarbe immer in der fertigen Datei gegen das echte Stück messen (`haarton.py`): Reel 10 war schon fertig gebaut und gefiel auf den ersten Blick, der Topper stand aber aschgrau statt dunkelblond im Bild. Danach den Haaransatz in Originalgröße ansehen: Die Übersicht zeigte ihn sauber, in Reel 12 war er orange gefleckt. Und nach jeder Haarmaske alle benutzten Bilder nach einzelnen Strähnen absuchen, die der Maske fehlen: Sie bleiben sonst silbern neben blondem Haar stehen (`haarmaske.py 4 straehnen`). Umgekehrt nimmt die Maske gern Raum mit: Unter den Spitzen stand in Reel 10 zwei Sekunden lang ein goldener Klotz, das war die Tischkante. Dafür gibt es `haarmaske.py 4 raum`, aber nur dort eintragen, wo der fertige Film den Fehler zeigt; überall angewandt fraß die Regel echtes Haar. Haarspitzen laufen weich aus, eine harte Kante sieht ausgeschnitten aus, und das fällt erst in voller Größe auf. Kein Trennen nach Farbe im Kleinen: Das Handy speichert Farbe in groben Blöcken, es wird fleckig. |
| 02.01.2027 | Topper-Serie, Text und Titelbild | „Friseur voll?“ liest sich in der Caption wie ein Betrunkener, „Kein Termin frei?“ ist klar. Auf dem Kalender geht es, weil der Wochentag dabeisteht. Titelbild nie blind nach Sekunde ziehen: fünf Bilder nebeneinander, das mit offenem Blick und großem Haar gewinnt. |
| 02.01.2027 | Werkzeuge | Vor jeder neuen Datei nachsehen, ob es den Namen schon gibt. Ein neues `raum.py` hatte das alte überschrieben (Spiegelumgebung für Blender), aufgefallen ist es erst beim Nachlesen im README. |
| 02.01.2027 | Andreas Stimme 5 bis 9 | Ein Gegenstand trägt ein ganzes Reel, wenn er sich mit jedem Satz weiterentwickelt (Pusteblume, Zweig, Krone, Sehtafel). Die Schleife trägt, wenn Ende und Anfang einen Satz ergeben („Hier bei Andrea’s Fashion Hair … ist alles selbst gemacht“). Eine offene Frage am Gegenstand (letzte Zeile, Zahl der Teile) gibt einen Grund zum Kommentieren. |
| 02.01.2027 | Andreas Stimme 1 bis 4 | Die Fadenserie fiel durch, weil sie um Andrea herum schmückte. Ihre Stimme trägt, ohne Musik. Ein Gegenstand braucht einen Ort im Raum, sonst wirkt er aufgeklebt: an der Wand mit Schatten, hinter Haar und Händen, landend auf einem Punkt, der mit dem Haar mitwandert. Eine Lupe hält auf dem, wovon sie spricht, statt darüber hinwegzufahren, und bleibt unter ihrem Mund. Elfenbein aus dem Rechner ist grauer als ihre Wand, also auf ihr Licht angleichen. Schatten eines weit entfernten Gegenstands fällt falsch auf Bügel und Hände: weglassen, bis er die Wand fast berührt. |
| 26.12.2026 | Reels 1 bis 4 | Umgefärbtes Haar und freigestellte Personen wirken sofort künstlich. |
| 01.01.2027 | Extensions 4 bis 13, Redaktion | Zehn Pläne vor dem Rechnen von jemand Unabhängigem zerlegen lassen: acht wurden besser. Was die Schrift verspricht, muss das Bild groß zeigen („Spitzen“ brauchte eine eigene Kamerafahrt). Fragen auf Doppelsinn prüfen („Wer macht dein Haar?“ klingt nach Friseurtermin). Nach jeder Schnittänderung fehlende hochgerechnete Bilder zählen, sonst wartet der Bau still. Titelbild: Frage ganz zu lesen, Gesicht frei. |
| 01.01.2027 | Extensions 4 bis 13 | Ihre eigenen Sätze tragen ein Reel, wenn das Bild sie zeigt statt sie abzuschreiben. Gesenkter Blick und ruhende Hände fielen durch („Salon“). Helle Haut und helle Wand verwechselt der Farbvergleich: immer die Personenmaske dazunehmen. |
| 01.01.2027 | Extensions A bis C | Ein sichtbarer Look fiel durch. Rätsel über Requisiten fallen durch, Fragen an die Kundin tragen. Zahlen aus dem Konto fehlen noch. |
