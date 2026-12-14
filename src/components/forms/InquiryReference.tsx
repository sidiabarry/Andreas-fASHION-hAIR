import Image from "next/image";
import { getTranslations } from "next-intl/server";

import { getProductById, productText } from "@/data/catalog";
import type { Product } from "@/data/catalog";
import type { Locale } from "@/i18n/locales";
import { parseRef, systemForCategory } from "@/lib/custom-request";

import "./forms.css";

/**
 * Bezugsstück einer Anfrage aus der Adresse (?ref=<Katalognummer>, gesetzt von der Produktseite).
 * Nur Nummern, die es im Katalog gibt; alles andere wird ignoriert. Angezeigt werden ausschließlich Katalogdaten.
 */
export function inquiryReference(ref: unknown): { product: Product; system: ReturnType<typeof systemForCategory> } | null {
  const id = parseRef(ref);
  const product = id === null ? undefined : getProductById(id);
  return product ? { product, system: systemForCategory(product.category) } : null;
}

/** „Ihre Anfrage zu“: kleines Bild, Name mit Farbe und Nummer, damit zwei gleich benannte Stücke unterscheidbar bleiben. */
export async function InquiryReference({ product, locale }: { product: Product; locale: Locale }) {
  const t = await getTranslations({ locale });
  const text = productText(product, locale);
  return (
    <div className="af-ref">
      <span className="af-ref__img">
        <Image alt="" height={80} sizes="60px" src={product.image} width={60} />
      </span>
      <p className="af-ref__txt">
        <span className="af-ref__kicker">{t("inquiry.reference")}</span>
        <span className="af-ref__name">{t("product.titleNumbered", { id: product.id, title: `${text.name}, ${text.subtitle}` })}</span>
      </p>
    </div>
  );
}
