"use client";

import { useEffect } from "react";

/**
 * Zusatzverhalten der Filterleiste (Strang G, 3.4), ohne eigenes Markup. Ohne JavaScript funktioniert
 * alles über `<details>` und Links; hier kommt nur hinzu:
 * - Escape und Klick außerhalb schließen Aufklapper und Blatt, der Fokus kehrt zum Auslöser zurück;
 * - nur ein Aufklapper zugleich offen (Ersatz für `<details name>` in älteren Browsern);
 * - im Blatt bleibt der Fokus im Blatt, die Seite dahinter scrollt nicht, „Fertig“ schließt ohne Seitenwechsel;
 * - das Blatt bleibt nach einer Wahl offen (Trefferzahlen an den Optionen, „N Stücke zeigen“ schließt);
 * - nach einem Filterwechsel weiter unten auf der Seite beginnt die Ansicht wieder bei der Kategorie-Zeile;
 * - am Handy rollt die Kategorie-Zeile den gewählten Eintrag ins Bild.
 */
const LOCK = "data-kf-lock";
const FOCUSABLE = 'a[href], button:not([disabled]), select, input, [tabindex]:not([tabindex="-1"])';

/** Zuletzt gezeigter Filterzustand. Modulweit, weil die Seite beim Wechsel der Parameter neu entstehen kann. */
let lastKey: string | null = null;
/** Wohin der Fokus nach dem Seitenwechsel zurückkehrt (Tastatur), z. B. zum Aufklapper der gewählten Gruppe. */
let returnFocus: string | null = null;

/** Rückkehrziel für einen Link in Kategorie-Zeile, Leiste oder Markenzeile. */
function returnTarget(link: Element): string | null {
  const drop = link.closest<HTMLElement>(".kf-drop");
  if (drop?.dataset.group) return `.kf-drop[data-group="${drop.dataset.group}"] summary`;
  // Im Blatt bleibt das Element selbst bestehen (das Blatt bleibt offen), der Fokus geht nicht verloren
  if (link.closest(".kf-sheet")) return null;
  if (link.closest(".kf-chips")) return ".kf-sheet > summary";
  if (link.closest(".kf-cats")) return '.kf-cats [aria-current="page"]';
  if (link.closest(".kf-refine")) return ".kf-drop summary";
  return null;
}

function summaryOf(details: HTMLDetailsElement): HTMLElement | null {
  return details.querySelector(":scope > summary");
}

function close(details: HTMLDetailsElement, refocus: boolean) {
  details.open = false;
  if (details.classList.contains("kf-sheet")) document.documentElement.removeAttribute(LOCK);
  if (refocus) summaryOf(details)?.focus();
}

function openSheet(): HTMLDetailsElement | null {
  return document.querySelector<HTMLDetailsElement>("details.kf-sheet[open]");
}

export function FilterEnhance({ stateKey }: { stateKey: string }) {
  useEffect(() => {
    const root = document.documentElement;

    const onToggle = (event: Event) => {
      const details = event.target;
      if (!(details instanceof HTMLDetailsElement)) return;
      if (details.classList.contains("kf-drop__d") && details.open) {
        for (const other of document.querySelectorAll<HTMLDetailsElement>("details.kf-drop__d[open]")) if (other !== details) other.open = false;
      }
      if (details.classList.contains("kf-sheet")) {
        if (details.open) {
          root.setAttribute(LOCK, "");
          details.querySelector<HTMLElement>(".kf-sheet__title")?.focus({ preventScroll: true });
        } else {
          root.removeAttribute(LOCK);
        }
      }
    };

    const onKey = (event: KeyboardEvent) => {
      const sheet = openSheet();
      if (event.key === "Escape") {
        if (sheet) {
          event.preventDefault();
          close(sheet, true);
          return;
        }
        const drop = document.querySelector<HTMLDetailsElement>("details.kf-drop__d[open]");
        if (drop) {
          event.preventDefault();
          close(drop, drop.contains(document.activeElement));
        }
        return;
      }
      if (event.key === "Tab" && sheet) {
        const panel = sheet.querySelector<HTMLElement>(".kf-sheet__panel");
        if (!panel) return;
        const items = [...panel.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => el.offsetParent !== null);
        if (!items.length) return;
        const firstItem = items[0];
        const lastItem = items[items.length - 1];
        const active = document.activeElement;
        if (!panel.contains(active)) {
          event.preventDefault();
          (event.shiftKey ? lastItem : firstItem).focus();
        } else if (event.shiftKey && (active === firstItem || active === panel.querySelector(".kf-sheet__title"))) {
          event.preventDefault();
          lastItem.focus();
        } else if (!event.shiftKey && active === lastItem) {
          event.preventDefault();
          firstItem.focus();
        }
      }
    };

    const onClick = (event: MouseEvent) => {
      const target = event.target instanceof Element ? event.target : null;
      const link = target?.closest("a[href]");
      if (link) returnFocus = returnTarget(link);
      const sheet = openSheet();
      if (sheet && target) {
        // „Fertig“: mit JavaScript nur schließen (der Link lädt sonst dieselbe Adresse neu)
        if (target.closest("[data-kf-done]")) {
          event.preventDefault();
          event.stopPropagation();
          close(sheet, true);
          return;
        }
        if (target.closest(".kf-sheet__scrim")) {
          close(sheet, true);
          return;
        }
      }
      for (const drop of document.querySelectorAll<HTMLDetailsElement>("details.kf-drop__d[open]")) {
        if (!target || !drop.contains(target)) close(drop, false);
      }
    };

    // Blatt gehört nur zur schmalen Ansicht: beim Wechsel auf breit schließen
    const wide = window.matchMedia("(min-width: 1081px)");
    const onWide = () => {
      const sheet = openSheet();
      if (wide.matches && sheet) close(sheet, false);
    };

    const onSubmit = (event: SubmitEvent) => {
      if (event.target instanceof Element && event.target.closest(".kf-sort")) returnFocus = "#sortierung";
    };

    document.addEventListener("toggle", onToggle, true);
    document.addEventListener("submit", onSubmit, true);
    document.addEventListener("keydown", onKey);
    document.addEventListener("click", onClick, true);
    wide.addEventListener("change", onWide);
    return () => {
      document.removeEventListener("toggle", onToggle, true);
      document.removeEventListener("submit", onSubmit, true);
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("click", onClick, true);
      wide.removeEventListener("change", onWide);
      root.removeAttribute(LOCK);
    };
  }, []);

  useEffect(() => {
    // Nach dem Seitenwechsel entstehen Aufklapper und Blatt geschlossen neu (key); Sperre lösen
    if (!openSheet()) document.documentElement.removeAttribute(LOCK);

    // Gewählte Kategorie am Handy ins Bild rollen (nur waagerecht)
    const list = document.querySelector<HTMLElement>(".kf-cats__list");
    const current = list?.querySelector<HTMLElement>('[aria-current="page"]');
    if (list && current && list.scrollWidth > list.clientWidth + 1) {
      const left = current.offsetLeft - (list.clientWidth - current.offsetWidth) / 2;
      list.scrollTo({ behavior: "instant", left: Math.max(0, left) });
    }

    const changed = lastKey !== null && lastKey !== stateKey;
    lastKey = stateKey;
    if (!changed) return;
    // Fokus ging mit dem alten Element verloren: zum passenden Bedienelement zurück
    const active = document.activeElement;
    if (returnFocus && (!active || active === document.body || !(active as HTMLElement).offsetParent)) {
      document.querySelector<HTMLElement>(returnFocus)?.focus({ preventScroll: true });
    }
    returnFocus = null;
    // Bei offenem Blatt bleibt alles, wie es ist: die Kundin wählt weiter und sieht die Trefferzahl wachsen oder schrumpfen
    if (openSheet()) return;
    // Filter weiter unten gewechselt: Ansicht beginnt wieder bei der Kategorie-Zeile
    const anchor = document.querySelector<HTMLElement>(".kf-cats");
    if (anchor) {
      const nav = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--af-nav-h")) || 72;
      const top = anchor.getBoundingClientRect().top + window.scrollY - nav - 8;
      if (window.scrollY > top + 1) window.scrollTo({ behavior: "instant", top });
    }
  }, [stateKey]);

  return null;
}
