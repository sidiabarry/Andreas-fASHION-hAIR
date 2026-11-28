import { getTranslations } from "next-intl/server";

/** Modul 15: Gewicht im Vergleich. Nur mit echter Angabe im Katalog (netWeightGrams), nichts abgeleitet. */
export async function WeightCompare({ locale, grams }: { locale: string; grams: number }) {
  const t = await getTranslations({ locale, namespace: "pdp" });
  const phone = 200;
  const max = Math.max(phone, grams);
  const ticks = [0, max / 2, max];
  return (
    <section aria-labelledby="weight-title" className="af-weight">
      <h2 className="af-h3" id="weight-title">
        {t("weightTitle")}
      </h2>
      <p className="af-text">{t("weightText", { grams })}</p>
      <div aria-hidden="true" className="af-weight__chart">
        <div className="af-weight__row" data-k="this">
          <span className="af-weight__label">
            {/* Tresse: Band mit fallendem Haar */}
            <svg fill="none" height="22" viewBox="0 0 22 22" width="22">
              <rect fill="currentColor" height="2.6" rx="1.3" width="16" x="3" y="3" />
              <path d="M5 6c.4 4-.6 8 .4 13M8 6c.2 4.5-.4 8.5.6 13.5M11 6c.3 4.4-.3 8.6.5 13.6M14 6c0 4.5.6 8.5-.2 13.2M17 6c-.3 4.2.6 8-.4 12.4" stroke="currentColor" strokeLinecap="round" strokeWidth="1.1" />
            </svg>
            {t("weightThis")}
          </span>
          <span className="af-weight__track">
            <i style={{ width: `${Math.max(4, (grams / max) * 100)}%` }} />
          </span>
          <b>{grams} g</b>
        </div>
        <div className="af-weight__row" data-k="phone">
          <span className="af-weight__label">
            <svg fill="none" height="22" viewBox="0 0 22 22" width="22">
              <rect height="18" rx="3" stroke="currentColor" strokeWidth="1.3" width="11" x="5.5" y="2" />
              <path d="M9.5 4.6h3M10 17.4h2" stroke="currentColor" strokeLinecap="round" strokeWidth="1.2" />
            </svg>
            {t("weightPhone")}
          </span>
          <span className="af-weight__track">
            <i style={{ width: `${(phone / max) * 100}%` }} />
          </span>
          <b>≈ {phone} g</b>
        </div>
        <div className="af-weight__scale">
          <span />
          <span className="af-weight__ticks">
            {ticks.map((g) => (
              <em key={g}>{Math.round(g)} g</em>
            ))}
          </span>
          <span />
        </div>
      </div>
    </section>
  );
}
