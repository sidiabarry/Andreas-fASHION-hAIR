import assert from "node:assert/strict";
import { test } from "node:test";

import { FAQ_GROUPS, GUIDE_TERMS, GUIDE_TOPICS, faqGroups, priceRanges } from "@/data/guide";
import { products } from "@/data/catalog";
import de from "@/messages/de.json";
import en from "@/messages/en.json";
import es from "@/messages/es.json";
import pt from "@/messages/pt.json";

const MESSAGES = { de, en, es, pt } as Record<string, unknown>;

function lookup(messages: unknown, key: string): unknown {
  return key.split(".").reduce<unknown>((node, part) => (node && typeof node === "object" ? (node as Record<string, unknown>)[part] : undefined), messages);
}

/** Erwarteter Anfang der deutschen Frage je Listenplatz: bricht, wenn jemand die Reihenfolge der Fragen ändert. */
const EXPECTED_DE: Record<string, string> = {
  "ext.faq.items.0.q": "Welche Technik passt zu feinem Haar",
  "ext.faq.items.1.q": "Sieht man, dass ich Extensions trage",
  "ext.faq.items.2.q": "Schaden Extensions",
  "ext.faq.items.3.q": "Kann ich Extensions selbst einsetzen",
  "ext.faq.items.4.q": "Wer setzt",
  "ext.faq.items.5.q": "Gibt es meinen Farbton",
  "ext.faq.items.6.q": "Wie viele Packungen",
  "ext.faq.items.7.q": "Warum kostet Echthaar mehr",
  "home.concerns.items.0.q": "Passt die Farbe",
  "home.concerns.items.4.q": "Wie schnell",
  "home.concerns.items.6.q": "Und wenn es nicht passt",
  "home.concerns.items.7.q": "Versenden Sie",
};

test("Fragen-Seite: jeder Schlüssel existiert in allen vier Sprachen, Listenplätze zeigen auf die erwartete Frage", () => {
  for (const group of FAQ_GROUPS) {
    for (const item of group.items) {
      for (const [lang, messages] of Object.entries(MESSAGES)) {
        for (const key of [item.q, item.a]) assert.equal(typeof lookup(messages, key), "string", `${lang}: ${key}`);
      }
      const expected = EXPECTED_DE[item.q];
      if (expected) assert.ok((lookup(de, item.q) as string).startsWith(expected), `${item.q}: „${lookup(de, item.q)}“`);
    }
    for (const messages of Object.values(MESSAGES)) assert.equal(typeof lookup(messages, `faqPage.groups.${group.id}`), "string", group.id);
  }
});

test("Fragen-Seite: 17 Fragen mit Preisfrage, 16 ohne; Preise aus dem Katalog", () => {
  const text = (key: string, values?: Record<string, string>) =>
    (lookup(de, key) as string).replace(/\{(\w+)\}/g, (_, name: string) => values?.[name] ?? `{${name}}`);
  const prices = priceRanges(new Set(), "de");
  assert.ok(prices, "Extensions, Topper und Perücken haben freie Stücke");
  const all = faqGroups({ prices, text, values: { carrier: "DHL", custom: "15–20", euShip: "15,00 €", euStock: "5–7", stock: "2–5" } }).flatMap((g) => g.items);
  assert.equal(all.length, 17);
  assert.ok(all.every((item) => !/\{\w+\}/.test(item.q + item.a)), "keine offenen Platzhalter");
  assert.equal(new Set(all.map((item) => item.q)).size, 17, "keine Frage doppelt");
  const withoutPrice = faqGroups({ prices: null, text, values: {} }).flatMap((g) => g.items);
  assert.equal(withoutPrice.length, 16);

  const topper = products.filter((p) => p.category === "topper" && !p.sold).map((p) => p.priceCents);
  const euro = (cents: number) => new Intl.NumberFormat("de-DE", { currency: "EUR", style: "currency" }).format(cents / 100);
  assert.equal(prices!.topperFrom.replace(/\s/g, " "), euro(Math.min(...topper)).replace(/\s/g, " "));
  // ein verkauftes Stück fällt aus der Spanne
  const cheapest = products.filter((p) => p.category === "topper" && !p.sold).sort((a, b) => a.priceCents - b.priceCents)[0];
  assert.notEqual(priceRanges(new Set([cheapest.slug]), "de")!.topperFrom, prices!.topperFrom);
});

test("Ratgeber: jedes Thema und jeder Begriff hat Texte in allen vier Sprachen, Antworten nennen den Begriff zuerst", () => {
  assert.equal(GUIDE_TOPICS.length, 13);
  for (const [lang, messages] of Object.entries(MESSAGES)) {
    for (const topic of GUIDE_TOPICS) {
      const { slug } = topic;
      const question = lookup(messages, `guide.topics.${slug}.question`);
      const answer = lookup(messages, `guide.topics.${slug}.answer`);
      assert.equal(typeof question, "string", `${lang}: ${slug}`);
      assert.equal(typeof answer, "string", `${lang}: ${slug}`);
      assert.ok((answer as string).length > 80, `${lang}: ${slug} zu kurz`);
      if (topic.categories?.length) {
        assert.equal(typeof lookup(messages, `guide.topics.${slug}.term`), "string", `${lang}: ${slug} term`);
        assert.ok(Array.isArray(lookup(messages, `guide.topics.${slug}.facts`)), `${lang}: ${slug} facts`);
        assert.ok(Array.isArray(lookup(messages, `guide.topics.${slug}.sections`)), `${lang}: ${slug} sections`);
        assert.ok(Array.isArray(lookup(messages, `guide.topics.${slug}.faqs`)), `${lang}: ${slug} faqs`);
      }
    }
    for (const { id } of GUIDE_TERMS) assert.equal(typeof lookup(messages, `guide.terms.${id}.text`), "string", `${lang}: ${id}`);
    assert.equal(typeof lookup(messages, "atelier.metaTitle"), "string", `${lang}: atelier.metaTitle`);
    assert.ok(Array.isArray(lookup(messages, "atelier.faqs")), `${lang}: atelier.faqs`);
  }
  // Deutsch: Der erste Satz der Antwort ist die Definition des Begriffs aus der Frage
  assert.match(de.guide.topics["genius-weft"].answer, /^Ein Genius Weft ist /);
  assert.match(de.guide.topics["double-drawn"].answer, /^Double Drawn heißt/);
});

test("Ratgeber, Atelier und Fragen: keine gesperrten Wörter (check:launch) und kein „unsichtbar“", () => {
  const texts = JSON.stringify([de.guide, de.faqPage, de.atelier]);
  for (const word of [/heil(t|en|ung)/i, /wächst nach/i, /gegen Haarausfall/i, /Therapie/i, /Krankenkass/i, /Kassenzuschuss/i, /unsichtbar/i, /niemand sieht/i]) {
    assert.doesNotMatch(texts, word);
  }
});
