import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

import { company } from "@/config/company";
import { deliveryParams } from "@/config/shipping";
import { getProductById, productText, products } from "@/data/catalog";
import type { Product } from "@/data/catalog";
import { LOCALES } from "@/i18n/locales";
import type { Locale } from "@/i18n/locales";
import { formatPrice } from "@/lib/money";
import { alternates, clip, pageMetadata, productDescription, productTitle, seoTitle } from "@/lib/seo";

const messages = (locale: Locale) => JSON.parse(readFileSync(join(import.meta.dirname, `../../src/messages/${locale}.json`), "utf8"));
/** Einfache ICU-Ersetzung für Platzhalter ohne plural (reicht für die Meta-Schlüssel). */
const fill = (template: string, values: Record<string, string | number>) => template.replace(/\{(\w+)\}/g, (_, key) => String(values[key] ?? `{${key}}`));

test("x-default zeigt auf Englisch, Canonical auf die eigene Sprache", () => {
  const alt = alternates("de", "/kontakt");
  assert.equal(alt?.canonical, "/de/kontakt");
  assert.equal((alt?.languages as Record<string, string>)["x-default"], "/en/kontakt");
  assert.equal((alternates("pt", "/") ?.languages as Record<string, string>)["x-default"], "/en");
});

test("Kategorie-Adresse: Canonical, hreflang und og:url tragen denselben Parameter", () => {
  const meta = pageMetadata({ locale: "de", path: "/kollektion?kategorie=extensions", title: "x" });
  assert.equal(meta.alternates?.canonical, "/de/kollektion?kategorie=extensions");
  for (const href of Object.values(meta.alternates?.languages as Record<string, string>)) assert.ok(href.endsWith("/kollektion?kategorie=extensions"), href);
  assert.equal((meta.openGraph as { url: string }).url, "/de/kollektion?kategorie=extensions");
});

test("Titel: mit Markenzusatz nur, wenn er in 60 Zeichen passt", () => {
  assert.equal(seoTitle("Kontakt"), "Kontakt");
  const long = "Echthaar-Extensions: Haarverlängerung und Haarverdichtung";
  assert.deepEqual(seoTitle(long), { absolute: long });
  assert.equal(`${"x".repeat(60 - company.brandName.length - 3)} | ${company.brandName}`.length, 60);
  assert.equal(typeof seoTitle("x".repeat(60 - company.brandName.length - 3)), "string");
});

test("clip(): nie über max, nie mitten im Wort, ganze Sätze bevorzugt", () => {
  const text = "Erster Satz mit Inhalt. Zweiter Satz, der etwas länger ist als der erste. Dritter.";
  assert.equal(clip(text, 30), "Erster Satz mit Inhalt.");
  assert.equal(clip(text, 200), text);
  const one = "Einsehrlangeswort ".repeat(20).trim();
  const out = clip(one, 60);
  assert.ok(out.length <= 60, out);
  assert.ok(out.endsWith("…"));
  assert.ok(one.startsWith(out.slice(0, -1)));
  assert.ok(/Einsehrlangeswort…$/.test(out), out);
  // Dezimalzahlen sind keine Satzgrenze
  assert.equal(clip("Preis 2.300,00 € je Kilogramm. Mehr Text folgt hier.", 35), "Preis 2.300,00 € je Kilogramm.");
});

test("productTitle(): gleich benannte Stücke bekommen die Nummer", () => {
  for (const locale of LOCALES) {
    const numbered = (title: string, id: number) => `${title} (${id})`;
    const titleOf = (p: Product) => productTitle(p, productText(p, locale), numbered, (x) => productText(x, locale));
    for (const [a, b] of [
      [416, 186],
      [200, 17],
      [63, 53],
    ]) {
      const pa = getProductById(a);
      const pb = getProductById(b);
      if (!pa || !pb) continue;
      assert.notEqual(titleOf(pa), titleOf(pb), `${locale}: ${a}/${b}`);
    }
  }
});

test("Kein Titel und keine Beschreibung der Stücke doppelt; Beschreibungen 70–160 Zeichen", () => {
  for (const locale of LOCALES) {
    const m = messages(locale);
    const titles = new Map<string, number>();
    const descriptions = new Map<string, number>();
    for (const p of products) {
      const text = productText(p, locale);
      const numbered = (value: string) => fill(m.product.titleNumbered, { id: p.id, title: value });
      const title = productTitle(p, text, numbered, (x) => productText(x, locale));
      const twin = title !== `${text.name}, ${text.subtitle}`;
      const price = formatPrice(p.priceCents, locale);
      const offer = p.sold
        ? m.product.metaSold
        : p.madeToOrder
          ? fill(m.product.metaOfferCustom, { ...deliveryParams(), price })
          : fill(m.product.metaOffer, { carrier: company.shippingCarrier ?? "", price });
      const description = productDescription(text.description, offer, twin ? numbered : undefined);
      assert.ok(!titles.has(title), `${locale}: Titel doppelt (${p.id} und ${titles.get(title)}): ${title}`);
      assert.ok(!descriptions.has(description), `${locale}: Beschreibung doppelt (${p.id} und ${descriptions.get(description)})`);
      assert.ok(description.length >= 70 && description.length <= 160, `${locale} ${p.id}: ${description.length} Zeichen`);
      assert.ok(!/\{\w+\}/.test(description), description);
      titles.set(title, p.id);
      descriptions.set(description, p.id);
    }
  }
});

test("Meta-Texte: Beschreibungen höchstens 160 Zeichen, ext/Kategorie Extensions mit {from}", () => {
  for (const locale of LOCALES) {
    const m = messages(locale);
    const from = formatPrice(5400, locale);
    const list = [
      m.meta.defaultDescription,
      fill(m.ext.metaDescription, { from }),
      m.collection.metaDescription,
      m.about.metaDescription,
      ...Object.values(m.categories as Record<string, { metaDescription: string }>).map((c) => fill(c.metaDescription, { from })),
    ];
    for (const text of list) assert.ok(text.length <= 160, `${locale}: ${text.length} ${text}`);
    assert.ok(m.ext.metaDescription.includes("{from}"));
    assert.ok(m.categories.extensions.metaDescription.includes("{from}"));
  }
});
