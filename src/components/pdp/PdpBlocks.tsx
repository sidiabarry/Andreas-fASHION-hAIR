import Image from "next/image";
import { getTranslations } from "next-intl/server";

import { Arrow } from "@/components/Arrow";
import { deliveryParams } from "@/config/shipping";
import type { Product, ProductText } from "@/data/catalog";
import type { Locale } from "@/i18n/locales";
import { Link } from "@/i18n/navigation";

/** Farbe in der Sprache der Seite: aus der Spezifikation („Farbe: …“, „Colour: …“), sonst der deutsche Farbname. */
export function localizedColor(product: Product, text: ProductText): string {
  for (const spec of text.specs) {
    const match = /^(?:Farbe|Colour|Color|Couleur)\s*:\s*(.+)$/i.exec(spec);
    if (match) return match[1];
  }
  return product.color;
}

/**
 * Farbe direkt unter dem Preis: echte Strähne als Farbfeld, Hinweis zur Bildschirmdarstellung (Erwartung richtig setzen)
 * und bei Extensions der Weg zur Wunschfarbe.
 */
export async function ColorRow({ product, text, locale, isExtension }: { product: Product; text: ProductText; locale: Locale; isExtension: boolean }) {
  const t = await getTranslations({ locale, namespace: "product" });
  const color = localizedColor(product, text);
  if (!color) return null;
  return (
    <div className="pdp-color">
      <div className="pdp-color__row">
        {product.swatch?.length ? (
          // Gemessene Echtfarbe aus den Rohfotos (dunkel → hell), bei Ombré als Verlauf
          <span aria-hidden="true" className="pdp-color__swatch" style={{ background: `linear-gradient(160deg, ${product.swatch.join(", ")})` }} />
        ) : (
          <span aria-hidden="true" className="pdp-color__swatch">
            <Image alt="" height={96} sizes="48px" src={product.image} width={72} />
          </span>
        )}
        <p className="pdp-color__name">
          <span>{t("colorLabel")}</span>
          <b>{color}</b>
        </p>
      </div>
      {isExtension ? (
        <Link className="pdp-color__more" href={{ pathname: "/anfrage", query: { produkt: t("otherColorsTopic", { name: `${text.name}, ${text.subtitle}` }), thema: "extensions" } }}>
          {t("otherColors")} <Arrow />
        </Link>
      ) : null}
      <p className="pdp-color__note">{t("colorNote")}</p>
    </div>
  );
}

/** Drei Kurzvorteile direkt über dem Kaufknopf: je eine Zeile, in Sekunden erfasst (Ebene 1). */
export async function QuickBenefits({ items, locale }: { items: string[]; locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "pdp" });
  const list = items.filter(Boolean).slice(0, 3);
  if (!list.length) return null;
  return (
    <ul aria-label={t("benefitsTitle")} className="pdp-quick">
      {list.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

/** Sicherheit direkt am Kaufknopf, eine Zeile je Punkt: Zahlung, Widerruf, Lieferzeit (Baymard: Rückgabe und Versand nah am Kaufbereich). */
export async function Assurance({ locale, madeToOrder }: { locale: Locale; madeToOrder: boolean }) {
  const t = await getTranslations({ locale, namespace: "pdp" });
  const delivery = deliveryParams();
  const days = madeToOrder ? { from: delivery.mFrom, to: delivery.mTo } : { from: delivery.from, to: delivery.to };
  return (
    <ul aria-label={t("assureTitle")} className="pdp-assure">
      <li data-icon="pay">{t("assurePay")}</li>
      <li data-icon="return">
        {madeToOrder ? t("returnCustom") : t.rich("assureReturn", { link: (chunks) => <Link className="af-link" href="/widerruf">{chunks}</Link> })}
      </li>
      <li data-icon="ship">{t("assureShip", days)}</li>
    </ul>
  );
}

/** Bereich „Details“ unter dem Kaufbereich (Abschnitte 3.1–3.8): siehe PdpChapters.tsx. */
export { PdpDetails } from "@/components/pdp/PdpChapters";
