import { company } from "@/config/company";
import { MADE_TO_ORDER_DAYS } from "@/config/shipping";
import { products } from "@/data/catalog";
import type { CategoryId } from "@/data/catalog";
import { LOCALE_TAGS } from "@/i18n/locales";
import type { Locale } from "@/i18n/locales";
import { METHOD_IDS } from "@/lib/collection";
import type { MethodId } from "@/lib/collection";
import { formatPrice } from "@/lib/money";

/**
 * Ratgeber (Strang H, M12): eine Übersicht und eine Seite je Technik sowie ergänzende Privatverkauf-Ratgeber,
 * Texte in `guide.*` (src/messages). Die Daten sind das echte Datum der letzten inhaltlichen Änderung: Sie stehen
 * sichtbar unter jedem Text, in den strukturierten Daten (Article.dateModified) und in der Sitemap (lastModified).
 * Bei jeder inhaltlichen Änderung GUIDE_UPDATED nachziehen; nur Tippfehler oder Gestaltung zählen nicht.
 */
export const GUIDE_PUBLISHED = "2026-12-02";
export const NEW_GUIDE_PUBLISHED = "2026-12-31";
export const GUIDE_UPDATED = "2026-12-31";

/** Sichtbares Datum unter den Texten, in der Sprache der Seite (z. B. „31. Dezember 2026“). */
export function guideDate(locale: Locale): string {
  return new Intl.DateTimeFormat(LOCALE_TAGS[locale], { dateStyle: "long", timeZone: "UTC" }).format(new Date(`${GUIDE_UPDATED}T00:00:00Z`));
}

export type GuideTopic = {
  slug: string;
  method: MethodId | null;
  categories?: readonly CategoryId[];
  askTopic?: "beratung" | "extensions" | "massanfertigung";
  published?: string;
};

/** Reihenfolge wie die Kapitel der Extensions-Seite, danach Double Drawn und die Privatverkauf-Ratgeber. */
const METHOD_SLUGS: Record<MethodId, string> = {
  butterfly: "butterfly-weft",
  clip: "clip-in-extensions",
  genius: "genius-weft",
  invisible: "invisible-tape",
  keratin: "keratin-bondings",
  tape: "tape-in-extensions",
  thin: "tressenband",
};

export const GUIDE_TOPICS: GuideTopic[] = [
  ...METHOD_IDS.map((method) => ({ method, slug: METHOD_SLUGS[method] })),
  { method: null, slug: "double-drawn" },
  { askTopic: "beratung", categories: ["topper", "peruecken"], method: null, published: NEW_GUIDE_PUBLISHED, slug: "topper-oder-peruecke" },
  { askTopic: "beratung", categories: ["topper"], method: null, published: NEW_GUIDE_PUBLISHED, slug: "echthaar-topper-kosten" },
  { askTopic: "beratung", categories: ["topper", "extensions", "peruecken"], method: null, published: NEW_GUIDE_PUBLISHED, slug: "echthaar-pflege" },
  { askTopic: "massanfertigung", categories: ["maenner"], method: null, published: NEW_GUIDE_PUBLISHED, slug: "haarsystem-maenner" },
  { askTopic: "beratung", categories: ["extensions", "topper"], method: null, published: NEW_GUIDE_PUBLISHED, slug: "haarfarbe-bestimmen" },
];

/** Preis- und Fertigungswerte für Ratgebertexte aus dem aktuellen Katalog (ohne erfundene Zahlen). */
export function guidePriceValues(sold: ReadonlySet<string>, locale: Locale): Record<string, string> {
  const span = (category: CategoryId): [string, string] => {
    const active = products.filter((p) => p.category === category && !p.sold && !sold.has(p.slug)).map((p) => p.priceCents);
    const list = active.length ? active : products.filter((p) => p.category === category).map((p) => p.priceCents);
    if (!list.length) return ["–", "–"];
    return [formatPrice(Math.min(...list), locale), formatPrice(Math.max(...list), locale)];
  };
  const [extFrom, extTo] = span("extensions");
  const [topperFrom, topperTo] = span("topper");
  const [wigFrom, wigTo] = span("peruecken");
  const [menFrom, menTo] = span("maenner");
  return {
    extFrom,
    extTo,
    mFrom: String(MADE_TO_ORDER_DAYS[0]),
    mTo: String(MADE_TO_ORDER_DAYS[1]),
    menFrom,
    menTo,
    topperFrom,
    topperTo,
    wigFrom,
    wigTo,
  };
}

/** Ersetzt `{schluessel}`-Platzhalter in rohen Ratgeber-Arrays (facts, sections, faqs). */
export function interpolateGuide(text: string, values: Record<string, string>): string {
  return text.replace(/\{(\w+)\}/g, (match, key: string) => (key in values ? values[key] : match));
}

export function guideTopic(slug: string): GuideTopic | undefined {
  return GUIDE_TOPICS.find((topic) => topic.slug === slug);
}

export function guideSlugOf(method: MethodId): string {
  return METHOD_SLUGS[method];
}

/** Begriffe der Übersicht (`guide.terms.<id>`), je mit Sprungziel und, wo es passt, der Seite zum Begriff. */
export const GUIDE_TERMS: { id: string; href?: string; category?: string }[] = [
  { id: "echthaar" },
  { href: "/extensions", id: "extensions" },
  { id: "tresse" },
  { id: "nachsetzen" },
  { category: "topper", id: "topper" },
  { category: "peruecken", id: "frontlace" },
  { category: "pony", id: "vorhangpony" },
  { category: "maenner", id: "haarsystem" },
  { id: "nanoskin" },
  { id: "einzelstueck" },
  { href: "/massanfertigung", id: "massanfertigung" },
  { id: "grundpreis" },
];

/* ------------------------------------------------------------------------------------------------------------------
 * Fragen-Seite (M13): nur vorhandene Schlüssel, damit jede Frage genau eine Fassung hat (Startseite, Extensions-Seite,
 * Produktseite und /fragen zeigen denselben Text). Die Listenplätze prüft tests/unit/faq.test.ts.
 * Abweichung vom Plan: Bei Topper und Haarteilen stehen zwei Fragen in allgemeiner Form (faqPage.visibleQ, faqPage.holdQ),
 * weil die Antworten (Nano-Skin-Basis, Clips) nur für einen Teil der Stücke gelten; die Antworten bleiben die vorhandenen.
 * ---------------------------------------------------------------------------------------------------------------- */

export const FAQ_GROUP_IDS = ["advice", "extensions", "pieces", "pay", "shipping", "returns"] as const;
export type FaqGroupId = (typeof FAQ_GROUP_IDS)[number];

export type FaqEntry = { q: string; a: string; price?: true };
const pair = (key: string, index: number): FaqEntry => ({ a: `${key}.${index}.a`, q: `${key}.${index}.q` });

export const FAQ_GROUPS: { id: FaqGroupId; items: FaqEntry[] }[] = [
  { id: "advice", items: [pair("home.concerns.items", 0), pair("ext.faq.items", 5), pair("ext.faq.items", 6)] },
  { id: "extensions", items: [0, 1, 2, 3, 4, 7].map((index) => pair("ext.faq.items", index)) },
  {
    id: "pieces",
    items: [
      { a: "objections.visibleA", q: "faqPage.visibleQ" },
      { a: "objections.holdClips", q: "faqPage.holdQ" },
      { a: "objections.fitNoBase", q: "objections.fitQ" },
    ],
  },
  { id: "pay", items: [{ a: "objections.payA", q: "objections.payQ" }, { a: "faqPage.priceA", price: true, q: "faqPage.priceQ" }] },
  { id: "shipping", items: [pair("home.concerns.items", 4), pair("home.concerns.items", 7)] },
  { id: "returns", items: [pair("home.concerns.items", 6)] },
];

export type PriceRanges = Record<"extFrom" | "extTo" | "topperFrom" | "topperTo" | "wigFrom" | "wigTo", string>;

/**
 * Preisspannen für die Preisfrage, bei jedem Aufruf aus dem Katalog (kleinster und größter Preis der nicht verkauften
 * Stücke). null, wenn eine der drei Kategorien kein freies Stück hat oder die Kleinunternehmerregelung nicht gilt
 * (die Antwort sagt „Umsatzsteuer wird nicht berechnet“); dann entfällt die Frage.
 */
export function priceRanges(sold: ReadonlySet<string>, locale: Locale): PriceRanges | null {
  if (company.smallBusiness !== true) return null;
  const span = (category: CategoryId) => {
    const prices = products.filter((p) => p.category === category && !p.sold && !sold.has(p.slug)).map((p) => p.priceCents);
    return prices.length ? [formatPrice(Math.min(...prices), locale), formatPrice(Math.max(...prices), locale)] : null;
  };
  const ext = span("extensions");
  const topper = span("topper");
  const wig = span("peruecken");
  if (!ext || !topper || !wig) return null;
  return { extFrom: ext[0], extTo: ext[1], topperFrom: topper[0], topperTo: topper[1], wigFrom: wig[0], wigTo: wig[1] };
}

/** Fragen und Antworten der Seite, aufgelöst mit den Werten aus src/config (Lieferzeit, Versandkosten, Versender). */
export function faqGroups(input: {
  text: (key: string, values?: Record<string, string>) => string;
  values: Record<string, string>;
  prices: PriceRanges | null;
}): { id: FaqGroupId; items: { q: string; a: string }[] }[] {
  return FAQ_GROUPS.map((group) => ({
    id: group.id,
    items: group.items
      .filter((item) => !item.price || input.prices)
      .map((item) => ({ a: input.text(item.a, item.price ? input.prices! : input.values), q: input.text(item.q) })),
  })).filter((group) => group.items.length);
}
