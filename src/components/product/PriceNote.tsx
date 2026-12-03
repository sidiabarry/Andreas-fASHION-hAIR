import { getTranslations } from "next-intl/server";

import { company, vatNoteKey } from "@/config/company";
import type { Locale } from "@/i18n/locales";
import { Link } from "@/i18n/navigation";
import type { UnitInfo } from "@/data/catalog";
import { formatPrice } from "@/lib/money";

/**
 * Pflichtangaben neben dem Preis (PAngV): Umsatzsteuer-Hinweis und Versandkosten.
 * Mit `unit` (aus `unitInfo`) zusätzlich Verkaufseinheit und Grundpreis je 1 kg.
 */
export async function PriceNote({ locale, unit, split = false }: { locale: Locale; unit?: UnitInfo | null; split?: boolean }) {
  const t = await getTranslations({ locale, namespace: "price" });
  const tp = await getTranslations({ locale, namespace: "product" });
  const key = vatNoteKey(company);
  const unitParts = unit
    ? [unit.kind === "set" ? tp("setSize", { grams: unit.grams, pieces: unit.parts }) : tp("packSize", { grams: unit.grams }), unit.baseCents ? tp("unitPrice", { amount: formatPrice(unit.baseCents, locale) }) : null].filter((part): part is string => Boolean(part))
    : [];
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
        {t(key ?? "unknownVat")} {t.rich(key === "smallBusiness" ? "plusShippingStart" : "plusShipping", { link: (chunks) => <Link className="af-link" href="/versand-und-zahlung">{chunks}</Link> })}
      </span>
    </small>
  );
}
