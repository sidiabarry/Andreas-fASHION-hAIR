const NBSP = " ";

/**
 * Nur Darstellung: ein geschütztes Leerzeichen zwischen Zahl und Einheit („45 cm“, „50 g“, „115,00 €“, „11 × 9 cm“),
 * damit sie beim Umbruch nie getrennt werden. „in“ (Zoll) nur, wenn kein Wort folgt („3 in der Hand“ bleibt unberührt).
 * Katalogdaten, JSON-LD und Meta bleiben unverändert; für Fließtext in Anzeigen verwenden.
 */
export function tieUnits(text: string): string {
  return text
    .replace(/(\d)[  ]×[  ](?=\d)/g, `$1${NBSP}×${NBSP}`)
    .replace(/(\d)[ ](cm|mm|ml|kg|g|€|%)(?![\p{L}\d])/gu, `$1${NBSP}$2`)
    .replace(/(\d)[ ](in)(?![\p{L}\d])(?![ ]\p{L})/gu, `$1${NBSP}$2`);
}
