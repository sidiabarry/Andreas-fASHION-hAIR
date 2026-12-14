import type { Metadata } from "next";

import { company } from "../config/company";
import type { Product, ProductText } from "../data/catalog";
import { products } from "../data/catalog";
import { FALLBACK_LOCALE, LOCALE_TAGS, LOCALES } from "../i18n/locales";
import type { Locale } from "../i18n/locales";
import de from "../messages/de.json";
import en from "../messages/en.json";
import es from "../messages/es.json";
import pt from "../messages/pt.json";
import { formatPrice } from "./money";

/** Alternativtext des Standard-Vorschaubilds je Sprache (geteilte Links, Bildersuche); Bild: /assets/og/site-<sprache>.jpg. */
const OG_ALT: Record<Locale, string> = { de: de.meta.ogAlt, en: en.meta.ogAlt, es: es.meta.ogAlt, pt: pt.meta.ogAlt };

export function siteUrl(): string {
  const fromEnv = process.env.SITE_URL;
  return (fromEnv && /^https?:\/\//.test(fromEnv) ? fromEnv : company.siteUrl).replace(/\/$/, "");
}

/**
 * Canonical und hreflang-Alternativen für einen Pfad ohne Sprachpräfix (Parameter wie `?kategorie=` bleiben erhalten).
 * `x-default` zeigt auf Englisch, wie die Startadresse für Besucher ohne passende Sprache (src/proxy.ts).
 */
export function alternates(locale: Locale, path: string): Metadata["alternates"] {
  const clean = path === "/" ? "" : path;
  const languages: Record<string, string> = {};
  for (const code of LOCALES) languages[code] = `/${code}${clean}`;
  languages["x-default"] = `/${FALLBACK_LOCALE}${clean}`;
  return { canonical: `/${locale}${clean}`, languages };
}

/** Längste Titellänge mit Markenzusatz; längere Titel stehen ohne ihn (Google zeigt den Namen der Website eigens an). */
export const TITLE_MAX = 60;

/** Titel für `metadata.title`: mit Markenzusatz aus der Vorlage, wenn er in 60 Zeichen passt, sonst ohne. */
export function seoTitle(title: string | undefined): Metadata["title"] {
  if (!title) return undefined;
  return `${title} | ${company.brandName}`.length > TITLE_MAX ? { absolute: title } : title;
}

export function pageMetadata(input: {
  locale: Locale;
  path: string;
  title?: string;
  description?: string;
  noindex?: boolean;
  /** Vorschaubild im Querformat 1200 × 630 (Standard: /assets/og/site-<sprache>.jpg aus scripts/og-karten.mjs, Alternativtext aus `meta.ogAlt`). */
  image?: string;
  imageAlt?: string;
}): Metadata {
  return {
    alternates: alternates(input.locale, input.path),
    description: input.description,
    openGraph: {
      alternateLocale: LOCALES.filter((l) => l !== input.locale).map((l) => LOCALE_TAGS[l].replace("-", "_")),
      description: input.description,
      images: [{ alt: input.imageAlt ?? (input.image ? undefined : OG_ALT[input.locale]), height: 630, url: input.image ?? `/assets/og/site-${input.locale}.jpg`, width: 1200 }],
      locale: LOCALE_TAGS[input.locale].replace("-", "_"),
      siteName: company.brandName,
      title: input.title,
      type: "website",
      url: `/${input.locale}${input.path === "/" ? "" : input.path}`,
    },
    robots: input.noindex ? { follow: false, index: false } : undefined,
    title: seoTitle(input.title),
    twitter: { card: "summary_large_image" },
  };
}

/** Niedrigster Preis der nicht verkauften Extensions-Packungen („ab …“ in Titeln und Beschreibungen); null, wenn keine da ist. */
export function extensionsFromPrice(sold: ReadonlySet<string>, locale: Locale): string | null {
  const prices = products.filter((p) => p.category === "extensions" && !p.sold && !sold.has(p.slug)).map((p) => p.priceCents);
  return prices.length ? formatPrice(Math.min(...prices), locale) : null;
}

/** Kleinster bis größter Preis der nicht verkauften Stücke, z. B. „54,00 €–857,00 €“ (priceRange des Unternehmens). */
export function catalogPriceRange(sold: ReadonlySet<string>, locale: Locale): string | null {
  const prices = products.filter((p) => !p.sold && !sold.has(p.slug)).map((p) => p.priceCents);
  if (!prices.length) return null;
  return `${formatPrice(Math.min(...prices), locale)}–${formatPrice(Math.max(...prices), locale)}`;
}

/**
 * Ganze Sätze bis `max` Zeichen. Passt schon der erste Satz nicht, wird am Wortende gekürzt und „…“ angehängt
 * (nie mitten im Wort, nie über `max`).
 */
export function clip(text: string, max = 155): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  // Satzgrenze = Satzzeichen mit folgendem Leerzeichen (Dezimalzahlen wie „2.300,00“ bleiben ganz)
  const sentences = clean.split(/(?<=[.!?])\s+/);
  let out = "";
  for (const sentence of sentences) {
    const next = out ? `${out} ${sentence}` : sentence;
    if (next.length > max) break;
    out = next;
  }
  if (out) return out;
  const words = clean.split(" ");
  let cut = "";
  for (const word of words) {
    const next = cut ? `${cut} ${word}` : word;
    if (next.length + 1 > max) break;
    cut = next;
  }
  return `${cut.replace(/[,;:–-]+$/, "")}…`;
}

/**
 * Beschreibung eines Stücks für die Suche: kurzer Satz zum Stück, dann Preis und Lieferangabe, höchstens 160 Zeichen.
 * `numbered` (nur bei Zwillingen, siehe productTitle) hängt die Nummer an den ersten Satz, damit keine Beschreibung doppelt ist.
 */
export function productDescription(description: string, offerLine: string, numbered?: (text: string) => string): string {
  const first = clip(description, 100);
  const lead = numbered ? `${numbered(first.replace(/[.!?…]+$/, ""))}.` : first;
  return clip(`${lead} ${offerLine}`, 160);
}

/**
 * Seitentitel eines Stücks: „Name, Untertitel“. Trägt ein anderes sichtbares Stück denselben Namen und Untertitel
 * (in dieser Sprache), kommt die Nummer dazu, damit kein Titel doppelt ist.
 */
export function productTitle(
  product: Product,
  text: ProductText,
  numbered: (title: string, id: number) => string,
  textOf: (product: Product) => ProductText,
): string {
  const title = `${text.name}, ${text.subtitle}`;
  const twin = products.some((other) => {
    if (other.id === product.id) return false;
    const o = textOf(other);
    return `${o.name}, ${o.subtitle}` === title;
  });
  return twin ? numbered(title, product.id) : title;
}
