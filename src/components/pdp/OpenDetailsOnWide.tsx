"use client";

import { useEffect } from "react";

/**
 * Detailbereiche am Desktop offen, am Handy zugeklappt (Baymard: am Desktop „Expanded Sections“, also alles allein
 * durch Scrollen erreichbar; am Handy bei langen Seiten zugeklappt). Der Server liefert sie zugeklappt,
 * ab der zweispaltigen Ansicht werden sie hier geöffnet. Das geschieht unterhalb des sichtbaren Bereichs, ohne Sprung.
 * Wird das Fenster breiter (Drehen des Tablets), öffnen sie sich ebenfalls.
 *
 * `keepOpen`: auf breiten Bildschirmen bleibt der Bereich offen. Ein `toggle`-Ereignis (Klick, Tastatur) öffnet ihn
 * sofort wieder, und die Kopfzeile ist dort kein eigener Tabulator-Halt (sie bedient dort nichts).
 */
export function OpenDetailsOnWide({ selector, minWidth = 901, keepOpen = false }: { selector: string; minWidth?: number; keepOpen?: boolean }) {
  useEffect(() => {
    const wide = window.matchMedia(`(min-width: ${minWidth}px)`);
    const list = [...document.querySelectorAll<HTMLDetailsElement>(selector)];
    const apply = () => {
      for (const el of list) {
        if (wide.matches) el.open = true;
        if (!keepOpen) continue;
        const summary = el.querySelector<HTMLElement>(":scope > summary");
        if (!summary) continue;
        if (wide.matches) summary.tabIndex = -1;
        else summary.removeAttribute("tabindex");
      }
    };
    const onToggle = (event: Event) => {
      const el = event.currentTarget as HTMLDetailsElement;
      if (wide.matches && !el.open) el.open = true;
    };
    apply();
    wide.addEventListener("change", apply);
    if (keepOpen) for (const el of list) el.addEventListener("toggle", onToggle);
    return () => {
      wide.removeEventListener("change", apply);
      if (keepOpen) for (const el of list) el.removeEventListener("toggle", onToggle);
    };
  }, [selector, minWidth, keepOpen]);
  return null;
}
