import { company } from "@/config/company";
import { deliveryParams, EU_COUNTRIES, EU_DELIVERY_DAYS, EU_ONLINE_ORDERS, SHIPPING_ZONES } from "@/config/shipping";
import { products, VISIBLE_CATEGORY_IDS } from "@/data/catalog";
import type { CategoryId } from "@/data/catalog";
import { faqGroups, GUIDE_TERMS, GUIDE_TOPICS, guidePriceValues, interpolateGuide, priceRanges } from "@/data/guide";
import { LOCALE_NAMES, LOCALES } from "@/i18n/locales";
import { METHOD_IDS } from "@/lib/collection";
import { formatPrice } from "@/lib/money";
import de from "@/messages/de.json";

/** Ein Eintrag im Abschnitt „Ratgeber“ (Pfad ohne Sprache, Frage, Antwortsatz). */
export type LlmsGuideEntry = { path: string; question: string; answer: string };

const PAYMENT_NAMES: Record<string, string> = { paypal: "PayPal", ueberweisung: "Überweisung" };

function lookupDe(key: string): string {
  const value = key.split(".").reduce<unknown>((node, part) => (node && typeof node === "object" ? (node as Record<string, unknown>)[part] : undefined), de);
  return typeof value === "string" ? value : key;
}

/** Ratgeber: Übersicht und je Thema die Frage mit dem ersten Satz der Antwort (mit aufgelösten Preisen). */
export function llmsGuideEntries(sold: ReadonlySet<string>): LlmsGuideEntry[] {
  const values = guidePriceValues(sold, "de");
  const topics = de.guide.topics as Record<string, { question: string; answer: string }>;
  return [
    { answer: de.guide.metaDescription, path: "/ratgeber", question: de.guide.title },
    ...GUIDE_TOPICS.map(({ slug }) => {
      const resolved = interpolateGuide(topics[slug].answer, values);
      return {
        answer: resolved.split(/(?<=[.!?])\s+/)[0],
        path: `/ratgeber/${slug}`,
        question: topics[slug].question,
      };
    }),
  ];
}

/**
 * Inhalt von /llms.txt (Vorschlag llmstxt.org: H1, Zitat, Abschnitte mit Linklisten). Alle Zahlen kommen aus dem
 * Katalog und aus src/config, alle Links sind absolut auf die Hauptadresse. Google liest die Datei nicht; sie ist
 * eine kleine Lesehilfe für Agenten, die sie ausdrücklich abrufen.
 */
export function llmsText(input: { base: string; sold: ReadonlySet<string>; guide?: LlmsGuideEntry[]; faqPath?: string }): string {
  const { base } = input;
  const url = (path: string) => `${base}/de${path}`;
  const price = (cents: number) => formatPrice(cents, "de");
  const delivery = deliveryParams();
  const deZone = SHIPPING_ZONES.de;
  const eu = SHIPPING_ZONES.eu;
  const open = (id: CategoryId) => products.filter((p) => p.category === id && !p.sold && !input.sold.has(p.slug));
  const owner = de.about.lead.match(/Andrea Pereira Da Costa/)?.[0] ?? company.ownerFullName ?? company.brandName;
  const languages = LOCALES.map((l) => LOCALE_NAMES[l]).join(", ");

  const lines: string[] = [];
  lines.push(`# ${company.brandName}`, "");
  lines.push(
    `> HaarManufaktur in ${company.address.city} (${company.address.country}): Echthaar-Extensions in ${METHOD_IDS.length} Techniken, Topper, Front-Lace-Perücken, Pony-Haarteile und Haarsysteme für Männer. Handgefertigt von ${owner}. Jedes Haarteil gibt es einmal, Extensions in Packungen. Sprachen: ${languages} (Deutsch ist rechtlich maßgeblich).`,
    "",
  );

  lines.push("## Sortiment");
  lines.push(`- [${de.footer.extensionsHub}](${url("/extensions")})`);
  for (const id of VISIBLE_CATEGORY_IDS) {
    const list = open(id);
    const label = de.categories[id].label;
    const href = url(`/kollektion?kategorie=${id}`);
    if (!list.length) {
      lines.push(`- [${label}](${href}): derzeit kein freies Stück, auf Anfrage nach Maß`);
      continue;
    }
    const cents = list.map((p) => p.priceCents);
    const unit = id === "extensions" ? (list.length === 1 ? "Packung" : "Packungen") : list.length === 1 ? "Stück" : "Stücke";
    const range = Math.min(...cents) === Math.max(...cents) ? price(cents[0]) : `${price(Math.min(...cents))} bis ${price(Math.max(...cents))}`;
    lines.push(`- [${label}](${href}): ${list.length} ${unit}, ${range}`);
  }
  lines.push(`- [${de.footer.custom}](${url("/massanfertigung")}): Fertigung in ${delivery.mFrom} bis ${delivery.mTo} Werktagen`, "");

  if (input.guide?.length || input.faqPath) {
    lines.push("## Ratgeber");
    for (const entry of input.guide ?? []) lines.push(`- [${entry.question}](${url(entry.path)}): ${entry.answer}`);
    if (input.faqPath) lines.push(`- [${de.footer.faq}](${url(input.faqPath)})`);
    lines.push("");
  }

  const shipping = [
    deZone.priceCents !== null ? `Deutschland ${price(deZone.priceCents)}${deZone.freeFromCents !== null ? `, ab ${price(deZone.freeFromCents)} Warenwert kostenlos` : ""}` : null,
    eu.priceCents !== null ? `übrige EU (${EU_COUNTRIES.length} Länder) ${price(eu.priceCents)}${EU_ONLINE_ORDERS ? `, lagernde Stücke in ${EU_DELIVERY_DAYS[0]} bis ${EU_DELIVERY_DAYS[1]} Werktagen` : " (Bestellung über Anfrage, Online-Kasse derzeit nur Deutschland)"}` : null,
    "andere Länder auf Anfrage",
    company.shippingCarrier ? `Versand mit ${company.shippingCarrier}` : null,
    `ab Lager ${delivery.from} bis ${delivery.to} Werktage`,
    `Maßanfertigung ${delivery.mFrom} bis ${delivery.mTo} Werktage`,
  ].filter(Boolean);
  const payment = company.paymentMethods.map((m) => PAYMENT_NAMES[m] ?? m);
  lines.push("## Bestellen");
  lines.push(`- [${de.footer.shipping}](${url("/versand-und-zahlung")}): ${shipping.join("; ")}`);
  lines.push(`- [${de.footer.withdrawal}](${url("/widerruf")}): ${de.home.concerns.items[6].a}`);
  if (payment.length) {
    lines.push(
      `- Bezahlung: ${payment.join(" oder ")}, gleich nach der Bestellung oder erst nach der persönlichen Bestätigung; abgebucht wird nichts automatisch.${company.smallBusiness ? " Kleinunternehmerin nach § 19 UStG, es wird keine Umsatzsteuer berechnet." : ""}`,
    );
  }
  lines.push("");

  lines.push("## Kontakt");
  lines.push(`- [${de.footer.atelierIserlohn}](${url("/atelier-iserlohn")}): ${de.atelier.metaDescription}`);
  lines.push(
    `- [${de.nav.contact}](${url("/kontakt")}): ${company.address.street}, ${company.address.postalCode} ${company.address.city}, ${company.phone}, ${company.email}`,
  );
  lines.push(`- [${de.nav.about}](${url("/ueber-andrea")})`);
  lines.push(`- [${de.nav.consultation}](${url("/anfrage")})`, "");

  lines.push("## Volltext für Agenten");
  lines.push(`- [Vollständige Wissensdatei (llms-full.txt)](${base}/llms-full.txt)`, "");

  lines.push("## Andere Sprachen");
  lines.push(
    `- ${LOCALES.filter((l) => l !== "de")
      .map((l) => `[${LOCALE_NAMES[l]}](${base}/${l})`)
      .join(" · ")}`,
  );
  return `${lines.join("\n")}\n`;
}

/**
 * Ausführliche Fassung (/llms-full.txt): vollständiger Katalog, Atelier-Standort Iserlohn, alle 13 Ratgeber,
 * Glossar und alle 17 häufigen Fragen auf Basis von src/config, src/data und src/messages/de.json.
 */
export function llmsFullText(input: { base: string; sold: ReadonlySet<string> }): string {
  const { base, sold } = input;
  const url = (path: string) => `${base}/de${path}`;
  const price = (cents: number) => formatPrice(cents, "de");
  const delivery = deliveryParams();
  const guideValues = guidePriceValues(sold, "de");
  const deZone = SHIPPING_ZONES.de;
  const eu = SHIPPING_ZONES.eu;

  const lines: string[] = [];
  lines.push(`# ${company.brandName} – Vollständige Übersicht`, "");
  lines.push(`> ${de.footer.claim} Reiner Privatverkauf direkt aus der HaarManufaktur in ${company.address.city}.`, "");

  lines.push("## Unternehmen & Atelier Iserlohn");
  lines.push(`- Inhaberin: ${company.ownerFullName ?? "Andrea Pereira Da Costa"}`);
  lines.push(`- Adresse: ${company.address.street}, ${company.address.postalCode} ${company.address.city}, ${company.address.country}`);
  if (company.geo) lines.push(`- Koordinaten: ${company.geo.latitude}, ${company.geo.longitude}`);
  lines.push(`- Telefon & WhatsApp: ${company.phone}`);
  lines.push(`- E-Mail: ${company.email}`);
  lines.push(`- Atelier-Seite: ${url("/atelier-iserlohn")}`);
  for (const row of de.atelier.facts) lines.push(`- ${row.label}: ${row.value}`);
  lines.push("");
  lines.push(de.atelier.regionText, "");
  for (const faq of de.atelier.faqs) {
    lines.push(`### ${faq.q}`, faq.a, "");
  }

  lines.push("## Verfügbarer Katalog (tagesaktuell)");
  for (const id of VISIBLE_CATEGORY_IDS) {
    const label = de.categories[id].label;
    const list = products.filter((p) => p.category === id && !p.sold && !sold.has(p.slug));
    lines.push(`### ${label} (${list.length} verfügbar)`);
    if (!list.length) {
      lines.push(`Derzeit kein freies Stück im Shop – auf Anfrage als Maßanfertigung (${url("/massanfertigung")}).`, "");
      continue;
    }
    for (const item of list) {
      const details = [
        price(item.priceCents),
        item.length ? `Länge ${item.length}` : null,
        item.base ? `Basis ${item.base} cm` : null,
        item.madeToOrder ? `Maßanfertigung (${delivery.mFrom}–${delivery.mTo} Werktage)` : "ab Lager",
      ].filter(Boolean);
      lines.push(`- [${item.name} – ${item.subtitle}](${url(`/produkt/${item.slug}`)}): ${details.join(" · ")}`);
    }
    lines.push("");
  }

  lines.push("## Ratgeber (13 Themen)");
  const topics = de.guide.topics as Record<
    string,
    {
      question: string;
      answer: string;
      facts?: { label: string; value: string }[];
      sections?: { title: string; text: string }[];
      faqs?: { q: string; a: string }[];
    }
  >;
  for (const topic of GUIDE_TOPICS) {
    const data = topics[topic.slug];
    lines.push(`### ${data.question}`);
    lines.push(`Quelle: ${url(`/ratgeber/${topic.slug}`)}`, "");
    lines.push(interpolateGuide(data.answer, guideValues), "");
    if (data.facts?.length) {
      for (const row of data.facts) lines.push(`- ${row.label}: ${interpolateGuide(row.value, guideValues)}`);
      lines.push("");
    }
    if (data.sections?.length) {
      for (const section of data.sections) {
        lines.push(`#### ${section.title}`, interpolateGuide(section.text, guideValues), "");
      }
    }
    if (data.faqs?.length) {
      for (const faq of data.faqs) {
        lines.push(`- **${interpolateGuide(faq.q, guideValues)}** ${interpolateGuide(faq.a, guideValues)}`);
      }
      lines.push("");
    }
  }

  lines.push("## Glossar");
  const terms = de.guide.terms as Record<string, { term: string; text: string }>;
  for (const { id } of GUIDE_TERMS) {
    const term = terms[id];
    lines.push(`- **${term.term}:** ${interpolateGuide(term.text, guideValues)}`);
  }
  lines.push("");

  lines.push("## Häufige Fragen");
  const homeFaqValues = {
    carrier: company.shippingCarrier ?? "DHL",
    custom: `${delivery.mFrom}–${delivery.mTo}`,
    euShip: eu.priceCents !== null ? price(eu.priceCents) : "",
    euStock: `${EU_DELIVERY_DAYS[0]}–${EU_DELIVERY_DAYS[1]}`,
    stock: `${delivery.from}–${delivery.to}`,
  };
  const groups = faqGroups({
    prices: priceRanges(sold, "de"),
    text: (key, values) => interpolateGuide(lookupDe(key), values ?? {}),
    values: homeFaqValues,
  });
  for (const group of groups) {
    lines.push(`### ${de.faqPage.groups[group.id]}`);
    for (const item of group.items) {
      lines.push(`- **${item.q}** ${item.a}`);
    }
    lines.push("");
  }

  lines.push("## Versand, Zahlung und Widerruf");
  lines.push(
    `- Versand Deutschland: ${deZone.priceCents !== null ? price(deZone.priceCents) : "auf Anfrage"}${deZone.freeFromCents !== null ? `, kostenlos ab ${price(deZone.freeFromCents)}` : ""} mit ${company.shippingCarrier ?? "DHL"} (${delivery.from}–${delivery.to} Werktage ab Lager).`,
  );
  lines.push(
    `- Versand übrige EU (${EU_COUNTRIES.length} Länder): ${eu.priceCents !== null ? price(eu.priceCents) : "auf Anfrage"} (${EU_DELIVERY_DAYS[0]}–${EU_DELIVERY_DAYS[1]} Werktage ab Lager).`,
  );
  lines.push(`- Maßanfertigung: ${delivery.mFrom}–${delivery.mTo} Werktage nach Klärung aller Angaben; vom Widerruf ausgenommen.`);
  lines.push(`- Widerruf bei lagernden Stücken: 14 Tage ab Erhalt der Ware (${url("/widerruf")}).`);
  lines.push(`- Steuerhinweis: Kleinunternehmerin nach § 19 UStG – es wird keine Umsatzsteuer berechnet.`);
  lines.push("");

  return `${lines.join("\n")}\n`;
}
