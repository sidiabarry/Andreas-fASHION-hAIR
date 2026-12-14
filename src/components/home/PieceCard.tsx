import Image from "next/image";
import type { CSSProperties } from "react";

import { isUnique, productText } from "@/data/catalog";
import type { Product } from "@/data/catalog";
import type { Locale } from "@/i18n/locales";
import { Link } from "@/i18n/navigation";
import { formatPrice } from "@/lib/money";

export type CardTexts = { unique: string; sold: string; custom: string; view: string };

/**
 * Karte eines Stücks nach dem Hausraster: Bild 4:5 randlos, darunter Name (Antiqua), Farbe, Preis in Tinte und
 * „Unikat“ bzw. „Nach Maß“ als kleine Textzeile. „Verkauft“ ist das einzige Overlay im Bild. Gekauft wird auf der
 * Produktseite (ein Kaufknopf je Bildschirm).
 */
export function PieceCard({ product, locale, sold, t, size = "m", index = 0, sizes }: { product: Product; locale: Locale; sold: boolean; t: CardTexts; size?: "l" | "m" | "s"; index?: number; sizes: string }) {
  const text = productText(product, locale);
  const isSold = product.sold || sold;
  const flag = product.madeToOrder ? t.custom : isUnique(product) ? t.unique : null;
  return (
    <article className="piece h-in" data-size={size} data-sold={isSold || undefined} style={{ "--k": index } as CSSProperties}>
      <Link aria-label={`${isSold ? `${t.sold}: ` : ""}${t.view.replace("{name}", `${text.name}, ${text.subtitle}`)}`} className="piece__media" href={`/produkt/${product.slug}`}>
        <Image alt={`${text.name}, ${text.subtitle}`} height={1604} sizes={sizes} src={product.image} width={1200} />
        {isSold ? <span className="piece__sold">{t.sold}</span> : null}
      </Link>
      <div className="piece__body">
        <h3 className="piece__name">
          <Link href={`/produkt/${product.slug}`}>{text.name}</Link>
        </h3>
        <p className="piece__sub">{text.subtitle}</p>
        <p className="piece__row">
          <span className="piece__price">{formatPrice(product.priceCents, locale)}</span>
          {flag && !isSold ? <span className="piece__flag">{flag}</span> : null}
        </p>
      </div>
    </article>
  );
}
