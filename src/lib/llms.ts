import { company } from "@/config/company";
import { deliveryParams, EU_COUNTRIES, EU_DELIVERY_DAYS, EU_ONLINE_ORDERS, SHIPPING_ZONES } from "@/config/shipping";
import { products, VISIBLE_CATEGORY_IDS } from "@/data/catalog";
import type { CategoryId } from "@/data/catalog";
import { LOCALE_NAMES, LOCALES } from "@/i18n/locales";
import { METHOD_IDS } from "@/lib/collection";
import { formatPrice } from "@/lib/money";
import de from "@/messages/de.json";

/** Ein Eintrag im Abschnitt „Ratgeber“ (Pfad ohne Sprache, Frage, Antwortsatz). */
export type LlmsGuideEntry = { path: string; question: string; answer: string };

const PAYMENT_NAMES: Record<string, string> = { paypal: "PayPal", ueberweisung: "Überweisung" };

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
  const owner = de.about.lead.match(/Andréia Pereira Da Costa/)?.[0] ?? company.ownerFullName ?? company.brandName;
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
  lines.push(
    `- [${de.nav.contact}](${url("/kontakt")}): ${company.address.street}, ${company.address.postalCode} ${company.address.city}, ${company.phone}, ${company.email}`,
  );
  lines.push(`- [${de.nav.about}](${url("/ueber-andrea")})`);
  lines.push(`- [${de.nav.consultation}](${url("/anfrage")})`, "");

  lines.push("## Andere Sprachen");
  lines.push(
    `- ${LOCALES.filter((l) => l !== "de")
      .map((l) => `[${LOCALE_NAMES[l]}](${base}/${l})`)
      .join(" · ")}`,
  );
  return `${lines.join("\n")}\n`;
}
