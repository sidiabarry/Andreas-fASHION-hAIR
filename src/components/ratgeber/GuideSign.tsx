import { getTranslations } from "next-intl/server";

import { Logo } from "@/components/Logo";
import { GUIDE_UPDATED, guideDate } from "@/data/guide";
import type { Locale } from "@/i18n/locales";
import { Link } from "@/i18n/navigation";

/**
 * Signatur der Autorin unter dem Text, den sie verantwortet (Vorgabe J, 3.8): Gold-Haarlinie, Phönix, Beschriftung,
 * Name als Link auf „Über Andréia“, Atelier und Ort, darunter der Stand. Im Dokument bleibt es ein Satz (`guide.source`):
 * Komma und Leerzeichen zwischen den drei Stufen stehen im Text, sind aber nicht zu sehen. Kein Porträt, kein Zitat.
 * Das sichtbare Datum ist dasselbe wie Article.dateModified.
 */
export async function GuideSign({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "guide" });
  const [before, after] = t("updated", { date: "\u0000" }).split("\u0000");
  return (
    <footer className="rg-sign">
      <span aria-hidden="true" className="rg-sign__rule" />
      <Logo className="rg-sign__mark" size={40} variant="mark" />
      <div className="rg-sign__body">
        <p className="rg-sign__by">
          {t.rich("source", {
            label: (chunks) => <span className="rg-sign__label rg-micro">{chunks}</span>,
            link: (chunks) => (
              <Link className="rg-sign__name" href="/ueber-andrea">
                {chunks}
              </Link>
            ),
            place: (chunks) => <span className="rg-sign__place rg-small">{chunks}</span>,
          })}
        </p>
        <p className="rg-sign__date rg-micro">
          {before}
          <time dateTime={GUIDE_UPDATED}>{guideDate(locale)}</time>
          {after}
        </p>
      </div>
    </footer>
  );
}
