import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { JsonLd } from "@/components/JsonLd";
import { Link } from "@/i18n/navigation";
import { InquiryForm } from "@/components/forms/InquiryForm";
import { InquiryReference, inquiryReference } from "@/components/forms/InquiryReference";
import { ContactLinks } from "@/components/site/ContactLinks";
import { company } from "@/config/company";
import { deliveryParams } from "@/config/shipping";
import { toLegalCompany } from "@/config/legal-company";
import { legalFor } from "@/content/legal-registry";
import type { Locale } from "@/i18n/locales";
import { breadcrumbJsonLd, customServiceJsonLd } from "@/lib/jsonld";
import { pageMetadata, siteUrl } from "@/lib/seo";
import { siteMode } from "@/server/mode";

import "./massanfertigung.css";

/** Römische Ziffern der sechs Schritte (wie die Kapitelziffern der Extensions-Seite) */
const ROMAN = ["I", "II", "III", "IV", "V", "VI"];

export async function generateMetadata({ params }: PageProps<"/[locale]/massanfertigung">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "custom" });
  return pageMetadata({ description: t("lead"), locale: locale as Locale, path: "/massanfertigung", title: t("metaTitle") });
}

export default async function CustomPage({ params, searchParams }: PageProps<"/[locale]/massanfertigung">) {
  const { locale: raw } = await params;
  const locale = raw as Locale;
  setRequestLocale(locale);
  const query = await searchParams;
  const t = await getTranslations({ locale });
  // Bezugsstück von der Produktseite (?ref=Katalognummer); ohne gültige Nummer gilt der bisherige Freitext ?produkt=.
  // Nur Haarteile mit eigenem System (Topper, Perücke, Pony, Haarsystem), wie der Streifen auf der Produktseite;
  // Pflege oder Extensions als Bezug einer Maßanfertigung ergeben keinen Sinn und werden ignoriert.
  const found = inquiryReference(query.ref);
  const reference = found?.system ? found : null;
  const product = reference ? "" : typeof query.produkt === "string" ? query.produkt.slice(0, 120) : "";
  const mode = siteMode();
  const available = mode.demo || mode.inquiry;

  return (
    <main className="af-page mf">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: t("common.home"), path: `/${locale}` },
          { name: t("custom.title"), path: `/${locale}/massanfertigung` },
        ])}
      />
      <JsonLd
        data={customServiceJsonLd({
          description: t("custom.lead"),
          locale,
          name: t("custom.metaTitle"),
          serviceType: t("custom.kicker"),
          url: `${siteUrl()}/${locale}/massanfertigung`,
        })}
      />
      {/* Handy: Titel, gleich danach der Assistent, dann Lieferzeit und direkter Kontakt.
          Ab 981 px: links Titel und Hinweise (stehen beim Ausfüllen), rechts der Assistent. */}
      <div className="af-wrap mf-grid">
        <header className="mf-intro">
          <p className="af-mono mf-kicker">{t("custom.kicker")}</p>
          <h1 className="mf-title">{t("custom.title")}</h1>
          <p className="mf-lead">{t("custom.lead")}</p>
          {reference ? <InquiryReference locale={locale} product={reference.product} /> : null}
          {product ? <p className="af-only mf-only">{t("inquiry.about", { product })}</p> : null}
        </header>
        <div className="mf-form">
          {available ? (
            <InquiryForm
              b2bNotice={legalFor(locale).checkoutTextsFor(toLegalCompany()).b2bNotice}
              fixedTopic
              initialSystem={reference?.system}
              ownerEmail={company.email}
              product={product}
              reference={reference?.product.id}
              topic="massanfertigung"
              wizard
            />
          ) : (
            <div className="af-msg" data-kind="info" role="status">
              <h2 className="af-h3">{t("inquiry.unavailableTitle")}</h2>
              <p>{t("inquiry.unavailable")}</p>
            </div>
          )}
        </div>
        <aside className="mf-aside">
          {/* Die sechs Schritte als ruhige Vorschau (nur Desktop; am Handy zeigt der Assistent sie selbst) */}
          <ol className="mf-plan">
            {(["system", "length", "color", "structure", "amount", "contact"] as const).map((step, i) => (
              <li key={step}>
                <span aria-hidden="true" className="mf-plan__num">{ROMAN[i]}</span>
                <span>{t(`custom.steps.${step}.title`)}</span>
              </li>
            ))}
          </ol>
          <p className="mf-note">
            {t("custom.timing", deliveryParams())}{" "}
            <Link className="af-link" href="/widerruf">
              {t("home.concerns.returnsLink")}
            </Link>
          </p>
          <div className="mf-direct">
            <h2 className="mf-direct__title">{t("inquiry.contactAlt")}</h2>
            <ContactLinks />
          </div>
        </aside>
      </div>
    </main>
  );
}
