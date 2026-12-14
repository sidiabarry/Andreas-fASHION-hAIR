"use client";

import { useTranslations } from "next-intl";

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
          <details className="af-kbar__help">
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
