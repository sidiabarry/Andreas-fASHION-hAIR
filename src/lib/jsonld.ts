/**
 * Strukturierte Daten (schema.org, JSON-LD) als reine Funktionen: keine Übersetzungsaufrufe, sichtbare Texte kommen
 * als Parameter aus der Seite. Nur Werte aus dem Repo (src/config, Katalog, Texte); was dort null ist, fehlt hier.
 * Keine Bewertungen (aggregateRating/review), kein priceValidUntil, kein VideoObject (docs/arbeitsnotizen/seo-aeo-2026-11-30/plan.md, Abschnitt 5).
 * Einbindung nur über src/components/JsonLd.tsx.
 */
import { company } from "../config/company";
import { DELIVERY_DAYS_IN_STOCK, EU_COUNTRIES, EU_DELIVERY_DAYS, EU_ONLINE_ORDERS, MADE_TO_ORDER_DAYS, ORDER_COUNTRIES, SHIPPING_ZONES, shippingCents } from "../config/shipping";
import type { Product, ProductText } from "../data/catalog";
import { unitInfo } from "../data/catalog";
import { LOCALE_TAGS, LOCALES } from "../i18n/locales";
import type { Locale } from "../i18n/locales";
import { siteUrl } from "./seo";

const DAY = ["", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const SCHEMA = "https://schema.org";

/** Name der Inhaberin, wie sie auf der Seite heißt („Andrea“); der amtliche Name steht in company.ownerFullName (Impressum, alternateName). */
export const FOUNDER_NAME = "Andrea Pereira Da Costa";
/** Schreibweise ohne Apostroph wie in der Domain (so wird der Name oft gesucht). */
export const FORMER_NAME = "Andreas Fashion Hair";
/** Gesetzliche Widerrufsfrist in Tagen ab Erhalt der Ware (Widerrufsbelehrung). */
export const WITHDRAWAL_DAYS = 14;

export const ids = {
  business: () => `${siteUrl()}/#business`,
  founder: () => `${siteUrl()}/#andreia`,
  website: () => `${siteUrl()}/#website`,
};

const money = (cents: number) => (cents / 100).toFixed(2);
const days = ([min, max]: [number, number]) => ({ "@type": "QuantitativeValue", maxValue: max, minValue: min, unitCode: "DAY" });
const region = (country: string) => ({ "@type": "DefinedRegion", addressCountry: country });

/** Unternehmen (Shop und Atelier vor Ort): auf der Startseite und der Kontaktseite. */
export function organizationJsonLd(input: { description: string; slogan: string; priceRange: string | null; aboutUrl: string }) {
  const base = siteUrl();
  return {
    "@context": SCHEMA,
    "@type": ["OnlineStore", "Store"],
    "@id": ids.business(),
    address: {
      "@type": "PostalAddress",
      addressCountry: company.address.countryCode,
      addressLocality: company.address.city,
      postalCode: company.address.postalCode,
      streetAddress: company.address.street,
    },
    alternateName: FORMER_NAME,
    areaServed: [
      { "@type": "City", name: "Iserlohn" },
      { "@type": "AdministrativeArea", name: "Märkischer Kreis" },
      { "@type": "City", name: "Hagen" },
      { "@type": "AdministrativeArea", name: "Sauerland" },
      { "@type": "AdministrativeArea", name: "Nordrhein-Westfalen" },
      ...ORDER_COUNTRIES.map((code) => ({ "@type": "Country", name: code })),
    ],
    contactPoint: {
      "@type": "ContactPoint",
      // Deutsch und Portugiesisch laut docs/ANDREA-GESCHICHTE.md (Rio de Janeiro, Deutsch als Zweitsprache)
      availableLanguage: ["de", "pt"],
      contactType: "customer service",
      email: company.email,
      telephone: company.phone,
    },
    currenciesAccepted: "EUR",
    description: input.description,
    email: company.email,
    founder: { "@type": "Person", "@id": ids.founder(), name: FOUNDER_NAME, url: input.aboutUrl },
    ...(company.geo
      ? { geo: { "@type": "GeoCoordinates", latitude: company.geo.latitude, longitude: company.geo.longitude } }
      : {}),
    // Echtes Foto der Inhaberin im Atelier; das Titelbild der Startseite ist ein KI-Symbolbild und zeigt nicht das Geschäft
    image: `${base}/assets/og/andreia.jpg`,
    knowsAbout: [
      "Echthaar-Extensions",
      "Haartopper",
      "Front-Lace-Perücken",
      "Pony-Haarteile",
      "Haarsysteme für Männer",
      "Maßanfertigung von Haarteilen",
      "Nano-Skin-Basis",
      "Double Drawn Echthaar",
    ],
    logo: `${base}/icon-512.png`,
    name: company.brandName,
    openingHoursSpecification: company.openingHours
      .filter((h) => h.opens && h.closes)
      .map((h) => ({ "@type": "OpeningHoursSpecification", closes: h.closes, dayOfWeek: h.days.map((d) => `${SCHEMA}/${DAY[d]}`), opens: h.opens })),
    ...(input.priceRange ? { priceRange: input.priceRange } : {}),
    // Nur Profile, keine Chat- oder Teilen-Links (WhatsApp, facebook.com/share/…)
    sameAs: Object.values(company.social).filter((url): url is string => Boolean(url) && !/w\.app|wa\.me|\/share\//.test(String(url))),
    slogan: input.slogan,
    telephone: company.phone,
    url: `${base}/`,
  };
}

/** Name der Website: nur auf den Startseiten, in allen Sprachen gleich. Kein SearchAction (Google zeigt das Suchfeld nicht mehr, die Seite hat keine Suche). */
export function websiteJsonLd() {
  return {
    "@context": SCHEMA,
    "@type": "WebSite",
    "@id": ids.website(),
    alternateName: [FORMER_NAME, new URL(siteUrl()).host],
    inLanguage: LOCALES.map((l) => LOCALE_TAGS[l]),
    name: company.brandName,
    publisher: { "@id": ids.business() },
    url: `${siteUrl()}/`,
  };
}

const RETURN_FEES = { customer: `${SCHEMA}/ReturnFeesCustomerResponsibility`, merchant: `${SCHEMA}/FreeReturn` } as const;

/** Rückgaberegel (gesetzliches Widerrufsrecht): Länder der Online-Bestellung, 14 Tage, per Post, Kosten laut company.returnCosts. */
export function returnPolicyJsonLd(locale: Locale) {
  return {
    "@type": "MerchantReturnPolicy",
    applicableCountry: ORDER_COUNTRIES,
    merchantReturnDays: WITHDRAWAL_DAYS,
    merchantReturnLink: `${siteUrl()}/${locale}/widerruf`,
    returnMethod: `${SCHEMA}/ReturnByMail`,
    returnPolicyCategory: `${SCHEMA}/MerchantReturnFiniteReturnWindow`,
    returnPolicyCountry: company.address.countryCode,
    ...(company.returnCosts ? { returnFees: RETURN_FEES[company.returnCosts] } : {}),
  };
}

/** Maßanfertigungen sind vom Widerruf ausgenommen (Widerrufsbelehrung). */
export function noReturnPolicyJsonLd() {
  return { "@type": "MerchantReturnPolicy", applicableCountry: ORDER_COUNTRIES, returnPolicyCategory: `${SCHEMA}/MerchantReturnNotPermitted` };
}

/** Kurzer Unternehmensknoten (gleiche @id), an den eine Regel gehängt wird. */
function businessStub() {
  return { "@context": SCHEMA, "@type": ["OnlineStore", "Store"], "@id": ids.business(), name: company.brandName, url: `${siteUrl()}/` };
}

/** Nur auf /widerruf: die Rückgaberegel des Unternehmens. */
export function returnPolicyPageJsonLd(locale: Locale) {
  return { ...businessStub(), hasMerchantReturnPolicy: returnPolicyJsonLd(locale) };
}

/**
 * Nur auf /versand-und-zahlung: Versandregeln des Unternehmens aus src/config/shipping.ts.
 * Lieferzeit: Die Seite verspricht nur Gesamtzeiten ab Lager (Deutschland 2 bis 5, übrige EU 7 bis 12 Werktage). Deshalb
 * steht die Gesamtzeit vollständig in transitTime, ohne handlingTime. Länder außerhalb der EU (Versand auf Anfrage) fehlen.
 */
export function shippingServiceJsonLd(input: { name: string }) {
  const de = SHIPPING_ZONES.de;
  const eu = SHIPPING_ZONES.eu;
  const conditions: object[] = [];
  const transitTime = { "@type": "ServicePeriod", duration: days(DELIVERY_DAYS_IN_STOCK) };
  if (de.priceCents !== null) {
    if (de.freeFromCents !== null) {
      conditions.push(
        {
          "@type": "ShippingConditions",
          orderValue: { "@type": "MonetaryAmount", currency: "EUR", maxValue: (de.freeFromCents - 1) / 100, minValue: 0 },
          shippingDestination: region("DE"),
          shippingRate: { "@type": "MonetaryAmount", currency: "EUR", value: de.priceCents / 100 },
          transitTime,
        },
        {
          "@type": "ShippingConditions",
          orderValue: { "@type": "MonetaryAmount", currency: "EUR", minValue: de.freeFromCents / 100 },
          shippingDestination: region("DE"),
          shippingRate: { "@type": "MonetaryAmount", currency: "EUR", value: 0 },
          transitTime,
        },
      );
    } else {
      conditions.push({ "@type": "ShippingConditions", shippingDestination: region("DE"), shippingRate: { "@type": "MonetaryAmount", currency: "EUR", value: de.priceCents / 100 }, transitTime });
    }
  }
  if (eu.priceCents !== null && EU_ONLINE_ORDERS) {
    conditions.push({
      "@type": "ShippingConditions",
      shippingDestination: EU_COUNTRIES.map(region),
      shippingRate: { "@type": "MonetaryAmount", currency: "EUR", value: eu.priceCents / 100 },
      transitTime: { "@type": "ServicePeriod", duration: days(EU_DELIVERY_DAYS) },
    });
  }
  return {
    ...businessStub(),
    hasShippingService: {
      "@type": "ShippingService",
      fulfillmentType: `${SCHEMA}/FulfillmentTypeDelivery`,
      name: input.name,
      shippingConditions: conditions,
    },
  };
}

/** Versand am Angebot: nur Deutschland, Preis für genau dieses Stück. Lager: 2–5 Tage Lieferzeit; Maßanfertigung: 15–20 Tage Fertigung. */
export function offerShippingJsonLd(product: Product) {
  const cents = shippingCents("DE", product.priceCents);
  if (cents === null) return null;
  return {
    "@type": "OfferShippingDetails",
    deliveryTime: {
      "@type": "ShippingDeliveryTime",
      ...(product.madeToOrder ? { handlingTime: days(MADE_TO_ORDER_DAYS) } : { transitTime: days(DELIVERY_DAYS_IN_STOCK) }),
    },
    shippingDestination: region("DE"),
    shippingRate: { "@type": "MonetaryAmount", currency: "EUR", value: money(cents) },
  };
}

/**
 * Wert einer Merkmalszeile in der Sprache der Seite: sucht die deutsche Zeile mit `prefix` („Farbe: “) und nimmt die
 * übersetzte Zeile an derselben Stelle, Teil hinter „: “. Bei abweichender Länge der Listen undefined.
 */
export function specValue(deSpecs: string[], localSpecs: string[], prefix: string): string | undefined {
  if (deSpecs.length !== localSpecs.length) return undefined;
  const index = deSpecs.findIndex((line) => line.startsWith(prefix));
  if (index < 0) return undefined;
  const line = localSpecs[index];
  const cut = line.indexOf(": ");
  const value = cut >= 0 ? line.slice(cut + 2).trim() : "";
  return value || undefined;
}

export type ProductLabels = { category: string; hair: string; length: string; base: string; texture: string };

/** Produktdaten für Händlereinträge: Preis, Verfügbarkeit, Versand, Rückgabe, Grundpreis und Merkmale aus dem Katalog. */
export function productJsonLd(input: { product: Product; text: ProductText; locale: Locale; images: string[]; isSold: boolean; labels: ProductLabels }) {
  const { product, text, locale, isSold, labels } = input;
  const base = siteUrl();
  const url = `${base}/${locale}/produkt/${product.slug}`;
  const unit = unitInfo(product);
  const color = specValue(product.specs, text.specs, "Farbe: ");
  const texture = specValue(product.specs, text.specs, "Struktur: ");
  const cm = Number.parseInt(product.length, 10);
  const properties = [
    ...(cm > 0 ? [{ "@type": "PropertyValue", name: labels.length, unitCode: "CMT", value: cm }] : []),
    ...(texture ? [{ "@type": "PropertyValue", name: labels.texture, value: texture }] : []),
    ...(product.base ? [{ "@type": "PropertyValue", name: labels.base, value: `${product.base} cm` }] : []),
  ];
  // Nur bestätigter Bestand heißt „auf Lager“; ungeprüfte Einzelstücke sind „begrenzt verfügbar“. Maßanfertigung: BackOrder
  // (Google: PreOrder nur für noch nicht erschienene Ware; einen eigenen Wert für Maßanfertigung gibt es nicht).
  const availability = isSold ? "SoldOut" : product.madeToOrder ? "BackOrder" : product.availability === "in_stock" ? "InStock" : "LimitedAvailability";
  const shipping = isSold ? null : offerShippingJsonLd(product);
  const price = money(product.priceCents);
  return {
    "@context": SCHEMA,
    "@type": "Product",
    "@id": `${url}#product`,
    brand: { "@type": "Brand", name: company.brandName },
    category: labels.category,
    ...(color ? { color } : {}),
    description: text.description,
    image: input.images.map((src) => (src.startsWith("http") ? src : `${base}${src}`)),
    ...(product.category !== "pflege" ? { material: labels.hair } : {}),
    name: `${text.name}, ${text.subtitle}`,
    offers: {
      "@type": "Offer",
      availability: `${SCHEMA}/${availability}`,
      hasMerchantReturnPolicy: product.madeToOrder ? noReturnPolicyJsonLd() : returnPolicyJsonLd(locale),
      itemCondition: `${SCHEMA}/NewCondition`,
      price,
      priceCurrency: "EUR",
      ...(unit?.baseCents
        ? {
            priceSpecification: {
              "@type": "UnitPriceSpecification",
              price,
              priceCurrency: "EUR",
              referenceQuantity: {
                "@type": "QuantitativeValue",
                unitCode: "GRM",
                value: unit.grams,
                valueReference: { "@type": "QuantitativeValue", unitCode: "KGM", value: 1 },
              },
            },
          }
        : {}),
      seller: { "@type": "Organization", "@id": ids.business(), name: company.brandName },
      ...(shipping ? { shippingDetails: shipping } : {}),
      url,
    },
    ...(properties.length ? { additionalProperty: properties } : {}),
    sku: String(product.id),
    ...(unit ? { weight: { "@type": "QuantitativeValue", unitCode: "GRM", value: unit.grams } } : {}),
  };
}

/** Fragen und Antworten, wörtlich wie sichtbar auf der Seite. */
export function faqJsonLd(items: { q: string; a: string }[]) {
  return {
    "@context": SCHEMA,
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({ "@type": "Question", acceptedAnswer: { "@type": "Answer", text: item.a }, name: item.q })),
  };
}

/** „Über Andrea“: Seite und Person. Keine Angaben mit Gesundheitsbezug, kein Foto (Bilder der Seite sind Symbolbilder). */
export function aboutPageJsonLd(input: { locale: Locale; url: string; name: string; description: string; jobTitle: string; image?: string | null }) {
  return {
    "@context": SCHEMA,
    "@type": "AboutPage",
    "@id": `${input.url}#webpage`,
    about: { "@id": ids.business() },
    description: input.description,
    inLanguage: LOCALE_TAGS[input.locale],
    isPartOf: { "@id": ids.website() },
    mainEntity: {
      "@type": "Person",
      "@id": ids.founder(),
      ...(company.ownerFullName && company.ownerFullName !== FOUNDER_NAME ? { alternateName: company.ownerFullName } : {}),
      ...(input.image ? { image: { "@type": "ImageObject", contentUrl: input.image, url: input.image } } : {}),
      jobTitle: input.jobTitle,
      knowsLanguage: ["pt-BR", "de"],
      name: FOUNDER_NAME,
      url: input.url,
      worksFor: { "@id": ids.business() },
    },
    name: input.name,
    url: input.url,
  };
}

/** Herausgeber der Ratgebertexte: das Unternehmen. */
function businessRef() {
  return { "@type": "Organization", "@id": ids.business(), name: company.brandName, url: `${siteUrl()}/` };
}

/** Sprungziel der Begriffsliste auf der Ratgeber-Übersicht (DefinedTermSet). */
export const guideTermSetId = (locale: Locale) => `${siteUrl()}/${locale}/ratgeber#begriffe`;

/**
 * Ratgeber-Thema: Artikel über genau einen Begriff. `description` ist der erste Satz der Antwort, der Begriff trägt die
 * ganze Antwort. Datum = sichtbares Datum unter dem Text (src/data/guide.ts).
 */
export function guideArticleJsonLd(input: {
  locale: Locale;
  url: string;
  headline: string;
  answer: string;
  term: string;
  published: string;
  modified: string;
  image?: string;
}) {
  const first = input.answer.split(/(?<=[.!?])\s+/)[0];
  return {
    "@context": SCHEMA,
    "@type": "Article",
    "@id": `${input.url}#article`,
    about: {
      "@type": "DefinedTerm",
      "@id": `${input.url}#term`,
      description: input.answer,
      inDefinedTermSet: guideTermSetId(input.locale),
      name: input.term,
      url: input.url,
    },
    // Verfasserin: Andrea (Freigabe als Autorin am 2.12.2026); dieselbe Person wie auf „Über Andrea“ (@id)
    author: { "@type": "Person", "@id": ids.founder(), name: FOUNDER_NAME, url: `${siteUrl()}/${input.locale}/ueber-andrea` },
    dateModified: input.modified,
    datePublished: input.published,
    description: first,
    headline: input.headline,
    ...(input.image ? { image: `${siteUrl()}${input.image}` } : {}),
    inLanguage: LOCALE_TAGS[input.locale],
    isPartOf: { "@id": ids.website() },
    mainEntityOfPage: input.url,
    publisher: businessRef(),
  };
}

/** Ratgeber-Übersicht: alle Begriffe (Techniken mit eigener Seite und das Glossar) als eine Begriffsmenge. */
export function guideTermSetJsonLd(input: { locale: Locale; name: string; terms: { name: string; description: string; url: string }[] }) {
  const id = guideTermSetId(input.locale);
  return {
    "@context": SCHEMA,
    "@type": "DefinedTermSet",
    "@id": id,
    hasDefinedTerm: input.terms.map((term) => ({ "@type": "DefinedTerm", description: term.description, inDefinedTermSet: id, name: term.name, url: term.url })),
    inLanguage: LOCALE_TAGS[input.locale],
    name: input.name,
    publisher: businessRef(),
    url: id.replace(/#.*$/, ""),
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  const base = siteUrl();
  return {
    "@context": SCHEMA,
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({ "@type": "ListItem", item: `${base}${item.path}`, name: item.name, position: index + 1 })),
  };
}

/** Kollektion und Kategorieseiten: CollectionPage + ItemList der sichtbaren Stücke. */
export function collectionPageJsonLd(input: {
  locale: Locale;
  url: string;
  name: string;
  description: string;
  items: { name: string; url: string }[];
}) {
  return {
    "@context": SCHEMA,
    "@type": "CollectionPage",
    "@id": `${input.url}#collection`,
    about: { "@id": ids.business() },
    description: input.description,
    inLanguage: LOCALE_TAGS[input.locale],
    isPartOf: { "@id": ids.website() },
    mainEntity: {
      "@type": "ItemList",
      itemListElement: input.items.map((item, index) => ({
        "@type": "ListItem",
        name: item.name,
        position: index + 1,
        url: item.url,
      })),
      numberOfItems: input.items.length,
    },
    name: input.name,
    url: input.url,
  };
}

/** Maßanfertigung: Service-Knoten verknüpft mit dem Atelier (#business). */
export function customServiceJsonLd(input: { locale: Locale; url: string; name: string; description: string; serviceType: string }) {
  return {
    "@context": SCHEMA,
    "@type": "Service",
    "@id": `${input.url}#service`,
    areaServed: [
      { "@type": "City", name: "Iserlohn" },
      { "@type": "AdministrativeArea", name: "Märkischer Kreis" },
      { "@type": "City", name: "Hagen" },
      { "@type": "AdministrativeArea", name: "Sauerland" },
      { "@type": "Country", name: "DE" },
    ],
    description: input.description,
    inLanguage: LOCALE_TAGS[input.locale],
    name: input.name,
    provider: { "@id": ids.business() },
    serviceType: input.serviceType,
    url: input.url,
  };
}

/** Anfrage-/Beratungsseite: ContactPage verknüpft mit #business. */
export function contactPageJsonLd(input: { locale: Locale; url: string; name: string; description: string }) {
  return {
    "@context": SCHEMA,
    "@type": "ContactPage",
    "@id": `${input.url}#webpage`,
    description: input.description,
    inLanguage: LOCALE_TAGS[input.locale],
    isPartOf: { "@id": ids.website() },
    mainEntity: { "@id": ids.business() },
    name: input.name,
    url: input.url,
  };
}
