import { getTranslations } from "next-intl/server";

import { Arrow } from "@/components/Arrow";
import { ROMAN } from "@/components/ratgeber/shared";
import { company } from "@/config/company";
import { Link } from "@/i18n/navigation";

const STEPS = ["light", "photo", "answer"] as const;

/**
 * Foto-Beratung, letztes Kapitel jeder Ratgeber-Seite (Vorgabe J, 3.7): Haarlinie darüber, kein Kasten. Links Text und
 * der eine Goldknopf der Seite (WhatsApp; ohne Nummer wird das Formular zum Goldknopf), rechts drei Schritte.
 * WhatsApp ist ein externer Dienst: Hinweis sichtbar, Daten fließen erst beim Antippen. Kein h3 (Fragen-Seite: genau 17).
 */
export async function GuideAsk({ id = "beratung", topic, product }: { id?: string; topic?: "beratung" | "extensions" | "massanfertigung"; product?: string }) {
  const t = await getTranslations();
  const query: Record<string, string> = {};
  if (topic) query.thema = topic;
  if (product) query.produkt = product;
  const whatsapp = company.social.whatsapp;
  return (
    <section aria-labelledby={`${id}-title`} className="rg-ask" id={id}>
      <div className="rg-ask__copy">
        <p className="rg-eyebrow">{t("nav.consultation")}</p>
        <h2 className="rg-h2" id={`${id}-title`}>
          {t("guide.askTitle")}
        </h2>
        <p className="rg-lead">{t("guide.askText")}</p>
        <div className="rg-ask__actions">
          {whatsapp ? (
            <a className="af-cta-gold af-glass af-glass--gold" href={whatsapp} rel="noopener noreferrer" target="_blank">
              {t("contact.whatsapp")}
              <span className="af-sr"> {t("common.newTab")}</span>
            </a>
          ) : null}
          <Link className={whatsapp ? "rg-link" : "af-cta-gold af-glass af-glass--gold"} href={{ pathname: "/anfrage", query }}>
            {t("guide.askForm")} <Arrow />
          </Link>
        </div>
        {whatsapp ? <p className="rg-small">{t("contact.whatsappNote")}</p> : null}
      </div>
      <ol className="rg-steps">
        {STEPS.map((step, index) => (
          <li key={step}>
            <span aria-hidden="true" className="rg-num">
              {ROMAN[index]}
            </span>
            <b>{t(`extensions.colorSteps.${step}.title`)}</b>
            <span className="rg-small">{t(`extensions.colorSteps.${step}.text`)}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
