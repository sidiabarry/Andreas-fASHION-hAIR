import { getTranslations } from "next-intl/server";

import { company, vatNoteKey } from "@/config/company";
import { EU_ONLINE_ORDERS, SHIPPING_ZONES, shippingCents } from "@/config/shipping";
import type { Locale } from "@/i18n/locales";
import { Link } from "@/i18n/navigation";
import type { UnitInfo } from "@/data/catalog";
import { formatPrice } from "@/lib/money";

/**
 * Pflichtangaben neben dem Preis (PAngV): Umsatzsteuer-Hinweis und Versandkosten.
 * Mit `unit` (aus `unitInfo`) zusätzlich Verkaufseinheit und Grundpreis je 1 kg.
 * Mit `priceCents` (Produktseite) steht statt „zzgl. Versandkosten“ eine Zeile mit den echten Beträgen aus
 * `config/shipping.ts`: Deutschland (für diesen Preis, 0,00 € ab der Frei-Grenze) und EU, mit Link zu Versand und Zahlung.
 */
export async function PriceNote({ locale, unit, split = false, priceCents, noShipping = false }: { locale: Locale; unit?: UnitInfo | null; split?: boolean; priceCents?: number; /** Warenkorb: Versand steht dort in der Summe, kein „zzgl. Versandkosten“ */ noShipping?: boolean }) {
  const t = await getTranslations({ locale, namespace: "price" });
  const tp = await getTranslations({ locale, namespace: "product" });
  const key = vatNoteKey(company);
  const unitParts = unit
    ? [unit.kind === "set" ? tp("setSize", { grams: unit.grams, pieces: unit.parts }) : tp("packSize", { grams: unit.grams }), unit.baseCents ? tp("unitPrice", { amount: formatPrice(unit.baseCents, locale) }) : null].filter((part): part is string => Boolean(part))
    : [];
  const deCents = priceCents === undefined ? null : shippingCents("DE", priceCents);
  const freeFrom = SHIPPING_ZONES.de.freeFromCents;
  const euCents = EU_ONLINE_ORDERS && priceCents !== undefined ? shippingCents("FR", priceCents) : null;
  const unitLine = unitParts.length ? unitParts.join(" · ") : null;
  return (
    <small>
      {/* Kaufkarte der Produktseite: Verkaufseinheit links, Grundpreis rechts (beide in unmittelbarer Nähe des Preises, PAngV) */}
      {unitLine && split ? (
        <span className="af-unitrow">
          {unitParts.map((part) => (
            <span key={part}>{part}</span>
          ))}
        </span>
      ) : unitLine ? (
        <span style={{ display: "block" }}>{unitLine}</span>
      ) : null}
      <span className="af-vatnote">
        {/* Nach dem ganzen Satz zu § 19 UStG beginnt der Versandhinweis neu (en/es/pt groß; de bleibt „zzgl.“) */}
        {t(key ?? "unknownVat")}
        {deCents === null && !noShipping ? (
          <> {t.rich(key === "smallBusiness" ? "plusShippingStart" : "plusShipping", { link: (chunks) => <Link className="af-link" href="/versand-und-zahlung">{chunks}</Link> })}</>
        ) : null}
      </span>
      {deCents !== null ? (
        <span className="af-shipline">
          {t.rich("shipLine", {
            de: formatPrice(deCents, locale),
            eu: euCents !== null ? formatPrice(euCents, locale) : "",
            free: deCents === 0 ? "yes" : "no",
            from: formatPrice(freeFrom ?? 0, locale),
            hasEu: euCents !== null ? "yes" : "no",
            link: (chunks) => <Link className="af-link" href="/versand-und-zahlung">{chunks}</Link>,
          })}
        </span>
      ) : null}
    </small>
  );
}
