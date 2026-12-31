import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { Arrow } from "@/components/Arrow";
import { JsonLd } from "@/components/JsonLd";
import { OpenDetailsOnWide } from "@/components/pdp/OpenDetailsOnWide";
import { GuideAsk } from "@/components/ratgeber/GuideAsk";
import { GuideFacts } from "@/components/ratgeber/GuideFacts";
import { emph, ROMAN } from "@/components/ratgeber/shared";
import { company } from "@/config/company";
import type { Locale } from "@/i18n/locales";
import { Link } from "@/i18n/navigation";
import { breadcrumbJsonLd, faqJsonLd, FOUNDER_NAME, organizationJsonLd } from "@/lib/jsonld";
import { catalogPriceRange, pageMetadata, siteUrl } from "@/lib/seo";
import { soldSlugs } from "@/server/sold";

import "@/components/ratgeber/ratgeber.css";

type FactRow = { label: string; value: string };
type VisitItem = { title: string; text: string };
type FaqItem = { q: string; a: string };

export async function generateMetadata({ params }: PageProps<"/[locale]/atelier-iserlohn">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "atelier" });
  return pageMetadata({
    description: t("metaDescription"),
    locale: locale as Locale,
    path: "/atelier-iserlohn",
    title: t("metaTitle"),
  });
}

export default async function AtelierIserlohnPage({ params }: PageProps<"/[locale]/atelier-iserlohn">) {
  const { locale: raw } = await params;
  const locale = raw as Locale;
  setRequestLocale(locale);
  const t = await getTranslations({ locale });
  const sold = await soldSlugs();

  const facts = t.raw("atelier.facts") as FactRow[];
  const visitItems = t.raw("atelier.visitItems") as VisitItem[];
  const faqs = t.raw("atelier.faqs") as FaqItem[];

  return (
    <main className="af-page af-zone-light rg" data-zone="light">
      <JsonLd
        data={organizationJsonLd({
          aboutUrl: `${siteUrl()}/${locale}/ueber-andrea`,
          description: t("atelier.metaDescription"),
          priceRange: catalogPriceRange(sold, locale),
          slogan: t("meta.claim"),
        })}
      />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: t("common.home"), path: `/${locale}` },
          { name: t("footer.atelierIserlohn"), path: `/${locale}/atelier-iserlohn` },
        ])}
      />
      <JsonLd data={faqJsonLd(faqs)} />

      <div className="af-wrap rg-wrap">
        <div className="rg-at-head">
          <header className="rg-at-copy">
            <nav aria-label={t("common.breadcrumb")} className="af-crumb rg-crumb">
              <ol>
                <li>
                  <Link href="/">{t("common.home")}</Link>
                </li>
                <li aria-current="page">{t("footer.atelierIserlohn")}</li>
              </ol>
            </nav>
            <p className="rg-eyebrow">{t("atelier.kicker")}</p>
            <h1 className="rg-title--page">{emph(t("atelier.title"))}</h1>
            <p className="rg-lead">{t("atelier.lead")}</p>
            <div className="rg-at-actions">
              <Link className="af-cta-gold" href={{ pathname: "/anfrage", query: { thema: "beratung" } }}>
                {t("atelier.ctaPrimary")} <Arrow />
              </Link>
              <Link className="rg-link" href="/kollektion">
                {t("atelier.ctaSecondary")} <Arrow />
              </Link>
            </div>
            <p className="rg-small">
              {company.brandName} · {company.address.street}, {company.address.postalCode} {company.address.city}
            </p>
          </header>

          <figure className="rg-at-portrait">
            <div className="rg-at-portrait__box">
              <Image
                alt={t("about.portraitAlt")}
                fill
                priority
                quality={82}
                sizes="(max-width: 900px) 100vw, 40vw"
                src="/assets/content/andreia.jpg"
              />
            </div>
            <figcaption>
              <span className="rg-row">{FOUNDER_NAME}</span>
              <span className="rg-small">{t("about.schemaJobTitle")}</span>
            </figcaption>
          </figure>
        </div>

        <section aria-labelledby="at-facts-title" className="rg-at-band">
          <GuideFacts id="at-facts-title" rows={facts} title={t("atelier.factsTitle")} />
        </section>

        <section aria-labelledby="at-visit-title" className="rg-at-band">
          <h2 className="rg-h2" id="at-visit-title">
            {t("atelier.visitTitle")}
          </h2>
          <div className="rg-at-cards">
            {visitItems.map((item, idx) => (
              <div className="rg-at-card" key={item.title}>
                <div className="rg-at-card__head">
                  <span aria-hidden="true" className="rg-num">
                    {ROMAN[idx]}
                  </span>
                  <h3 className="rg-h3">{item.title}</h3>
                </div>
                <p className="rg-text">{item.text}</p>
              </div>
            ))}
          </div>
        </section>

        <section aria-labelledby="at-region-title" className="rg-at-region">
          <p className="rg-eyebrow">{t("atelier.kicker")}</p>
          <h2 className="rg-h2" id="at-region-title">
            {t("atelier.regionTitle")}
          </h2>
          <p className="rg-text">{t("atelier.regionText")}</p>
          <div className="rg-at-actions">
            <Link className="rg-link" href="/kontakt">
              {t("nav.contact")} <Arrow />
            </Link>
            <Link className="rg-link" href="/massanfertigung">
              {t("nav.custom")} <Arrow />
            </Link>
          </div>
        </section>

        <section aria-labelledby="at-faq-title" className="rg-topic-faq">
          <h2 className="rg-h2" id="at-faq-title">
            {t("atelier.faqTitle")}
          </h2>
          <div className="af-faq">
            {faqs.map((item, idx) => (
              <details key={item.q} open={idx === 0}>
                <summary>
                  <h3 className="af-faq__q rg-q">{item.q}</h3>
                  <i aria-hidden="true" className="rg-plus" />
                </summary>
                <p className="rg-text">{item.a}</p>
              </details>
            ))}
          </div>
          <OpenDetailsOnWide keepOpen minWidth={761} selector=".rg-topic-faq details" />
        </section>

        <GuideAsk topic="beratung" />
      </div>
    </main>
  );
}
