import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { JsonLd } from "@/components/JsonLd";
import { ShippingGlance } from "@/components/product/ShippingGlance";
import { LegalPage } from "@/components/site/LegalPage";
import { company } from "@/config/company";
import type { Locale } from "@/i18n/locales";
import { shippingServiceJsonLd } from "@/lib/jsonld";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[locale]/versand-und-zahlung">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "legal" });
  return pageMetadata({ description: t("shippingDescription"), locale: locale as Locale, path: "/versand-und-zahlung", title: t("shipping") });
}

export default async function VersandUndZahlungPage({ params }: PageProps<"/[locale]/versand-und-zahlung">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "legal" });
  const tf = await getTranslations({ locale, namespace: "footer" });
  return (
    <LegalPage
      page="versand-zahlung"
      fields={[]}
      intro={<ShippingGlance locale={locale as Locale} />}
      locale={locale as Locale}
      title={t("shipping")}
    >
      {company.shippingCarrier ? <JsonLd data={shippingServiceJsonLd({ name: tf("shippedWith", { carrier: company.shippingCarrier }) })} /> : null}
    </LegalPage>
  );
}
