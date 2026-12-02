import assert from "node:assert/strict";
import { test } from "node:test";

import catalog from "@/data/catalog.json";
import live from "@/data/live-products-2026-11.json";
import { products } from "@/data/catalog";
import { legacyProductMap, legacyRedirects, retiredProductRedirects } from "@/lib/legacy-redirects";

test("Jede alte Produkt-URL zeigt auf das Produkt mit gleicher ID und gleichem Preis", () => {
  const map = legacyProductMap();
  const hidden = new Set(catalog.filter((p) => (p as { hidden?: boolean }).hidden).map((p) => p.id));
  const visibleLive = live.filter((old) => !hidden.has(old.id));
  assert.equal(map.size, visibleLive.length);
  for (const old of visibleLive) {
    const target = map.get(decodeURIComponent(old.slug));
    const product = catalog.find((p) => p.slug === target);
    assert.ok(product, old.slug);
    assert.equal(product.id, old.id);
    assert.equal(product.priceCents, Math.round(Number(old.price) * 100), `${old.slug}: Preis`);
  }
});

test("Ausgeblendete Stücke: genau eine dauerhafte Regel je Stück, kein sichtbares Stück betroffen", () => {
  const rules = retiredProductRedirects();
  const hidden = catalog.filter((p) => (p as { hidden?: boolean }).hidden);
  assert.ok(hidden.length > 0);
  assert.equal(rules.length, hidden.length);
  for (const p of hidden) {
    const own = rules.filter((r) => r.source.endsWith(`/produkt/${p.slug}`));
    assert.equal(own.length, 1, p.slug);
    assert.equal(own[0].permanent, true);
    assert.ok(own[0].source.startsWith("/:locale(de|en|es|pt)/"), own[0].source);
    const categoryOpen = products.some((v) => v.category === p.category);
    assert.equal(own[0].destination, categoryOpen ? `/:locale/kollektion?kategorie=${p.category}` : "/:locale/kollektion");
  }
  for (const p of products) assert.ok(!rules.some((r) => r.source.endsWith(`/produkt/${p.slug}`)), p.slug);
  // Teil der Liste, die next.config.ts lädt
  const all = legacyRedirects();
  for (const r of rules) assert.ok(all.some((x) => x.source === r.source));
});

test("Alle Seiten-Weiterleitungen enden auf /de/ und sind permanent", () => {
  const retired = new Set(retiredProductRedirects().map((r) => r.source));
  const list = legacyRedirects().filter((r) => !retired.has(r.source));
  for (const r of list) {
    assert.ok(r.destination.startsWith("/de/"), r.destination);
    assert.equal(r.permanent, true);
  }
  const find = (source: string) => list.find((r) => r.source === source)?.destination;
  assert.equal(find("/products"), "/de/kollektion");
  assert.equal(find("/about"), "/de/ueber-andrea");
  assert.equal(find("/contact"), "/de/kontakt");
  assert.equal(find("/shipping-returns"), "/de/versand-und-zahlung");
  assert.equal(find("/privacy"), "/de/datenschutz");
  assert.equal(find("/terms"), "/de/agb");
  assert.equal(find("/wishlist"), "/de/kollektion");
  assert.equal(find("/product-category/curtain-bangs"), "/de/kollektion?kategorie=pony");
  assert.equal(find("/product-category/:rest*"), "/de/kollektion"); // alte Pflege-Kategorie (Walker Tape ausgeblendet) fällt hierauf
  assert.equal(find("/product/413"), "/de/produkt/echthaar-topper-35-cm-helles-aschblond-413");
});
