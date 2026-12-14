import { getTranslations } from "next-intl/server";

/**
 * Sichtbarer Hinweis im Demo-Modus (Entwicklung/Vorschau). In Production nie gerendert.
 * Auf allen Breiten nur das kleine Schild „Demo“ unten links, damit es keine Inhalte verdeckt; der Erklärtext
 * steht für Screenreader im Schild und als Tooltip im title.
 */
export async function DemoBanner() {
  const t = await getTranslations("common");
  return (
    <aside aria-label={t("demoLabel")} className="af-demo" title={t("demoText")}>
      <b>{t("demoLabel")}</b>
      <span className="af-demo__text"> {t("demoText")}</span>
    </aside>
  );
}
