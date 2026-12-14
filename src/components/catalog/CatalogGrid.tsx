"use client";

import type { ReactNode } from "react";

import { useCatalogTools } from "./CatalogTools";

/**
 * Raster der Karten. Mit aktivem Farbabgleich stehen die nächsten Farben zuerst (nur Reihenfolge, nichts wird ausgeblendet).
 * `pause`: redaktionelle Pause über die ganze Rasterbreite nach `after` Karten (Moncler-Prinzip, Atelier Royal). Sie zeigt
 * nur vorhandene Bausteine und tritt zurück, solange der Farbabgleich die Reihenfolge bestimmt.
 */
export function CatalogGrid({ items, className, pause }: { items: { slug: string; node: ReactNode }[]; className: string; pause?: { after: number; node: ReactNode } }) {
  const { match } = useCatalogTools();
  const rank = match ? [...items].sort((a, b) => (match[b.slug] ?? -1) - (match[a.slug] ?? -1)).map((item) => item.slug) : null;
  const showPause = pause && !rank && items.length > pause.after;
  return (
    <div className={className}>
      {items.flatMap((item, index) => [
        <div className="af-gridcell" key={item.slug} style={rank ? { order: rank.indexOf(item.slug) } : undefined}>
          {item.node}
        </div>,
        ...(showPause && index === pause.after - 1
          ? [
              <div className="af-gridcell af-gridpause" key="pause">
                {pause.node}
              </div>,
            ]
          : []),
      ])}
    </div>
  );
}
