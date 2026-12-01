import assert from "node:assert/strict";
import { test } from "node:test";

import { VISIBLE_CATEGORY_IDS } from "@/data/catalog";
import { llmsText } from "@/lib/llms";
import de from "@/messages/de.json";

const base = "https://andreasfashionhair.com";

test("llms.txt: jede sichtbare Kategorie, nur Adressen der Hauptdomain, aktueller Name", () => {
  const text = llmsText({ base, guide: [{ answer: "Antwort.", path: "/ratgeber/genius-weft", question: "Was ist ein Genius Weft?" }], sold: new Set() });
  assert.ok(text.startsWith("# Andréia's Fashion Hair\n"));
  assert.ok(!text.includes("andreasfashionhair.de"));
  assert.ok(!text.includes("Andrea's"));
  for (const id of VISIBLE_CATEGORY_IDS) assert.ok(text.includes(`(${base}/de/kollektion?kategorie=${id})`), id);
  for (const id of VISIBLE_CATEGORY_IDS) assert.ok(text.includes(`[${de.categories[id].label}]`), id);
  const links = [...text.matchAll(/\]\(([^)]+)\)/g)].map((m) => m[1]);
  assert.ok(links.length > 10);
  for (const link of links) assert.ok(link.startsWith(`${base}/`), link);
  assert.ok(text.includes("## Ratgeber"));
  assert.ok(text.includes(`(${base}/de/ratgeber/genius-weft): Antwort.`));
  assert.ok(!/\{\w+\}|undefined|null/.test(text));
});

test("llms.txt: ohne Ratgeber kein leerer Abschnitt", () => {
  assert.ok(!llmsText({ base, sold: new Set() }).includes("## Ratgeber"));
});
