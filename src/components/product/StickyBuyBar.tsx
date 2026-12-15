"use client";

import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import type { ReactNode } from "react";

import { useCart } from "@/components/cart/CartProvider";
import { Link } from "@/i18n/navigation";
import { tieUnits } from "@/lib/tieUnits";

/**
 * Feste Kaufleiste bis 900 px: steht, solange der Hauptknopf nicht im Bild ist (also schon im ersten Bildschirm, wo
 * Preis und Kaufweg sonst unter der Galerie liegen, und wieder, wenn er nach oben wegrollt). Sie verschwindet, sobald
 * der Knopf sichtbar wird oder die Fußzeile kommt. So stehen nie zwei Kaufknöpfe im selben Bildschirm und die Leiste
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
    // Oben verdeckt die Kopfzeile (72 px), unten die Leiste selbst (etwa 76 px): Was dahinter liegt, zählt nicht als sichtbar
    const observer = new IntersectionObserver(([entry]) => setPassed(!entry.isIntersecting), { rootMargin: "-72px 0px -76px 0px", threshold: 0 });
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
        {/* Packungsgröße und Grundpreis als zwei Teile: schmal bleibt nur der Grundpreis (eine Zeile), breit steht der Trenner per CSS dazwischen */}
        {unitLine ? (
          <span className="af-note af-sticky__unit">
            {unitLine.split(" · ").map((part, i, all) => (
              <span className={i === all.length - 1 ? "af-sticky__base" : "af-sticky__size"} key={part}>
                {part}
              </span>
            ))}
          </span>
        ) : null}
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
