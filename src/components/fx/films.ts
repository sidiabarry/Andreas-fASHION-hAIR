/**
 * Atelierfilme der Stücke (`/assets/video/<id>-film-v2.mp4`) haben alle dieselbe Klammer: einen Vorspann mit Phönix auf
 * Elfenbein, der nach etwa 1,3 s ins Haar überblendet, und einen Abspann, der etwa 0,8 s vor dem Ende einblendet
 * (an allen acht Filmen nachgemessen, 3.12.2026). Über dem Standbild soll nur das Haar laufen; sonst steht beim Start
 * des Films ein bis zwei Sekunden lang nur der Phönix im Rahmen (Gesamtabnahme F7).
 *
 * Sekunden, die `AmbientVideo` am Anfang und vor dem Ende überspringt; am Ende mit Reserve für die Zeitauflösung.
 */
export const ATELIER_FILM_SKIP: readonly [number, number] = [1.3, 1.1];
