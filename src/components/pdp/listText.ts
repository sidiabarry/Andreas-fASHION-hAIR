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
