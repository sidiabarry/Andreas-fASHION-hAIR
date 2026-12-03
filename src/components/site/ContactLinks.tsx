import { getTranslations } from "next-intl/server";

import { company } from "@/config/company";

/**
 * Direkte Kontaktwege – immer verfügbar, auch ohne Formular. WhatsApp ist der natürliche nächste Schritt und steht
 * deshalb als Knopf (mind. 44 px) vorn; Telefon und E-Mail folgen als ruhige Zeilen mit voller Zielhöhe.
 */
export async function ContactLinks() {
  const t = await getTranslations("contact");
  const c = await getTranslations("common");
  return (
    <div className="af-contact-links">
      {company.social.whatsapp ? (
        <p className="af-contact-links__wa">
          <a className="af-chip" href={company.social.whatsapp} rel="noopener noreferrer" target="_blank">
            <span>{t("whatsapp")}</span>
            <span className="af-sr"> {c("newTab")}</span>
          </a>
        </p>
      ) : null}
      <ul>
        <li>
          <span className="af-mono">{t("phone")}</span>
          <a className="af-link" href={`tel:${company.phoneHref}`}>
            {company.phone}
          </a>
        </li>
        <li>
          <span className="af-mono">{t("email")}</span>
          <a className="af-link" href={`mailto:${company.email}`}>
            {company.email}
          </a>
        </li>
      </ul>
    </div>
  );
}
