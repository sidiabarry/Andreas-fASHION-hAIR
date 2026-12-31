import assert from "node:assert/strict";
import { test } from "node:test";

import { company } from "@/config/company";
import { EU_COUNTRIES, EU_DELIVERY_DAYS, EU_ONLINE_ORDERS, ORDER_COUNTRIES } from "@/config/shipping";
import { getProductById, productText, unitInfo } from "@/data/catalog";
import { GUIDE_PUBLISHED, GUIDE_UPDATED } from "@/data/guide";
import type { Locale } from "@/i18n/locales";
import {
  collectionPageJsonLd,
  contactPageJsonLd,
  customServiceJsonLd,
  faqJsonLd,
  guideArticleJsonLd,
  guideTermSetId,
  guideTermSetJsonLd,
  ids,
  organizationJsonLd,
  productJsonLd,
  returnPolicyPageJsonLd,
  shippingServiceJsonLd,
  specValue,
  websiteJsonLd,
} from "@/lib/jsonld";

// Ausgabe wie im Browser gelesen: beliebig tief verschachteltes JSON
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Json = any;

const LABELS = { base: "Basis", category: "Kategorie", hair: "Echthaar", length: "Haarlänge", texture: "Struktur" };

function product(id: number, locale: Locale = "de", isSold = false): Json {
  const p = getProductById(id)!;
  return productJsonLd({ images: [p.image], isSold, labels: LABELS, locale, product: p, text: productText(p, locale) });
}

/** Kein Feld darf null, undefined oder leer sein: Google meldet sonst ungültige Werte. */
function assertClean(value: unknown, path = "$") {
  assert.notEqual(value, null, path);
  assert.notEqual(value, undefined, path);
  if (typeof value === "string") assert.ok(value.trim().length > 0, `${path} leer`);
  if (Array.isArray(value)) value.forEach((v, i) => assertClean(v, `${path}[${i}]`));
  else if (value && typeof value === "object") for (const [k, v] of Object.entries(value)) assertClean(v, `${path}.${k}`);
}

/** Wie im Browser: was JsonLd.tsx ausgibt, muss sich wieder einlesen lassen. */
const roundtrip = <T,>(data: T): T => JSON.parse(JSON.stringify(data)) as T;

test("Produkt: Pflichtfelder, Verkäufer verweist auf das Unternehmen, keine leeren Werte", () => {
  assert.ok(ids.business().endsWith("/#business"));
  for (const id of [431, 432, 414, 238, 206]) {
    for (const locale of ["de", "en", "es", "pt"] as const) {
      const data = roundtrip(product(id, locale, id === 206));
      assertClean(data, `${id}/${locale}`);
      assert.equal(data["@type"], "Product");
      assert.ok(data.name && data.description && data.image.length, `${id}/${locale}`);
      assert.match(data.image[0], /^https?:\/\//);
      assert.equal(data.offers.priceCurrency, "EUR");
      assert.match(data.offers.price, /^\d+\.\d{2}$/);
      assert.equal(data.offers.seller["@id"], ids.business());
      assert.equal(data.offers.url, data["@id"].replace(/#product$/, ""));
      assert.ok(!("aggregateRating" in data) && !("review" in data), "keine Bewertungen");
    }
  }
});

test("Produkt: Verfügbarkeit, Versand und Rückgabe je Fall", () => {
  const stock = product(431);
  assert.equal(stock.offers.availability, "https://schema.org/InStock");
  assert.equal(stock.offers.hasMerchantReturnPolicy.merchantReturnDays, 14);
  assert.equal(stock.offers.shippingDetails?.deliveryTime.transitTime?.minValue, 2);

  assert.equal(product(414).offers.availability, "https://schema.org/LimitedAvailability");

  const custom = product(238);
  assert.equal(custom.offers.availability, "https://schema.org/BackOrder");
  assert.equal(custom.offers.hasMerchantReturnPolicy.returnPolicyCategory, "https://schema.org/MerchantReturnNotPermitted");
  assert.ok(custom.offers.shippingDetails?.deliveryTime.handlingTime, "Maßanfertigung: Fertigungszeit");
  assert.ok(!custom.offers.shippingDetails?.deliveryTime.transitTime);

  const sold = product(206, "de", true);
  assert.equal(sold.offers.availability, "https://schema.org/SoldOut");
  assert.ok(!sold.offers.shippingDetails, "verkauft: kein Versandangebot");

  // Versandpreis am Angebot: unter 150 € 6 €, ab 150 € frei (Deutschland)
  assert.equal(product(432).offers.shippingDetails?.shippingRate.value, "6.00");
  assert.equal(stock.offers.shippingDetails?.shippingRate.value, "0.00");
});

test("Produkt: Grundpreis nur bei Packungen mit Gewicht", () => {
  for (const id of [431, 432, 414, 238]) {
    const info = unitInfo(getProductById(id)!);
    const spec = product(id).offers.priceSpecification;
    if (info?.baseCents) {
      assert.equal(spec?.["@type"], "UnitPriceSpecification", String(id));
      assert.equal(spec?.referenceQuantity.value, info.grams);
      assert.equal(spec?.referenceQuantity.valueReference.unitCode, "KGM");
    } else assert.equal(spec, undefined, String(id));
  }
  assert.ok(product(431).offers.priceSpecification, "431 ist eine Packung mit Gewicht");
  assert.equal(product(414).offers.priceSpecification, undefined);
});

test("Produkt: Farbe in der Sprache der Seite", () => {
  const p = getProductById(414)!;
  const de = product(414, "de").color;
  assert.equal(de, "Blond mit Reflexen und dunklem Goldblond");
  for (const locale of ["en", "es", "pt"] as const) {
    const color = product(414, locale).color;
    assert.equal(color, specValue(p.specs, productText(p, locale).specs, "Farbe: "), locale);
    assert.notEqual(color, de, `${locale}: nicht deutsch`);
  }
  assert.equal(specValue(["Farbe: Blond"], ["Colour: Blonde", "zu viel"], "Farbe: "), undefined, "Listen ungleich lang");
});

test("Unternehmen und Website: feste @id, keine Chat-Links in sameAs", () => {
  const org = roundtrip(organizationJsonLd({ aboutUrl: "https://example.org/de/ueber-andrea", description: "Text", priceRange: "54–590 €", slogan: "Claim" }));
  assertClean(org);
  assert.equal(org["@id"], ids.business());
  assert.deepEqual(org["@type"], ["OnlineStore", "Store"]);
  for (const url of (org.sameAs ?? []) as string[]) assert.doesNotMatch(url, /wa\.me|w\.app|\/share\//);
  assert.ok(!("priceRange" in organizationJsonLd({ aboutUrl: "x", description: "Text", priceRange: null, slogan: "Claim" })));
  const site = roundtrip(websiteJsonLd());
  assertClean(site);
  assert.equal(site["@id"], ids.website());
});

test("Rückgabe: alle online bestellbaren Länder, 14 Tage, Link auf die Widerrufsseite der Sprache", () => {
  const data = roundtrip(returnPolicyPageJsonLd("pt"));
  assertClean(data);
  const policy = data.hasMerchantReturnPolicy;
  assert.equal(policy.applicableCountry.length, EU_ONLINE_ORDERS ? 27 : 1);
  assert.deepEqual([...policy.applicableCountry].sort(), [...ORDER_COUNTRIES].sort());
  assert.equal(policy.merchantReturnDays, 14);
  assert.match(policy.merchantReturnLink, /\/pt\/widerruf$/);
  assert.equal(policy.returnPolicyCountry, company.address.countryCode);
});

test("Versand: Deutschland zwei Stufen (bis 149,99 € → 6 €, ab 150 € frei), EU 26 Länder zu 15 €", () => {
  const data = roundtrip(shippingServiceJsonLd({ name: "Versand" }));
  assertClean(data);
  const conditions = data.hasShippingService.shippingConditions as Json[];
  assert.equal(conditions.length, EU_ONLINE_ORDERS ? 3 : 2);
  const [low, free, eu] = conditions;
  assert.deepEqual([low.orderValue.minValue, low.orderValue.maxValue, low.shippingRate.value], [0, 149.99, 6]);
  assert.deepEqual([free.orderValue.minValue, free.shippingRate.value], [150, 0]);
  assert.equal(low.shippingDestination.addressCountry, "DE");
  if (!EU_ONLINE_ORDERS) return assert.equal(eu, undefined, "EU nicht online bestellbar: keine Versandbedingung");
  assert.equal(eu.shippingDestination.length, EU_COUNTRIES.length);
  assert.equal(eu.shippingDestination.length, 26);
  assert.equal(eu.shippingRate.value, 15);
  assert.deepEqual([eu.transitTime.duration.minValue, eu.transitTime.duration.maxValue], [...EU_DELIVERY_DAYS], "EU: bestätigte Gesamtlieferzeit");
});

test("FAQ: Fragen und Antworten unverändert übernommen", () => {
  const data = faqJsonLd([{ a: "Antwort.", q: "Frage?" }]);
  assert.equal(data.mainEntity[0].name, "Frage?");
  assert.equal(data.mainEntity[0].acceptedAnswer.text, "Antwort.");
});

test("Ratgeber: Artikel mit Datum wie sichtbar, Beschreibung = erster Satz, Begriff in der Begriffsmenge", () => {
  const answer = "Ein Genius Weft ist eine flache Tresse. Zweiter Satz.";
  const data = roundtrip(
    guideArticleJsonLd({ answer, headline: "Was ist ein Genius Weft?", locale: "de", modified: GUIDE_UPDATED, published: GUIDE_PUBLISHED, term: "Genius Weft", url: "https://example.org/de/ratgeber/genius-weft" }),
  );
  assertClean(data);
  assert.equal(data.dateModified, GUIDE_UPDATED);
  assert.equal(data.description, "Ein Genius Weft ist eine flache Tresse.");
  assert.equal(data.about.description, answer);
  assert.equal(data.about.inDefinedTermSet, guideTermSetId("de"));
  assert.equal(data.author["@id"], ids.founder());
  assert.equal(data.author["@type"], "Person");
  assert.equal(data.publisher["@id"], ids.business());
  assert.ok(!("image" in data), "ohne Tafel kein Bild");
  const set = roundtrip(guideTermSetJsonLd({ locale: "pt", name: "Guia", terms: [{ description: "Texto.", name: "Topper", url: "https://example.org/pt/ratgeber#topper" }] }));
  assertClean(set);
  assert.equal(set["@id"], guideTermSetId("pt"));
  assert.equal(set.hasDefinedTerm[0].inDefinedTermSet, set["@id"]);
});

test("Local/Entity-SEO: GeoCoordinates, areaServed, knowsAbout sowie CollectionPage, Service und ContactPage", () => {
  const org = roundtrip(organizationJsonLd({ aboutUrl: "https://example.org/de/ueber-andrea", description: "Text", priceRange: "54–590 €", slogan: "Claim" }));
  assertClean(org);
  assert.equal(org.geo?.["@type"], "GeoCoordinates");
  assert.ok(typeof org.geo?.latitude === "number" && typeof org.geo?.longitude === "number");
  assert.ok(Array.isArray(org.areaServed) && org.areaServed.length >= 6);
  assert.ok(Array.isArray(org.knowsAbout) && org.knowsAbout.includes("Haartopper"));

  const col = roundtrip(
    collectionPageJsonLd({
      description: "Alle Stücke.",
      items: [{ name: "Topper", url: "https://example.org/de/produkt/topper" }],
      locale: "de",
      name: "Kollektion",
      url: "https://example.org/de/kollektion",
    }),
  );
  assertClean(col);
  assert.equal(col["@type"], "CollectionPage");
  assert.equal(col.mainEntity.numberOfItems, 1);

  const svc = roundtrip(
    customServiceJsonLd({
      description: "Nach Maß.",
      locale: "de",
      name: "Maßanfertigung",
      serviceType: "Maßanfertigung",
      url: "https://example.org/de/massanfertigung",
    }),
  );
  assertClean(svc);
  assert.equal(svc["@type"], "Service");
  assert.equal(svc.provider["@id"], ids.business());

  const contact = roundtrip(contactPageJsonLd({ description: "Anfrage.", locale: "de", name: "Anfrage", url: "https://example.org/de/anfrage" }));
  assertClean(contact);
  assert.equal(contact["@type"], "ContactPage");
  assert.equal(contact.mainEntity["@id"], ids.business());
});
