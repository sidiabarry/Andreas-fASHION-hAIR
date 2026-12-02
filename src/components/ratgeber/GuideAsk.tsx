import { getTranslations } from "next-intl/server";

import { Arrow } from "@/components/Arrow";
import { company } from "@/config/company";
import { Link } from "@/i18n/navigation";

/**
 * Beratung am Ende jedes Ratgebertexts: eine Hauptaktion (WhatsApp, falls vorhanden), daneben das Anfrageformular.
 * WhatsApp ist ein externer Dienst: Hinweis sichtbar, Daten fließen erst beim Antippen.
 */
export async function GuideAsk({ topic, product }: { topic?: "extensions"; product?: string }) {
  const t = await getTranslations();
  const query: Record<string, string> = {};
  if (topic) query.thema = topic;
  if (product) query.produkt = product;
  return (
    <section aria-labelledby="rg-ask-title" className="rg-ask">
      <h2 className="rg-h2" id="rg-ask-title">
        {t("guide.askTitle")}
      </h2>
      <p className="rg-text">{t("guide.askText")}</p>
      <div className="rg-ask__actions">
        {company.social.whatsapp ? (
          <a className="af-cta-gold af-glass af-glass--gold" href={company.social.whatsapp} rel="noopener noreferrer" target="_blank">
            {t("contact.whatsapp")}
            <span className="af-sr"> {t("common.newTab")}</span>
          </a>
        ) : null}
        <Link className="rg-line" href={{ pathname: "/anfrage", query }}>
          {t("guide.askForm")} <Arrow />
        </Link>
      </div>
      {company.social.whatsapp ? <p className="rg-small">{t("contact.whatsappNote")}</p> : null}
    </section>
  );
}
