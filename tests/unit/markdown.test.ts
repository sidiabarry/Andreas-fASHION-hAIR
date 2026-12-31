import assert from "node:assert/strict";
import { test } from "node:test";

import { products } from "@/data/catalog";
import { prefersMarkdown } from "@/lib/accept-markdown";
import { renderMarkdown } from "@/lib/markdown";

const base = "https://andreasfashionhair.com";

test("prefersMarkdown: nur bei ausdrücklich bevorzugtem text/markdown", () => {
  assert.equal(prefersMarkdown("text/markdown"), true);
  assert.equal(prefersMarkdown("text/markdown, text/html;q=0.8"), true);
  assert.equal(prefersMarkdown("text/markdown;q=1.0, */*;q=0.5"), true);
  assert.equal(prefersMarkdown("text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8"), false);
  assert.equal(prefersMarkdown("text/html, text/markdown;q=0.5"), false);
  assert.equal(prefersMarkdown("*/*"), false);
  assert.equal(prefersMarkdown("text/markdown;q=0"), false);
  assert.equal(prefersMarkdown(null), false);
});

test("renderMarkdown: bekannte Routen in allen Sprachen, unbekannte Pfade liefern null (404)", () => {
  const sold = new Set<string>();
  const sample = products.find((p) => !p.sold)!;

  for (const path of ["/de", "/en/atelier-iserlohn", "/de/ratgeber/topper-oder-peruecke", "/de/fragen", `/de/produkt/${sample.slug}`, "/es/kollektion"]) {
    const out = renderMarkdown({ base, path, sold });
    assert.ok(out, path);
    assert.ok(out.body.startsWith("# "), path);
    assert.ok(!/\{\w+\}|undefined|null/.test(out.body), `${path} hat Platzhalter`);
    assert.ok(!out.body.includes("Andrea's"), `${path} alter Name`);
  }

  for (const bad of ["/de/gibtsnicht", "/de/ratgeber/unbekannt", "/de/produkt/gibtsnicht", "/fr/kollektion", "/"]) {
    assert.equal(renderMarkdown({ base, path: bad, sold }), null, bad);
  }
});
