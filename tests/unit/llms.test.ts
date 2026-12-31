import assert from "node:assert/strict";
import { test } from "node:test";

import { VISIBLE_CATEGORY_IDS } from "@/data/catalog";
import { llmsFullText, llmsGuideEntries, llmsText } from "@/lib/llms";
import de from "@/messages/de.json";

const base = "https://andreasfashionhair.com";

test("llms.txt: jede sichtbare Kategorie, Atelier Iserlohn, nur Adressen der Hauptdomain, aktueller Name", () => {
  const text = llmsText({ base, guide: llmsGuideEntries(new Set()), sold: new Set() });
  assert.ok(text.startsWith("# Andrea’s Fashion Hair\n"));
  assert.ok(!text.includes("andreasfashionhair.de"));
  assert.ok(!text.includes("Andrea's"));
  for (const id of VISIBLE_CATEGORY_IDS) assert.ok(text.includes(`(${base}/de/kollektion?kategorie=${id})`), id);
  for (const id of VISIBLE_CATEGORY_IDS) assert.ok(text.includes(`[${de.categories[id].label}]`), id);
  const links = [...text.matchAll(/\]\(([^)]+)\)/g)].map((m) => m[1]);
  assert.ok(links.length > 20);
  for (const link of links) assert.ok(link.startsWith(`${base}/`), link);
  assert.ok(text.includes("## Ratgeber"));
  assert.ok(text.includes(`(${base}/de/atelier-iserlohn)`));
  assert.ok(text.includes(`(${base}/llms-full.txt)`));
  assert.ok(!/\{\w+\}|undefined|null/.test(text));
});

test("llms.txt: ohne Ratgeber kein leerer Abschnitt", () => {
  assert.ok(!llmsText({ base, sold: new Set() }).includes("## Ratgeber"));
});

test("llms-full.txt: alle 13 Ratgeber, Atelier Iserlohn, Glossar, FAQ, keine offenen Platzhalter", () => {
  const full = llmsFullText({ base, sold: new Set() });
  assert.ok(full.startsWith("# Andrea’s Fashion Hair – Vollständige Übersicht\n"));
  assert.ok(!full.includes("Andrea's"));
  assert.ok(!full.includes("andreasfashionhair.de"));
  assert.ok(full.includes("## Unternehmen & Atelier Iserlohn"));
  assert.ok(full.includes("Flehmestr. 2"));
  assert.ok(full.includes("## Ratgeber (13 Themen)"));
  assert.ok(full.includes("## Glossar"));
  assert.ok(full.includes("## Häufige Fragen"));
  assert.ok(!/\{\w+\}|undefined|null/.test(full));
});
