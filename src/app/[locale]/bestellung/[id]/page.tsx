import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { legalFor } from "@/content/legal-registry";

import Image from "next/image";

import { Arrow } from "@/components/Arrow";
import { BankTransfer } from "@/components/cart/BankTransfer";
import { Logo } from "@/components/Logo";
import { toLegalCompany } from "@/config/legal-company";
import { company } from "@/config/company";
import { deliveryParams, zoneForCountry } from "@/config/shipping";
import { getProduct, productText } from "@/data/catalog";
import type { Locale } from "@/i18n/locales";
import { Link } from "@/i18n/navigation";
import { formatPrice } from "@/lib/money";
import { pageMetadata } from "@/lib/seo";
import { fillTemplate } from "@/server/mail";
import { siteMode } from "@/server/mode";
import { tokenMatches } from "@/server/security";
import { store } from "@/server/db";

import "@/components/cart/checkout.css";

export async function generateMetadata({ params }: PageProps<"/[locale]/bestellung/[id]">): Promise<Metadata> {
  const { locale, id } = await params;
  const t = await getTranslations({ locale, namespace: "order" });
  return { ...pageMetadata({ locale: locale as Locale, noindex: true, path: `/bestellung/${id}`, title: t("metaTitle") }), referrer: "no-referrer" };
}

export default async function OrderPage({ params, searchParams }: PageProps<"/[locale]/bestellung/[id]">) {
  const { locale: raw, id } = await params;
  const locale = raw as Locale;
  setRequestLocale(locale);
  const { code } = await searchParams;
  const t = await getTranslations({ locale });
  const mode = siteMode();

  const order = (mode.demo || mode.checkoutOpen) && /^AF-[A-Z0-9]{6}$/.test(id) ? await store().getOrder(id).catch(() => null) : null;
  const valid = order && typeof code === "string" && code.length > 20 && tokenMatches(code, order.tokenHash);

  if (!order || !valid) {
    return (
      <main className="af-page af-zone-light" data-zone="light">
        <div className="af-wrap af-empty">
          <h1 className="af-h2 af-shop-title">{t("order.notFound")}</h1>
          <p className="af-lead">{mode.demo ? t("order.demoGone") : t("order.notFoundLead")}</p>
          <Link className="af-cta-line" href="/kollektion">
            {t("notFound.cta")}
          </Link>
        </div>
      </main>
    );
  }

  const legal = legalFor(locale);
  const texts = legal.checkoutTextsFor(toLegalCompany());
  const first = order.customer.name.split(" ")[0];
  const delivery = deliveryParams();
  const countryName = new Intl.DisplayNames([locale], { type: "region" }).of(order.customer.country) ?? order.customer.country;

  return (
    <main className="af-page af-zone-light af-orderpage" data-zone="light">
      <div className="af-wrap" style={{ maxWidth: 860 }}>
        <Logo size={64} variant="mark" />
        <p className="af-mono" style={{ hyphens: "manual", marginTop: 28 }}>
          {t.rich("order.number", { id: order.id, n: (chunks) => <span className="af-nowrap">{chunks}</span> })}
        </p>
        <h1 className="af-h1 af-shop-title" style={{ marginTop: 16 }}>
          {t("order.thanks", { name: first })}
        </h1>
        <p className="af-lead" style={{ marginTop: 24 }}>
          {legal.lang === locale
            ? // Bestellnummer nie am Bindestrich umbrechen; normaler Bindestrich bleibt, damit sie sich kopieren lässt (Verwendungszweck)
              fillTemplate(texts.confirmationNotice, { name: first })
                .split("{orderNo}")
                .flatMap((part, i) => (i === 0 ? [part] : [<span className="af-nowrap" key={i}>{order.id}</span>, part]))
            : t("order.lead", { email: order.customer.email })}
        </p>
        <p className="af-msg" data-kind={order.mailCustomer === "gesendet" ? "ok" : "info"} role="status" style={{ marginTop: 22 }}>
          {order.mailCustomer === "gesendet" ? t("order.mailSent") : t("order.mailNotSent")}
        </p>

        <ol aria-label={t("order.stepsLabel")} className="af-orderflow">
          <li data-done="">
            <b>{t("order.step1Title")}</b>
            <span>{t("order.step1Text")}</span>
          </li>
          <li>
            <b>{t("order.step2Title")}</b>
            <span>{t("order.step2Text")}</span>
          </li>
          <li>
            <b>{t("order.step3Title")}</b>
            <span>{t("order.step3Text", zoneForCountry(order.customer.country).id === "de" ? { from: delivery.from, to: delivery.to } : { from: delivery.euFrom, to: delivery.euTo })}</span>
          </li>
        </ol>

        <section aria-label={t("checkout.items")} className="af-sum" style={{ marginTop: 32, position: "static" }}>
          {order.lines.map((line) => {
            const product = getProduct(line.slug);
            const name = product ? `${productText(product, locale).name}, ${productText(product, locale).subtitle}` : line.name;
            return (
              <div className="af-ksum__line" key={line.slug}>
                {product ? <Image alt="" className="af-ksum__img" height={72} sizes="56px" src={product.image} width={56} /> : <span />}
                <span className="af-ksum__name">
                  {line.quantity > 1 ? `${line.quantity} × ` : ""}
                  {name}
                </span>
                <span className="af-ksum__price">{formatPrice(line.totalCents, locale)}</span>
              </div>
            );
          })}
          <div className="af-sum__row">
            <span>{t("cart.shipping")}</span>
            <span>{order.shippingCents === 0 ? t("checkout.shippingFree") : formatPrice(order.shippingCents, locale)}</span>
          </div>
          <div className="af-sum__row af-sum__total">
            <span>{t("checkout.total")}</span>
            <span>{formatPrice(order.totalCents, locale)}</span>
          </div>
          <p className="af-note">
            {t("checkout.deliveryAddress")}: {order.customer.name}, {order.customer.street}, {order.customer.postalCode} {order.customer.city}, {countryName}
          </p>
        </section>

        <BankTransfer locale={locale} orderId={order.id} totalCents={order.totalCents} />

        <section aria-labelledby="widerruf-title" className="af-review" style={{ marginTop: 28 }}>
          <h2 className="af-h3" id="widerruf-title">
            {t("order.withdrawTitle")}
          </h2>
          <p className="af-note">{t("order.withdrawText")}</p>
          <Link className="af-cta-line" href={{ pathname: "/widerruf/erklaeren", query: { bestellung: order.id } }} style={{ justifySelf: "start" }}>
            {legal.lang === locale ? texts.withdrawalButtonLabel : t("footer.withdraw")}
          </Link>
        </section>

        <section aria-labelledby="order-contact" className="af-review" style={{ marginTop: 28 }}>
          <h2 className="af-h3" id="order-contact">
            {t("order.contactTitle")}
          </h2>
          <p className="af-note">
            <a className="af-link" href={`tel:${company.phoneHref}`}>
              {company.phone}
            </a>
            {" · "}
            <a className="af-link" href={`mailto:${company.email}`}>
              {company.email}
            </a>
          </p>
        </section>

        <p className="af-note" style={{ marginTop: 22 }}>
          {t("order.print")}
        </p>
        <div className="af-hero-actions" style={{ marginTop: 28 }}>
          <Link className="af-cta-line" href="/kollektion">
            {t("order.careCta")} <Arrow />
          </Link>
        </div>
      </div>
    </main>
  );
}
