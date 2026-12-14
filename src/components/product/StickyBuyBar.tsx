"use client";

import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import type { ReactNode } from "react";

import { useCart } from "@/components/cart/CartProvider";
import { Link } from "@/i18n/navigation";
import { tieUnits } from "@/lib/tieUnits";

/**
 * Feste Kaufleiste bis 900 px: erscheint erst, wenn der Hauptknopf nach oben aus dem Bild gescrollt ist, und
 * verschwindet wieder, sobald die Fußzeile kommt. So stehen nie zwei Kaufknöpfe im selben Bildschirm und die Leiste
 * liegt nie über der Fußzeile (Atelier Royal). Beobachtet das Element mit der Kennung `buy-anchor` und `.af-foot`.
 */
export function StickyBuyBar({ slug, unique, price, unitLine, name, available, ask }: { slug: string; unique: boolean; price: string; unitLine?: string; name: string; available: boolean; /** Ruhiger Nebenweg (WhatsApp-Symbol), Regel 1/2 in besucher.md */ ask?: ReactNode }) {
  const t = useTranslations("product");
  const cart = useCart();
  const [passed, setPassed] = useState(false);
  const [footer, setFooter] = useState(false);
  useEffect(() => {
    const anchor = document.getElementById("buy-anchor");
    if (!anchor || !("IntersectionObserver" in window)) return;
    // Oben verdeckt die Kopfzeile (72 px): Der Knopf gilt als vorbei, sobald er ganz darüber liegt
    const observer = new IntersectionObserver(([entry]) => setPassed(!entry.isIntersecting && entry.boundingClientRect.top < 72), { rootMargin: "-72px 0px 0px 0px", threshold: 0 });
    observer.observe(anchor);
    const foot = document.querySelector(".af-foot");
    const footWatch = new IntersectionObserver(([entry]) => setFooter(entry.isIntersecting), { threshold: 0 });
    if (foot) footWatch.observe(foot);
    return () => {
      observer.disconnect();
      footWatch.disconnect();
    };
  }, []);
  const visible = passed && !footer;
  const inCart = cart.ready && unique && cart.has(slug);
  return (
    <div aria-hidden={!visible} aria-label={t("stickyLabel")} className="af-sticky af-zone-light" data-visible={visible} inert={!visible} role="region">
      <div className="af-sticky__info">
        <span className="af-sticky__name">{tieUnits(name)}</span>
        <span className="af-sticky__price">{price}</span>
        {unitLine ? <span className="af-note af-sticky__unit">{unitLine}</span> : null}
      </div>
      {ask}
      {!available ? null : inCart ? (
        <Link className="af-sticky__btn af-glass af-glass--gold" href="/warenkorb">
          {t("toCart")}
        </Link>
      ) : (
        <button className="af-sticky__btn af-glass af-glass--gold" onClick={() => cart.add(slug)} type="button">
          {t("addToCart")}
        </button>
      )}
    </div>
  );
}
