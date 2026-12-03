import { getTranslations } from "next-intl/server";

import { Arrow } from "@/components/Arrow";
import { PriceNote } from "@/components/product/PriceNote";
import { cheapestFirst, buyKey } from "@/components/ratgeber/shared";
import { unitInfo } from "@/data/catalog";
import type { Product } from "@/data/catalog";
import type { Locale } from "@/i18n/locales";
import { Link } from "@/i18n/navigation";
import { formatPrice } from "@/lib/money";

/**
 * Kaufzeile im Kopf einer Themenseite (Vorgabe J, 3.6): Der Preis führt zu den Stücken, das Gold gehört der Beratung.
 * Preis des günstigsten freien Stücks (serverseitig aus dem Katalog), direkt darunter Einheit und Grundpreis genau
 * dieses Stücks samt Steuer- und Versandhinweis (PAngV). Ohne freies Stück: kein Preis, nur der Weg zur Anfrage.
 */
export async function GuideBuy({ locale, pieces, product }: { locale: Locale; pieces: Product[]; product: string }) {
  const t = await getTranslations({ locale });
  const ask = (
    <a className="rg-link" href="#beratung">
      {t("guide.askJump")} <Arrow />
    </a>
  );
  if (!pieces.length) {
    return (
      <div className="rg-buy rg-buy--request">
        <p className="rg-text">{t("ext.labels.onRequest")}</p>
        <Link className="rg-link" href={{ pathname: "/anfrage", query: { produkt: product, thema: "extensions" } }}>
          {t("ext.labels.requestCta")} <Arrow />
        </Link>
        {ask}
      </div>
    );
  }
  const cheapest = cheapestFirst(pieces)[0];
  return (
    <div className="rg-buy">
      <a className="rg-buy__price" href="#stuecke">
        <b>{t(`guide.${buyKey(pieces)}`, { price: formatPrice(cheapest.priceCents, locale) })}</b>
        <Arrow />
      </a>
      <PriceNote locale={locale} unit={unitInfo(cheapest)} />
      {ask}
    </div>
  );
}
