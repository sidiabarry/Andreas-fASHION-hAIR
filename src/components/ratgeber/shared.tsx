import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";

import { unitInfo } from "@/data/catalog";
import type { Product } from "@/data/catalog";
import type { Locale } from "@/i18n/locales";
import { formatPrice } from "@/lib/money";

/** Feste Goldziffern: Techniken I–VII (Reihenfolge wie METHOD_IDS), Gruppen der Fragen I–VI, Schritte der Beratung I–III. */
export const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII"];

/** „Text *betont*“ → Text mit <em> (kursive Display-Schrift in Gold). Nur für sichtbare Titel; Metadaten nutzen den Text ohne Sternchen. */
export function emph(text: string): ReactNode[] {
  return text.split("*").map((part, i) => (i % 2 ? <em key={i}>{part}</em> : <span key={i}>{part}</span>));
}

/** Freie Stücke einer Technik, günstigstes zuerst (bei gleichem Preis die Reihenfolge des Katalogs). */
export function cheapestFirst(pieces: Product[]): Product[] {
  return [...pieces].sort((a, b) => a.priceCents - b.priceCents);
}

/** `guide.buyFrom`, wenn die freien Stücke mindestens zwei verschiedene Preise haben, sonst `guide.buyAt`. */
export function buyKey(pieces: Product[]): "buyFrom" | "buyAt" {
  return new Set(pieces.map((p) => p.priceCents)).size > 1 ? "buyFrom" : "buyAt";
}

/**
 * Angaben eines Stücks für Zeilen und Kennzeilen: Länge, Verkaufseinheit und Grundpreis je 1 kg (PAngV: Grundpreis bei
 * jedem sichtbaren Preis, derselbe Wortlaut wie auf den Produktkarten).
 */
export async function pieceFacts(product: Product, locale: Locale): Promise<{ length: string | null; unit: string | null; base: string | null }> {
  const t = await getTranslations({ locale, namespace: "product" });
  const unit = unitInfo(product);
  const cm = Number.parseInt(product.length, 10);
  return {
    base: unit?.baseCents ? t("unitPrice", { amount: formatPrice(unit.baseCents, locale) }) : null,
    length: cm > 0 ? t("spec.lengthValue", { cm }) : null,
    unit: unit ? (unit.kind === "set" ? t("setSize", { grams: unit.grams, pieces: unit.parts }) : t("packSize", { grams: unit.grams })) : null,
  };
}
