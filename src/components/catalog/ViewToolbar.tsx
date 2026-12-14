"use client";

import { useTranslations } from "next-intl";

/**
 * Werkzeuge bei den Bildern (Strang G, 3.3): KI-Hinweis links (nur wenn inszenierte Bilder im Raster sind), daneben der
 * Farbabgleich (`children`). Die Lichtvorschau ist hier entfallen: Sie färbte alle Fotos und zeigte bei einem
 * farbkritischen Kauf Töne, die das Stück nicht hat (Prüfung Runde 4). Feste Höhe, damit beim Filtern nichts springt.
 */
export function ViewToolbar({ note, children }: { note?: string | null; children?: React.ReactNode }) {
  const t = useTranslations("cat");
  return (
    <div aria-label={t("toolsLabel")} className="kf-tools" role="group">
      {note ? <p className="kf-tools__note">{note}</p> : <span aria-hidden="true" />}
      {children ? <div className="kf-tools__right">{children}</div> : null}
    </div>
  );
}
