import { getTranslations } from "next-intl/server";

import { Arrow } from "@/components/Arrow";
import { Logo } from "@/components/Logo";
import { CategoryWays } from "@/components/product/CategoryWays";
import { Link } from "@/i18n/navigation";

/** 404: ruhiges Elfenbein-Blatt mit dem Phönix, ein Hauptweg (Kollektion), darunter die übrigen Wege des Hauses. */
export default async function NotFound() {
  const t = await getTranslations();
  return (
    <main className="af-lost af-zone-light" data-zone="light">
      <title>{t("notFound.metaTitle")}</title>
      <meta content="noindex" name="robots" />
      <div className="af-wrap">
        <div className="af-lost__body">
          <span className="af-lost__crest">
            <Logo size={76} variant="mark" />
          </span>
          <p className="af-mono">{t("notFound.kicker")}</p>
          <h1 className="af-h1">{t("notFound.title")}</h1>
          <p className="af-lead">{t("notFound.lead")}</p>
          <div className="af-lost__links">
            <Link className="af-cta-gold" href="/kollektion">
              {t("notFound.cta")} <Arrow />
            </Link>
            <Link className="af-cta-line" href="/extensions">
              {t("notFound.extensions")}
            </Link>
          </div>
          <div className="af-lost__cards">
            <CategoryWays id="lost-ways" />
          </div>
          <ul className="af-lost__ways">
            <li>
              <Link href="/">{t("common.home")}</Link>
            </li>
            <li>
              <Link href="/massanfertigung">{t("nav.custom")}</Link>
            </li>
            <li>
              <Link href="/ueber-andrea">{t("nav.about")}</Link>
            </li>
            <li>
              <Link href="/kontakt">{t("nav.contact")}</Link>
            </li>
          </ul>
        </div>
      </div>
    </main>
  );
}
