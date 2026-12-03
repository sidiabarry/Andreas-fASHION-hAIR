import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { Arrow } from "@/components/Arrow";
import { homeValues } from "@/components/home/values";
import { JsonLd } from "@/components/JsonLd";
import { OpenDetailsOnWide } from "@/components/pdp/OpenDetailsOnWide";
import { GuideAsk } from "@/components/ratgeber/GuideAsk";
import { GuideJump } from "@/components/ratgeber/GuideJump";
import { emph, ROMAN } from "@/components/ratgeber/shared";
import { VISIBLE_CATEGORY_IDS } from "@/data/catalog";
import { faqGroups, priceRanges } from "@/data/guide";
import type { FaqGroupId } from "@/data/guide";
import type { Locale } from "@/i18n/locales";
import { Link } from "@/i18n/navigation";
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

  // Ein leiser Weg je Gruppe, nur mit vorhandenen Texten (Zahlung: keiner)
  const ways: Partial<Record<FaqGroupId, { href: string; label: string; hash?: true } | null>> = {
    advice: { hash: true, href: "#beratung", label: t("guide.askJump") },
    extensions: { href: "/ratgeber#rg-table", label: t("guide.tableTitle") },
    pieces: VISIBLE_CATEGORY_IDS.includes("topper") ? { href: "/kollektion?kategorie=topper", label: t("categories.topper.label") } : null,
    returns: { href: "/widerruf", label: t("footer.withdrawal") },
    shipping: { href: "/versand-und-zahlung", label: t("footer.shipping") },
  };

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
        <header className="rg-head rg-head--faq">
          <p className="rg-eyebrow">{t("faqPage.kicker")}</p>
          <h1 className="rg-title--page">{emph(t("faqPage.titleEm"))}</h1>
          <p className="rg-lead">{t("faqPage.lead")}</p>
          <a className="rg-link" href="#beratung">
            {t("guide.askJump")} <Arrow />
          </a>
        </header>

        {/* Am Schreibtisch alle Antworten offen (lesen, vergleichen, im Text suchen), am Handy Akkordeon; ohne JavaScript überall Akkordeon */}
        <div className="rg-faq">
          <GuideJump
            items={groups.map((group, index) => ({ href: `#${group.id}`, key: group.id, label: t(`faqPage.groups.${group.id}`), num: ROMAN[index] }))}
            label={t("faqPage.jump")}
            variant="list"
          />
          <div className="rg-faq__groups">
            {groups.map((group, groupIndex) => {
              const way = ways[group.id];
              return (
                <section aria-labelledby={`${group.id}-title`} className="rg-group" id={group.id} key={group.id}>
                  <h2 className="rg-h2" id={`${group.id}-title`}>
                    <span aria-hidden="true" className="rg-num">
                      {ROMAN[groupIndex]}
                    </span>
                    <span>{t(`faqPage.groups.${group.id}`)}</span>
                  </h2>
                  <div className="af-faq">
                    {group.items.map((item, itemIndex) => (
                      <details key={item.q} open={groupIndex === 0 && itemIndex === 0}>
                        <summary>
                          <h3 className="af-faq__q rg-q">{item.q}</h3>
                          <i aria-hidden="true" className="rg-plus" />
                        </summary>
                        <p className="rg-text">{item.a}</p>
                      </details>
                    ))}
                  </div>
                  {way ? (
                    way.hash ? (
                      <a className="rg-link rg-group__way" href={way.href}>
                        {way.label} <Arrow />
                      </a>
                    ) : (
                      <Link className="rg-link rg-group__way" href={way.href}>
                        {way.label} <Arrow />
                      </Link>
                    )
                  ) : null}
                </section>
              );
            })}
          </div>
        </div>
        <OpenDetailsOnWide keepOpen minWidth={761} selector=".rg-faq details" />

        <GuideAsk />
      </div>
    </main>
  );
}
