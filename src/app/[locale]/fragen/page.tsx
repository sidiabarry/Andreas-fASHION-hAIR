import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { homeValues } from "@/components/home/values";
import { JsonLd } from "@/components/JsonLd";
import { GuideAsk } from "@/components/ratgeber/GuideAsk";
import { faqGroups, priceRanges } from "@/data/guide";
import type { Locale } from "@/i18n/locales";
import { breadcrumbJsonLd, faqJsonLd } from "@/lib/jsonld";
import { pageMetadata } from "@/lib/seo";
import { soldSlugs } from "@/server/sold";

import "@/components/ratgeber/ratgeber.css";

export async function generateMetadata({ params }: PageProps<"/[locale]/fragen">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "faqPage" });
  return pageMetadata({ description: t("metaDescription"), locale: locale as Locale, path: "/fragen", title: t("metaTitle") });
}

export default async function FaqPage({ params }: PageProps<"/[locale]/fragen">) {
  const { locale: raw } = await params;
  const locale = raw as Locale;
  setRequestLocale(locale);
  const t = await getTranslations({ locale });
  const groups = faqGroups({
    prices: priceRanges(await soldSlugs(), locale),
    text: (key, values) => t(key as "faqPage.title", values),
    values: homeValues(locale),
  });

  return (
    <main className="af-page af-zone-light rg" data-zone="light">
      <JsonLd data={faqJsonLd(groups.flatMap((group) => group.items))} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: t("common.home"), path: `/${locale}` },
          { name: t("faqPage.kicker"), path: `/${locale}/fragen` },
        ])}
      />
      <div className="af-wrap rg-wrap">
        <header className="rg-head">
          <p className="af-mono">{t("faqPage.kicker")}</p>
          <h1 className="rg-h1">{t("faqPage.title")}</h1>
          <p className="rg-lead">{t("faqPage.lead")}</p>
        </header>
        <nav aria-labelledby="rg-jump" className="rg-section">
          <p className="rg-small" id="rg-jump">
            {t("faqPage.jump")}
          </p>
          <ul className="rg-jump">
            {groups.map((group) => (
              <li key={group.id}>
                <a href={`#${group.id}`}>{t(`faqPage.groups.${group.id}`)}</a>
              </li>
            ))}
          </ul>
        </nav>
        {groups.map((group) => (
          <section aria-labelledby={`${group.id}-title`} className="rg-section rg-group" id={group.id} key={group.id}>
            <h2 className="rg-h2" id={`${group.id}-title`}>
              {t(`faqPage.groups.${group.id}`)}
            </h2>
            {group.items.map((item) => (
              <div className="rg-qa" key={item.q}>
                <h3 className="rg-h3">{item.q}</h3>
                <p className="rg-text">{item.a}</p>
              </div>
            ))}
          </section>
        ))}
        <GuideAsk />
      </div>
    </main>
  );
}
