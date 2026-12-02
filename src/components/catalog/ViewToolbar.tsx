"use client";

import { useTranslations } from "next-intl";

import { useCatalogTools } from "./CatalogTools";
import type { LightMode } from "./CatalogTools";

/**
 * Werkzeuge bei den Bildern (Strang G, 3.3): KI-Hinweis (Pflicht) links, Lichtvorschau (Modul 5) als
 * ruhige Textknöpfe rechts, daneben der Farbabgleich (`children`). Feste Höhe, damit beim Filtern nichts springt.
 */
export function ViewToolbar({ note, children }: { note: string; children?: React.ReactNode }) {
  const t = useTranslations("cat");
  const { light, setLight } = useCatalogTools();
  const lights: { id: LightMode; label: string }[] = [
    { id: "day", label: t("lightDay") },
    { id: "warm", label: t("lightWarm") },
    { id: "office", label: t("lightOffice") },
  ];
  return (
    <div aria-label={t("toolsLabel")} className="kf-tools" role="group">
      <p className="kf-tools__note">{note}</p>
      <div className="kf-tools__right">
        <div aria-label={t("lightLabel")} className="kf-light" role="group" title={t("lightNote")}>
          <span aria-hidden="true" className="kf-micro">
            {t("lightLabel")}
          </span>
          {lights.map((l) => (
            <button aria-pressed={light === l.id} className="kf-light__btn" key={l.id} onClick={() => setLight(l.id)} type="button">
              {l.label}
            </button>
          ))}
        </div>
        {children}
      </div>
    </div>
  );
}
