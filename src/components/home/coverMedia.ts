/** Hochformat-Fassung der Titelseite: Handy und Tablet hochkant. Dieselbe Abfrage steht in cover.css. */
export const COVER_PORTRAIT = "(max-width: 759px), (max-aspect-ratio: 9/10)";
/** Das genaue Gegenteil von COVER_PORTRAIT (Querformat), für den Preload des Querformat-Bildes */
export const COVER_LANDSCAPE = "(not (max-width: 759px)) and (not (max-aspect-ratio: 9/10))";
