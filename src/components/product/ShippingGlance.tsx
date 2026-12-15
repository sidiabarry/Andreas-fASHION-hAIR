import { getTranslations } from "next-intl/server";

import { TrustFacts } from "@/components/product/TrustFacts";
import type { Locale } from "@/i18n/locales";

/**
 * „Auf einen Blick“ über dem Wortlaut von Versand und Zahlung: dieselben Angaben wie am Kaufknopf (Versandkosten,
 * Lieferzeit, Zahlung, Widerruf, aus shipping.ts und company.ts) und die Rückgabe in drei Schritten.
 * Der maßgebliche Rechtstext steht darunter unverändert.
 */
export async function ShippingGlance({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale });
  return (
    <div className="af-glance">
      <TrustFacts locale={locale} title={t("trust.glance")} />
      <section aria-labelledby="glance-return">
        <h2 className="af-mono" id="glance-return">
          {t("trust.returnSteps")}
        </h2>
        <ol className="af-modal__steps">
          {[1, 2, 3].map((n) => (
            <li key={n}>{t(`pdp.returnStep${n}`)}</li>
          ))}
        </ol>
      </section>
    </div>
  );
}
