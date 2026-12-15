import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";

import { legalFor } from "@/content/legal-registry";
import type { LegalPageId } from "@/content/legal-registry";
import { company, missingCompanyFields } from "@/config/company";
import { toLegalCompany } from "@/config/legal-company";
import type { Locale } from "@/i18n/locales";
import { Link } from "@/i18n/navigation";
import { siteMode } from "@/server/mode";

type Props = {
  locale: Locale;
  title: string;
  page: LegalPageId;
  /** Pflichtfelder, die für diese Seite relevant sind */
  fields?: string[];
  children?: ReactNode;
  /** Kurzüberblick vor dem Rechtstext (z. B. „Auf einen Blick“ bei Versand und Zahlung) */
  intro?: ReactNode;
};

/** Die Rechtsseiten untereinander, in der Reihenfolge der Fußzeile (Beschriftungen aus `footer.*`). */
const LEGAL_WAYS = [
  { href: "/impressum", key: "imprint", page: "impressum" },
  { href: "/datenschutz", key: "privacy", page: "datenschutz" },
  { href: "/agb", key: "terms", page: "agb" },
  { href: "/widerruf", key: "withdrawal", page: "widerruf" },
  { href: "/versand-und-zahlung", key: "shipping", page: "versand-zahlung" },
] as const;

/**
 * Rahmen für Rechtstexte. Deutsch ist maßgeblich. Übersetzungen des Rechtsagenten tragen den
 * Hinweis auf die deutsche Fassung selbst; fehlt eine Übersetzung, wird die deutsche Fassung mit
 * Hinweis in der Seitensprache gezeigt.
 *
 * Gestaltung (Atelier Royal): links Titel und die übrigen Rechtsseiten (am Desktop stehend), rechts der Text in
 * Lesesatz mit höchstens 62 Zeichen, Zwischentitel in Display mit Haarlinie.
 */
export async function LegalPage({ locale, title, page, fields = [], children, intro }: Props) {
  const t = await getTranslations({ locale, namespace: "legal" });
  const tf = await getTranslations({ locale, namespace: "footer" });
  const mode = siteMode();
  const legal = legalFor(locale);
  const Content = legal.pages[page];
  const missing = missingCompanyFields(company).filter((m) => m.blocking && (fields.includes(m.field) || m.legal));
  return (
    <main className="af-page af-zone-light af-legal" data-zone="light">
      <div className="af-wrap af-legal__grid">
        <header className="af-legal__head">
          <p className="af-mono">{tf("legal")}</p>
          <h1 className="af-h1">{title}</h1>
          <nav aria-label={tf("legal")} className="af-legal__ways">
            <ul>
              {LEGAL_WAYS.map((way) => (
                <li key={way.page}>
                  <Link aria-current={way.page === page ? "page" : undefined} href={way.href}>
                    {tf(way.key)}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </header>
        <div className="af-legal__body">
          {locale !== "de" && !legal.translated ? (
            <p className="af-msg af-legal-note" data-kind="info">
              {t("germanBinding")}
            </p>
          ) : null}
          {mode.demo && missing.length ? (
            <div className="af-devnote" role="note">
              <strong>{t("devTitle")}</strong>
              <p style={{ margin: "6px 0 0" }}>{t("devText")}</p>
              <ul>
                {missing.map((m) => (
                  <li key={m.field}>
                    <code>{m.field}</code>: {m.why}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          {intro}
          <div className="af-prose" lang={legal.lang}>
            <Content company={toLegalCompany(undefined, legal.lang)} />
          </div>
          {children}
        </div>
      </div>
    </main>
  );
}
