import assert from "node:assert/strict";
import { test } from "node:test";

import { carryOver, facetOptions, NO_PICKS } from "@/components/catalog/facets";
import type { Picks } from "@/components/catalog/facets";
import { products, VISIBLE_CATEGORY_IDS } from "@/data/catalog";
import type { CategoryId } from "@/data/catalog";
import { COLOR_GROUP_IDS, colorGroupOf, filterProducts, LENGTH_BAND_IDS, lengthBandOf, METHOD_IDS, methodOf } from "@/lib/collection";

const GROUPS = [
  { ids: METHOD_IDS, of: methodOf, pick: "method" },
  { ids: COLOR_GROUP_IDS, of: colorGroupOf, pick: "color" },
  { ids: LENGTH_BAND_IDS, of: lengthBandOf, pick: "length" },
] as const;

type State = { category: CategoryId | null } & Picks;
const key = (s: State) => [s.category, s.method, s.color, s.length].join("|");
const count = (s: State) => filterProducts(products, s).length;

/** Alle Links, die die Leiste in einem Zustand anbietet (wie kollektion/page.tsx). */
function links(s: State): State[] {
  const picks: Picks = { color: s.color, length: s.length, method: s.method };
  const out: State[] = [];
  // Kategorie-Zeile
  for (const category of [null, ...VISIBLE_CATEGORY_IDS]) out.push({ category, ...carryOver(products, category, picks) });
  // Optionen, „Alle“ und × je Gruppe; Zurücksetzen
  const showMethod = !s.category || s.category === "extensions";
  for (const group of GROUPS) {
    if (group.pick === "method" && !showMethod) continue;
    for (const option of facetOptions(products, s.category, picks, group.pick, group.ids, group.of)) {
      if (option.reachable) out.push({ ...s, [group.pick]: option.id });
    }
    out.push({ ...s, [group.pick]: null });
  }
  out.push({ category: s.category, ...NO_PICKS });
  return out;
}

test("Keine Sackgasse: jede über Links erreichbare Auswahl hat Stücke", () => {
  const seen = new Map<string, State>();
  const queue: State[] = [{ category: null, ...NO_PICKS }, ...VISIBLE_CATEGORY_IDS.map((category) => ({ category, ...NO_PICKS }))];
  while (queue.length) {
    const s = queue.shift()!;
    if (seen.has(key(s))) continue;
    seen.set(key(s), s);
    assert.ok(count(s) > 0, `leer: ${key(s)}`);
    for (const next of links(s)) if (!seen.has(key(next))) queue.push(next);
  }
  assert.ok(seen.size > 20, `zu wenige Zustände geprüft: ${seen.size}`);
});

test("Kategorie-Link nimmt nur Filter mit, die dort Stücke ergeben", () => {
  // Methode gibt es nur bei Extensions
  assert.equal(carryOver(products, "topper", { ...NO_PICKS, method: "clip" }).method, null);
  // Mitnehmen, was passt
  const braun = carryOver(products, "topper", { ...NO_PICKS, color: "braun" });
  assert.equal(braun.color, "braun");
  // Eine Farbe, die es bei Toppern nicht gibt, fällt weg; eine vorhandene Länge bleibt
  const missing = COLOR_GROUP_IDS.find((id) => !products.some((p) => p.category === "topper" && colorGroupOf(p) === id));
  const present = LENGTH_BAND_IDS.find((id) => products.some((p) => p.category === "topper" && lengthBandOf(p) === id));
  if (missing && present) {
    const mixed = carryOver(products, "topper", { ...NO_PICKS, color: missing, length: present });
    assert.deepEqual(mixed, { ...NO_PICKS, length: present });
  }
});

test("Optionen: Reihenfolge der Kennungen, Erreichbarkeit mit den übrigen Filtern", () => {
  const options = facetOptions(products, "extensions", { ...NO_PICKS, method: "clip" }, "color", COLOR_GROUP_IDS, colorGroupOf);
  // Alle Farben der Kategorie bleiben sichtbar, auch wenn sie mit Clip-in nichts ergeben
  assert.deepEqual(
    options.map((o) => o.id),
    COLOR_GROUP_IDS.filter((id) => products.some((p) => p.category === "extensions" && colorGroupOf(p) === id)),
  );
  for (const option of options) {
    const hits = filterProducts(products, { category: "extensions", color: option.id, length: null, method: "clip" }).length;
    assert.equal(option.reachable, hits > 0, option.id);
  }
});
