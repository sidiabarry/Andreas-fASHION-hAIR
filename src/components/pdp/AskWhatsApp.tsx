"use client";

import { useTranslations } from "next-intl";

import { useShopPrefs } from "@/components/site/ShopPreferences";
import { buildAndreaWhatsAppUrl } from "@/lib/whatsapp";
import type { WhatsAppContext, WhatsAppLabels } from "@/lib/whatsapp";

/** Modul 19: WhatsApp mit Kontext (Stück, Preis, Maße und, falls eingestellt, Körpergröße). */
export function AskWhatsApp({ phoneHref, ctx, short = false, icon = false }: { phoneHref: string; ctx: WhatsAppContext; short?: boolean; icon?: boolean }) {
  const t = useTranslations("product");
  const c = useTranslations("common");
  const m = useTranslations("product.waMessage");
  const prefs = useShopPrefs();
  const labels: WhatsAppLabels = {
    base: (value) => m("base", { value }),
    greeting: m("greeting"),
    height: (value) => m("height", { value }),
    length: (value) => m("length", { value }),
    question: m("question"),
  };
  const href = buildAndreaWhatsAppUrl(phoneHref, { ...ctx, heightCm: prefs.heightCm }, labels);
  if (icon) {
    // Ruhiger Nebenweg in der Kaufleiste: nur Symbol, Name für Screenreader und Tooltip
    return (
      <a aria-label={`${t("askWhatsappShort")} (${c("newTab")})`} className="af-ask-icon" href={href} rel="noopener noreferrer" target="_blank" title={t("askWhatsappShort")}>
        <svg aria-hidden="true" focusable="false" height="22" viewBox="0 0 24 24" width="22">
          <path d="M4.5 19.5 5.6 16A8 8 0 1 1 8.3 18.6Z" fill="none" stroke="currentColor" strokeLinejoin="round" strokeWidth="1.6" />
          <path d="M9 10.5h6M9 13.5h4" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.6" />
        </svg>
      </a>
    );
  }
  return (
    <a className="af-chip" href={href} rel="noopener noreferrer" target="_blank">
      <span>{t(short ? "askWhatsappShort" : "askWhatsapp")}</span>
      <span className="af-sr"> {c("newTab")}</span>
    </a>
  );
}
