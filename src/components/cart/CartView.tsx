"use client";

import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { Arrow } from "@/components/Arrow";
import { useCart } from "@/components/cart/CartProvider";
import { unitText } from "@/components/cart/unitText";
import { shippingCents } from "@/config/shipping";
import type { Locale } from "@/i18n/locales";
import { Link } from "@/i18n/navigation";
import { MAX_QUANTITY } from "@/lib/cart";
import { formatPrice } from "@/lib/money";
import { ShippingProgress } from "./ShippingProgress";
import { tieUnits } from "@/lib/tieUnits";

export function CartView({
  checkoutOpen,
  contact,
  priceNote,
  emptyExtra,
}: {
  checkoutOpen: boolean;
  contact: { phone: string; phoneHref: string; email: string; whatsapp: string | null };
  /** Pflichtangaben zum Preis (§ 19 UStG, Versandkosten), serverseitig gerendert */
  priceNote?: ReactNode;
  /** Server-Inhalt unter dem leeren Zustand (Bildkarten der Bereiche) */
  emptyExtra?: ReactNode;
}) {
  const t = useTranslations();
  const locale = useLocale() as Locale;
  const cart = useCart();
  const [announce, setAnnounce] = useState("");
  // Handy: Summe und nächster Schritt in einer ruhigen Leiste, solange der Knopf der Zusammenfassung nicht zu sehen ist
  const ctaRef = useRef<HTMLDivElement>(null);
  const [barVisible, setBarVisible] = useState(false);
  const hasItems = cart.ready && cart.items.length > 0;
  useEffect(() => {
    const anchor = ctaRef.current;
    if (!hasItems || !anchor || !("IntersectionObserver" in window)) return;
    // Oben verdeckt die Kopfzeile (72 px), unten zählt ein nur angeschnittener Knopf nicht als sichtbar
    // Nie über der Fußzeile: sobald sie kommt, tritt die Leiste zurück
    let ctaSeen = true;
    let footSeen = false;
    const update = () => setBarVisible(!ctaSeen && !footSeen);
    const observer = new IntersectionObserver(([entry]) => {
      ctaSeen = entry.isIntersecting;
      update();
    }, { rootMargin: "-72px 0px -56px 0px", threshold: 0 });
    observer.observe(anchor);
    const foot = document.querySelector(".af-foot");
    const footWatch = new IntersectionObserver(([entry]) => {
      footSeen = entry.isIntersecting;
      update();
    }, { threshold: 0 });
    if (foot) footWatch.observe(foot);
    return () => {
      observer.disconnect();
      footWatch.disconnect();
    };
  }, [hasItems]);

  if (!cart.ready) {
    return <p className="af-lead af-cartview">{t("common.loading")}</p>;
  }
  if (cart.items.length === 0) {
    return (
      <div className="af-empty">
        <p className="af-lead">{t("cart.empty")}</p>
        <Link className="af-cta-gold af-glass af-glass--gold" href="/kollektion">
          {t("hero.ctaCollection")} <Arrow />
        </Link>
        <p aria-live="polite" className="af-sr">
          {announce}
        </p>
        {emptyExtra}
      </div>
    );
  }
  // Die Warenkorbseite rechnet mit Versand nach Deutschland (Regeln aus config/shipping.ts); die Kasse rechnet je nach Land
  const shipping = shippingCents("DE", cart.subtotalCents) ?? 0;
  const total = cart.subtotalCents + shipping;
  const euCents = shippingCents("FR", cart.subtotalCents);

  return (
    <div className="af-cart">
      <div>
        <ul aria-label={t("checkout.items")} className="af-lines">
          {cart.items.map(({ product, quantity }) => (
            <li className="af-line" key={product.slug}>
              <Image alt="" height={118} sizes="92px" src={product.image} width={92} />
              <div>
                <Link href={`/produkt/${product.slug}`}>
                  <b>{tieUnits(product.name)}</b>
                </Link>
                <p className="af-note">{tieUnits(product.subtitle)}</p>
                {product.unit ? <p className="af-note">{unitText(t, product.unit, locale)}</p> : null}
                {product.unique ? <p className="af-unique">{t("cart.unique")}</p> : null}
                <div className="af-line__actions">
                  {product.unique ? null : (
                    <div className="af-qty">
                      <label className="af-note" htmlFor={`qty-${product.slug}`}>
                        {t("cart.quantity")}
                      </label>
                      <select className="af-ui-field af-ui-select" id={`qty-${product.slug}`} onChange={(event) => cart.setQuantity(product.slug, Number(event.target.value))} value={quantity}>
                        {Array.from({ length: MAX_QUANTITY }, (_, i) => i + 1).map((value) => (
                          <option key={value} value={value}>
                            {value}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                  <button
                    aria-label={t("cart.removeLabel", { name: product.name })}
                    className="af-line__remove"
                    onClick={() => {
                      cart.remove(product.slug);
                      setAnnounce(t("cart.removed", { name: product.name }));
                    }}
                    type="button"
                  >
                    {t("cart.remove")}
                  </button>
                </div>
              </div>
              <span className="af-card__price">{formatPrice(product.priceCents * quantity, locale)}</span>
            </li>
          ))}
        </ul>
        <p aria-live="polite" className="af-sr">
          {announce}
        </p>
        <p className="af-note" style={{ marginTop: 18 }}>
          {t("cart.storageNote")}
        </p>
      </div>

      <aside aria-label={t("cart.subtotal")} className="af-sum">
        <div className="af-sum__row">
          <span>{t("cart.subtotal")}</span>
          <span>{formatPrice(cart.subtotalCents, locale)}</span>
        </div>
        <div className="af-sum__row">
          <span>{t("cart.shippingDe")}</span>
          <span>{shipping === 0 ? t("checkout.shippingFree") : formatPrice(shipping, locale)}</span>
        </div>
        <div className="af-sum__row af-sum__total">
          <span>{t("cart.totalDe")}</span>
          <span>{formatPrice(total, locale)}</span>
        </div>
        {priceNote ? <div className="af-sum__vat">{priceNote}</div> : null}
        <ShippingProgress hideWhenFree subtotalCents={cart.subtotalCents} />
        <p className="af-note">{t("cart.shippingOther", { eu: euCents === null ? "" : formatPrice(euCents, locale) })}</p>
        {checkoutOpen ? (
          <div ref={ctaRef}>
            <Link className="af-cta-band af-glass af-glass--gold" href="/kasse">
              {t("cart.toCheckout")} <Arrow />
            </Link>
          </div>
        ) : (
          <div className="af-stack" ref={ctaRef} style={{ "--gap": "14px" } as React.CSSProperties}>
            <h2 className="af-h3">{t("cart.inquiryTitle")}</h2>
            <p className="af-note">{t("cart.inquiryLead")}</p>
            <Link className="af-cta-band af-glass af-glass--gold" href={{ pathname: "/anfrage", query: { thema: "bestellung" } }}>
              {t("cart.inquiryCta")} <Arrow />
            </Link>
            <p className="af-note">
              <a className="af-link" href={`tel:${contact.phoneHref}`}>
                {contact.phone}
              </a>
              {" · "}
              <a className="af-link" href={`mailto:${contact.email}`}>
                {contact.email}
              </a>
              {contact.whatsapp ? (
                <>
                  {" · "}
                  <a className="af-link" href={contact.whatsapp} rel="noopener noreferrer" target="_blank">
                    WhatsApp
                  </a>
                </>
              ) : null}
            </p>
          </div>
        )}
      </aside>

      <div aria-hidden={!barVisible} aria-label={t("cart.total")} className="af-sticky af-zone-light af-cartbar" data-visible={barVisible} inert={!barVisible} role="region">
        <div className="af-sticky__info">
          <span className="af-cartbar__label">{t("cart.total")}</span>
          <span className="af-sticky__price">{formatPrice(total, locale)}</span>
        </div>
        <Link className="af-sticky__btn af-glass af-glass--gold" href={checkoutOpen ? "/kasse" : { pathname: "/anfrage", query: { thema: "bestellung" } }}>
          {checkoutOpen ? t("cart.toCheckout") : t("cart.inquiryCta")}
        </Link>
      </div>
    </div>
  );
}
