import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { JsonLd } from "@/components/JsonLd";
import { InquiryForm } from "@/components/forms/InquiryForm";
import { InquiryReference, inquiryReference } from "@/components/forms/InquiryReference";
import { ContactLinks } from "@/components/site/ContactLinks";
import { company } from "@/config/company";
import { toLegalCompany } from "@/config/legal-company";
import { legalFor } from "@/content/legal-registry";
import type { Locale } from "@/i18n/locales";
import { breadcrumbJsonLd, contactPageJsonLd } from "@/lib/jsonld";
import { pageMetadata, siteUrl } from "@/lib/seo";
import { INQUIRY_TOPICS } from "@/lib/validation";
import type { InquiryTopic } from "@/lib/validation";
import { siteMode } from "@/server/mode";

export async function generateMetadata({ params }: PageProps<"/[locale]/anfrage">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "inquiry" });
  return pageMetadata({ description: t("metaDescription"), locale: locale as Locale, path: "/anfrage", title: t("metaTitle") });
}

export default async function InquiryPage({ params, searchParams }: PageProps<"/[locale]/anfrage">) {
  const { locale: raw } = await params;
  const locale = raw as Locale;
  setRequestLocale(locale);
  const query = await searchParams;
  const t = await getTranslations({ locale, namespace: "inquiry" });
  const tc = await getTranslations({ locale, namespace: "common" });
  const topic: InquiryTopic = INQUIRY_TOPICS.includes(query.thema as InquiryTopic) ? (query.thema as InquiryTopic) : "beratung";
  // Bezugsstück von der Produktseite (?ref=Katalognummer); ohne gültige Nummer gilt der bisherige Freitext ?produkt=
  const reference = inquiryReference(query.ref);
  const product = reference ? "" : typeof query.produkt === "string" ? query.produkt.slice(0, 160) : "";
  const mode = siteMode();
  const available = mode.demo || mode.inquiry;

  return (
    <main className="af-page af-zone-light" data-zone="light">
      <JsonLd
        data={contactPageJsonLd({
          description: t("metaDescription"),
          locale,
          name: t("metaTitle"),
          url: `${siteUrl()}/${locale}/anfrage`,
        })}
      />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: tc("home"), path: `/${locale}` },
          { name: t("metaTitle"), path: `/${locale}/anfrage` },
        ])}
      />
      <div className="af-wrap af-pdp">
        <div className="af-stack af-inquiry-intro">
          <p className="af-mono">{t("kicker")}</p>
          <h1 className="af-h2">{t(`intro.${topic}.title`)}</h1>
          <p className="af-lead">{t(`intro.${topic}.lead`)}</p>
          {reference ? <InquiryReference locale={locale as Locale} product={reference.product} /> : null}
          {product ? <p className="af-only">{t("about", { product })}</p> : null}
          <h2 className="af-h3">{t("contactAlt")}</h2>
          <ContactLinks />
        </div>
        {available ? (
          <InquiryForm b2bNotice={legalFor(locale).checkoutTextsFor(toLegalCompany()).b2bNotice} ownerEmail={company.email} product={product} reference={reference?.product.id} topic={topic} />
        ) : (
          <div className="af-msg" data-kind="info" role="status">
            <h2 className="af-h3">{t("unavailableTitle")}</h2>
            <p>{t("unavailable")}</p>
          </div>
        )}
      </div>
    </main>
  );
}
