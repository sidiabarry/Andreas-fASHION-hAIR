import Image from "next/image";
import { getTranslations } from "next-intl/server";

import { Arrow } from "@/components/Arrow";
import { PriceNote } from "@/components/product/PriceNote";
import { cheapestFirst, pieceFacts } from "@/components/ratgeber/shared";
import { productText } from "@/data/catalog";
import type { Product } from "@/data/catalog";
import type { Locale } from "@/i18n/locales";
import { Link } from "@/i18n/navigation";
import { formatPrice } from "@/lib/money";

/**
 * Kaufbereich einer Themenseite (Vorgabe J, 3.6): die eine Glasfläche der Seite. Links Titel, Weg zu anderen Farben und
 * einmal der Steuer- und Versandhinweis; rechts alle freien Stücke als ruhige Zeilen, günstigstes zuerst. Jede Zeile
 * trägt ihren Preis mit Grundpreis. Kein Warenkorb-Knopf, keine Stückzahl. Ohne freies Stück: Satz und Anfrage-Link,
 * ohne Glas.
 */
export async function GuidePieces({ locale, pieces, product }: { locale: Locale; pieces: Product[]; product: string }) {
  const t = await getTranslations({ locale });
  if (!pieces.length) {
    return (
      <section aria-labelledby="rg-shop-title" className="rg-shop rg-shop--request" id="stuecke">
        <h2 className="rg-h2" id="rg-shop-title">
          {t("ext.labels.onRequestBadge")}
        </h2>
        <p className="rg-text">{t("ext.labels.onRequest")}</p>
        <Link className="rg-link" href={{ pathname: "/anfrage", query: { produkt: product, thema: "extensions" } }}>
          {t("ext.labels.requestCta")} <Arrow />
        </Link>
      </section>
    );
  }
  const rows = await Promise.all(cheapestFirst(pieces).map(async (piece) => ({ facts: await pieceFacts(piece, locale), piece, text: productText(piece, locale) })));
  return (
    <section aria-labelledby="rg-shop-title" className="rg-shop rg-glass" id="stuecke">
      <div className="rg-shop__head">
        <h2 className="rg-h2" id="rg-shop-title">
          {t("ext.labels.inShop")}
        </h2>
        <Link className="rg-link" href={{ pathname: "/anfrage", query: { produkt: `${product}, ${t("ext.labels.otherColors")}`, thema: "extensions" } }}>
          {t("ext.labels.otherColors")} <Arrow />
        </Link>
        <PriceNote locale={locale} />
      </div>
      <ul className="rg-pieces">
        {rows.map(({ piece, facts, text }) => (
          <li key={piece.slug}>
            <Link className="rg-piece" href={`/produkt/${piece.slug}`}>
              <span className="rg-piece__img">
                <Image alt="" height={128} sizes="(max-width: 760px) 72px, 96px" src={piece.image} width={96} />
              </span>
              <span className="rg-piece__txt">
                <b>{text.subtitle}</b>
                {facts.length || facts.unit ? <span className="rg-small">{[facts.length, facts.unit].filter(Boolean).join(" · ")}</span> : null}
              </span>
              <span className="rg-piece__price">
                <i>{formatPrice(piece.priceCents, locale)}</i>
                {facts.base ? <span className="rg-small">{facts.base}</span> : null}
              </span>
              <Arrow />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
