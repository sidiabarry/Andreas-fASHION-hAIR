"use client";

import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import type { ReactNode } from "react";

import { useCart } from "@/components/cart/CartProvider";
import { Link } from "@/i18n/navigation";

/**
 * Feste Kaufleiste am Handy: sichtbar, solange der Hauptknopf nicht zu sehen ist (davor und danach).
 * Am Handy steht der Hauptknopf im ersten Bildschirm; passt er dort nicht hin (kleine oder quer gehaltene Geräte,
 * Tablets), ist die Leiste von Anfang an da, damit der nächste Schritt nie fehlt.
 * Beobachtet das Element mit der Kennung `buy-anchor`.
 */
export function StickyBuyBar({ slug, unique, price, unitLine, name, available, ask }: { slug: string; unique: boolean; price: string; unitLine?: string; name: string; available: boolean; /** Ruhiger Nebenweg (WhatsApp-Symbol), Regel 1/2 in besucher.md */ ask?: ReactNode }) {
  const t = useTranslations("product");
  const cart = useCart();
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const anchor = document.getElementById("buy-anchor");
    if (!anchor || !("IntersectionObserver" in window)) return;
    // Oben verdeckt die Kopfzeile (72 px), unten zählt ein nur angeschnittener Knopf nicht als sichtbar
    const observer = new IntersectionObserver(([entry]) => setVisible(!entry.isIntersecting), { rootMargin: "-72px 0px -56px 0px", threshold: 0 });
    observer.observe(anchor);
    return () => observer.disconnect();
  }, []);
  const inCart = cart.ready && unique && cart.has(slug);
  return (
    <div aria-hidden={!visible} aria-label={t("stickyLabel")} className="af-sticky af-zone-light" data-visible={visible} inert={!visible} role="region">
      <div className="af-sticky__info">
        <span className="af-sticky__name">{name}</span>
        <span className="af-card__price">{price}</span>
        {unitLine ? <span className="af-note af-sticky__unit">{unitLine}</span> : null}
      </div>
      {ask}
      {!available ? null : inCart ? (
        <Link className="af-sticky__btn af-glass af-glass--gold af-glass--lens af-glass--caps" href="/warenkorb">
          {t("toCart")}
        </Link>
      ) : (
        <button className="af-sticky__btn af-glass af-glass--gold af-glass--lens af-glass--caps" data-magnetic="" onClick={() => cart.add(slug)} type="button">
          {t("addToCart")}
        </button>
      )}
    </div>
  );
}
