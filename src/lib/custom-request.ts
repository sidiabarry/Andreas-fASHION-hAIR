import { HAIR_STRUCTURES, METHOD_IDS } from "@/lib/hair-options";
import type { MethodId } from "@/lib/hair-options";

/** Schritt 1 der Maßanfertigung: das System. Extensions-Methoden zuerst. */
export const CUSTOM_SYSTEMS = [...METHOD_IDS, "topper", "peruecke", "pony", "haarsystem", "unsure"] as const;
export type CustomSystem = (typeof CUSTOM_SYSTEMS)[number];

/** Schritt 4: Struktur aus der gemeinsamen Liste (glatt bis kraus), dazu „unsicher“. */
export const CUSTOM_STRUCTURES = [...HAIR_STRUCTURES, "unsure"] as const;
export type CustomStructure = (typeof CUSTOM_STRUCTURES)[number];

const isMethod = (value: string): value is MethodId => (METHOD_IDS as readonly string[]).includes(value);

/** Das Formularfeld `method` kennt nur Extensions-Methoden; für alle anderen Systeme bleibt es leer. */
export function methodFor(system: CustomSystem | ""): MethodId | "" {
  return isMethod(system) ? system : "";
}

/**
 * Schritt 5 fragt je Produktart passend: Extensions nach der gewünschten Fülle, Topper, Pony und Haarsystem nach der
 * Stelle, die abgedeckt werden soll (Basisgröße freiwillig), Perücken nach dem Kopfumfang. Ohne System: freie Angabe.
 */
export type AmountKind = "fullness" | "area" | "head" | "free";

export function amountKindFor(system: CustomSystem | ""): AmountKind {
  if (isMethod(system)) return "fullness";
  if (system === "topper" || system === "pony" || system === "haarsystem") return "area";
  if (system === "peruecke") return "head";
  return "free";
}

/** Vorauswahl in Schritt 1, wenn die Anfrage von einem Stück kommt (?ref=): Kategorie des Stücks → System. */
export function systemForCategory(category: string): CustomSystem | "" {
  const map: Record<string, CustomSystem> = { maenner: "haarsystem", peruecken: "peruecke", pony: "pony", topper: "topper" };
  return map[category] ?? "";
}

/**
 * Bezugsstück aus der Adresse (?ref=) oder dem Formular: nur eine Katalognummer (1 bis 6 Ziffern, ohne führende Null).
 * Alles andere ergibt null und wird ignoriert, nie ausgegeben. Ob es das Stück gibt, prüft der Aufrufer im Katalog.
 */
export function parseRef(value: unknown): number | null {
  return typeof value === "string" && /^[1-9]\d{0,5}$/.test(value) ? Number(value) : null;
}

/**
 * Eine Zeile mit System und Struktur für das Feld „product“ der Anfrage (max. 200 Zeichen laut Schema).
 * Die Beschriftungen kommen aus den Nachrichten, damit Andréia die Zeile in ihrer Sprache liest (Deutsch).
 */
export function customSummary(parts: { system: string; structure: string; base: string }, labels: { system: string; structure: string }): string {
  return [parts.base, parts.system ? `${labels.system}: ${parts.system}` : "", parts.structure ? `${labels.structure}: ${parts.structure}` : ""]
    .filter(Boolean)
    .join(" · ")
    .slice(0, 200);
}
