/**
 * Gemeinsame Auswahllisten für Technik-Finder, Maßanfertigung, Anfrageformular und Serverprüfung.
 * Bewusst ohne Importe: Client-Komponenten (Finder, Formulare) laden damit keinen Katalog in den Browser.
 * Beschriftungen stehen in src/messages (Techniken: extensions.<id> und custom.methods, Struktur: custom.structures,
 * Stellen: custom.areas, Fülle: custom.fullness). Eine Option „Ich bin unsicher“ ergänzt jede Verwendung selbst.
 */

/** Extensions-Techniken (Reihenfolge wie auf der Extensions-Seite). `@/lib/collection` gibt dieselbe Liste weiter. */
export const METHOD_IDS = ["clip", "thin", "genius", "butterfly", "invisible", "tape", "keratin"] as const;
export type MethodId = (typeof METHOD_IDS)[number];

/** Haarstruktur von glatt bis kraus (docs/ANDREA-GESCHICHTE.md „Für alle“; so auch in den Schritten auf der Startseite). */
export const HAIR_STRUCTURES = ["glatt", "wellig", "lockig", "kraus"] as const;
export type HairStructure = (typeof HAIR_STRUCTURES)[number];

/** Maßanfertigung bei Topper, Pony und Haarsystem: Welche Stelle soll abgedeckt werden? Mehrere Angaben möglich. */
export const HAIR_AREAS = ["scheitel", "oberkopf", "haaransatz", "hinterkopf"] as const;
export type HairArea = (typeof HAIR_AREAS)[number];

/** Maßanfertigung bei Extensions: gewünschte Fülle im Vergleich zum eigenen Haar. */
export const FULLNESS_LEVELS = ["natural", "more", "much", "unsure"] as const;
export type Fullness = (typeof FULLNESS_LEVELS)[number];
