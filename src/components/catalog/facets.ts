import type { CategoryId, Product } from "@/data/catalog";
import { facetCounts, filterProducts } from "@/lib/collection";
import type { ColorGroupId, LengthBandId, MethodId } from "@/lib/collection";

/** Gewählte Filter der Kollektion (ohne Kategorie). */
export type Picks = { method: MethodId | null; color: ColorGroupId | null; length: LengthBandId | null };
export const NO_PICKS: Picks = { color: null, length: null, method: null };

const PICK_KEYS = ["method", "color", "length"] as const;
const bits = (n: number) => n.toString(2).replaceAll("0", "").length;

/**
 * Filter, die ein Kategorie-Link mitnimmt: die größte Teilmenge der gewählten Filter, die in der Kategorie
 * noch Stücke ergibt (bei Gleichstand Methode vor Farbe vor Länge). Methode gibt es nur bei Extensions.
 * So führt kein Kategorie-Link in eine leere Auswahl.
 */
export function carryOver(list: Product[], category: CategoryId | null, picks: Picks): Picks {
  const keys = PICK_KEYS.filter((key) => picks[key] !== null && (key !== "method" || !category || category === "extensions"));
  const masks = Array.from({ length: 1 << keys.length }, (_, mask) => mask).sort((a, b) => bits(b) - bits(a) || b - a);
  for (const mask of masks) {
    const candidate: Picks = { ...NO_PICKS };
    keys.forEach((key, index) => {
      if (mask & (1 << (keys.length - 1 - index))) Object.assign(candidate, { [key]: picks[key] });
    });
    if (filterProducts(list, { category, ...candidate }).length > 0) return candidate;
  }
  return NO_PICKS;
}

/**
 * Optionen einer Filtergruppe: alle, die es in der Kategorie gibt (Reihenfolge wie `ids`), und ob sie zusammen
 * mit den übrigen gewählten Filtern noch Stücke ergeben (`reachable`), und wie viele (`count`).
 */
export function facetOptions<T extends string>(
  list: Product[],
  category: CategoryId | null,
  picks: Picks,
  pick: keyof Picks,
  ids: readonly T[],
  of: (p: Product) => T | null,
): { id: T; reachable: boolean; count: number }[] {
  const inCategory = filterProducts(list, { ...NO_PICKS, category });
  const reachable = new Map(facetCounts(filterProducts(list, { category, ...picks, [pick]: null }), ids, of).map((o) => [o.id, o.count] as const));
  // `count`: Stücke, die diese Option zusammen mit den übrigen gewählten Filtern zeigt (0 = nicht erreichbar)
  return facetCounts(inCategory, ids, of).map((o) => ({ count: reachable.get(o.id) ?? 0, id: o.id, reachable: reachable.has(o.id) }));
}
