"use client";

import { useLocale, useTranslations } from "next-intl";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

import { LOCALE_NAMES, LOCALES } from "@/i18n/locales";
import type { Locale } from "@/i18n/locales";

import { rememberLocale } from "./LocaleSwitcher";
import { useShopPrefs } from "./ShopPreferences";

/** Sprachen als feine Kürzel-Leiste (DE · EN · FR · ES). Cookie nur bei ausdrücklicher Wahl. */
export function LocaleLinks({ full = false }: { full?: boolean }) {
  const locale = useLocale() as Locale;
  const t = useTranslations("locale");
  const pathname = usePathname() ?? `/${locale}`;
  const rest = pathname.replace(/^\/[a-z]{2}(?=\/|$)/, "");
  return (
    <ul aria-label={t("label")} className="af-seg" data-full={full || undefined}>
      {LOCALES.map((code) => (
        <li key={code}>
          <a aria-current={code === locale ? "true" : undefined} href={`/${code}${rest}`} hrefLang={code} lang={code} onClick={() => rememberLocale(code)} title={LOCALE_NAMES[code]}>
            {full ? <span className="af-seg__name">{LOCALE_NAMES[code]}</span> : null}
            <span className="af-seg__code">{code}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

/** Maße cm/in als zwei Schaltflächen */
export function UnitSegment() {
  const t = useTranslations("shop");
  const { unit, setUnit } = useShopPrefs();
  return (
    <div className="af-seg" role="group">
      <button aria-label={t("showCm")} aria-pressed={unit === "cm"} onClick={() => setUnit("cm")} type="button">
        <span className="af-seg__code">cm</span>
      </button>
      <button aria-label={t("showInches")} aria-pressed={unit === "in"} onClick={() => setUnit("in")} type="button">
        <span className="af-seg__code">in</span>
      </button>
    </div>
  );
}

/** Desktop: „DE · cm“ öffnet ein kleines Feld mit Sprache und Maßen. Escape und Klick daneben schließen. */
export function PrefsMenu() {
  const locale = useLocale() as Locale;
  const t = useTranslations("nav");
  const { unit } = useShopPrefs();
  const ref = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const details = ref.current;
    if (!details) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && details.open) {
        details.open = false;
        details.querySelector("summary")?.focus();
      }
    };
    const onClick = (event: MouseEvent) => {
      if (details.open && !details.contains(event.target as Node)) details.open = false;
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("click", onClick);
    };
  }, []);

  return (
    <details className="af-prefs" ref={ref}>
      <summary aria-label={`${locale.toUpperCase()} · ${unit}, ${t("prefs")}`}>
        <svg aria-hidden="true" fill="none" height="15" viewBox="0 0 24 24" width="15">
          <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.4" />
          <path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3Z" stroke="currentColor" strokeWidth="1.4" />
        </svg>
        <span>
          {locale.toUpperCase()} · {unit}
        </span>
      </summary>
      <div className="af-prefs__panel">
        <p className="af-prefs__label">{t("language")}</p>
        <LocaleLinks full />
        <p className="af-prefs__label">{t("units")}</p>
        <UnitSegment />
      </div>
    </details>
  );
}
