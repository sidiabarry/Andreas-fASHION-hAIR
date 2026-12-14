"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef } from "react";

import { Logo } from "@/components/Logo";
import { company } from "@/config/company";
import { Link } from "@/i18n/navigation";

import "../cart/checkout.css";

/**
 * Schlanker Kopf der Kasse: nur Logo (zur Startseite), Weg zurück zum Warenkorb und eine leise Hilfe.
 * Keine Navigation, kein Warenkorb-Symbol, kein Sprachmenü: kurz vor dem Kauf nichts, was wegführt.
 * Telefon, E-Mail und WhatsApp stammen ausschließlich aus src/config/company.ts.
 */
export function CheckoutBar({ whatsapp }: { whatsapp: string | null }) {
  const t = useTranslations();
  const help = useRef<HTMLDetailsElement>(null);
  // Hilfe schließt wie ein Menü: Klick daneben oder Escape (Fokus zurück auf „Hilfe“)
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const d = help.current;
      if (d?.open && !d.contains(event.target as Node)) d.open = false;
    };
    const onKey = (event: KeyboardEvent) => {
      const d = help.current;
      if (event.key !== "Escape" || !d?.open) return;
      d.open = false;
      d.querySelector("summary")?.focus();
    };
    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("click", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, []);
  return (
    <header className="af-nav af-nav--lean" data-scrolled="">
      <div className="af-wrap af-nav__in">
        <Link className="af-homelink" href="/">
          <Logo claim priority size={40} />
          <span className="af-sr"> – {t("common.home")}</span>
        </Link>
        <div className="af-kbar__right">
          <Link className="af-kbar__back" href="/warenkorb">
            {t("checkoutx.backToCart")}
          </Link>
          <details className="af-kbar__help" ref={help}>
            <summary>{t("checkoutx.help")}</summary>
            <ul>
              {whatsapp ? (
                <li>
                  <a href={whatsapp} rel="noopener noreferrer" target="_blank">
                    {t("nav.consultWhatsapp")}
                    <span className="af-sr"> {t("common.newTab")}</span>
                  </a>
                </li>
              ) : null}
              <li>
                <a href={`tel:${company.phoneHref}`}>
                  <span className="af-mono">{t("checkoutx.helpPhone")}</span> {company.phone}
                </a>
              </li>
              <li>
                <a href={`mailto:${company.email}`}>
                  <span className="af-mono">{t("checkoutx.helpEmail")}</span> {company.email}
                </a>
              </li>
            </ul>
          </details>
        </div>
      </div>
    </header>
  );
}
