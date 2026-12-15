/**
 * Kleine Textbausteine für den Bereich „Details“ der Produktseite (rein, ohne React, getestet in
 * tests/unit/pdp-details.test.ts).
 */

const isWordChar = (c: string | undefined) => c !== undefined && /[\p{L}\p{N}]/u.test(c);

/** Steht `needle` als ganze Wortfolge in `haystack`? (nicht „Echthaar“ in „Echthaarperücke“) */
function containsWords(haystack: string, needle: string): boolean {
  for (let at = haystack.indexOf(needle); at >= 0; at = haystack.indexOf(needle, at + 1)) {
    if (!isWordChar(haystack[at - 1]) && !isWordChar(haystack[at + needle.length])) return true;
  }
  return false;
}

/**
 * Merkblatt ohne Wiederholung: Ein Eintrag entfällt in der Anzeige, wenn sein Text vollständig in einem anderen
 * Eintrag derselben Liste steht („Echthaar“ neben „100 % Echthaar aus Vietnam, besonders fein“). Gleiche Einträge
 * bleiben einmal stehen. Sonst wird nichts gekürzt, umgestellt oder ergänzt.
 */
export function withoutContained(items: readonly string[]): string[] {
  const norm = items.map((item) => item.trim().replace(/\s+/g, " ").toLocaleLowerCase());
  return items.filter((_, i) => {
    const own = norm[i];
    if (!own) return false;
    return !norm.some((other, j) => j !== i && (other === own ? j < i : containsWords(other, own)));
  });
}

/** Vorteil „Merkmal → Nutzen“ in seine zwei Teile; ohne Pfeil ist alles Merkmal. */
export function splitBenefit(line: string): { feature: string; benefit: string } {
  const [feature, ...rest] = line.split("→");
  return { benefit: rest.join("→").trim(), feature: feature.trim() };
}

const ROMAN: [number, string][] = [
  [10, "X"],
  [9, "IX"],
  [5, "V"],
  [4, "IV"],
  [1, "I"],
];

/** Römische Ziffer für die Aufzählung der Vorteile (I, II, III …) */
export function roman(n: number): string {
  let out = "";
  let rest = Math.max(0, Math.floor(n));
  for (const [value, sign] of ROMAN) {
    while (rest >= value) {
      out += sign;
      rest -= value;
    }
  }
  return out;
}

/** „Das Stück *im Detail.*“: Sternchen-Paare werden zu hervorgehobenen Teilen (gerade Indizes normal, ungerade kursiv). */
export function starParts(text: string): string[] {
  return text.split("*");
}

/** Beschriftung der Farbzeile in den Spezifikationen aller Sprachen (de „Farbe“, en „Colour“, es „Color“, pt „Cor“). */
const COLOR_SPEC = /^(?:Farbe|Colour|Color|Cor|Couleur)\s*:\s*(.+)$/i;

/** Farbe aus den Spezifikationen der Seitensprache („Cor: Castanho-escuro“ → „Castanho-escuro“); null, wenn keine Zeile passt. */
export function colorFromSpecs(specs: readonly string[]): string | null {
  for (const spec of specs) {
    const match = COLOR_SPEC.exec(spec);
    if (match) return match[1];
  }
  return null;
}

/**
 * Merkblatt ohne Doppelung zur Eigenschaftenliste: Ein kurzer Eintrag („Haarlänge 55 cm“, „50 g je Packung“) entfällt,
 * wenn er außer dem Begriff nur einen Wert nennt, der oben schon steht. Längere Einträge bleiben immer stehen.
 */
export function withoutShown(items: readonly string[], shown: readonly (string | null | undefined)[]): string[] {
  const values = shown.map((value) => value?.trim().replace(/\s+/g, " ").toLocaleLowerCase()).filter((value): value is string => Boolean(value));
  return items.filter((item) => {
    const own = item.trim().replace(/\s+/g, " ").toLocaleLowerCase();
    return !values.some((value) => containsWords(own, value) && own.length <= value.length + 14);
  });
}

/** Sagt die Schlagzeile nur, was Untertitel (Farbe, Struktur) schon nennt? Dann entfällt sie. */
export function repeatsSubtitle(headline: string, subtitle: string): boolean {
  const words = (text: string) => text.toLocaleLowerCase().split(/[^\p{L}\p{N}]+/u).filter((word) => word.length >= 4);
  const sub = words(subtitle);
  if (!sub.length) return false;
  const head = new Set(words(headline));
  return sub.every((word) => head.has(word));
}
