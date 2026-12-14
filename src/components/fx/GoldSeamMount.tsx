"use client";

import { useEffect } from "react";

import { isPaused, onMotionChange, prefersReducedMotion } from "./motion";

/**
 * Goldnaht der Extensions-Seite (Atelier Royal): eine feine Goldlinie über jedem Technik-Kapitel (`.xt-ch__in::before`,
 * extensions.css). Dieses Bauteil zeichnet nichts selbst. Es merkt nur, wann ein Kapitel beim Bildlauf zum ersten Mal den
 * Bildschirm erreicht, und setzt dann einmal `data-seam="in"`: Die Naht zieht sich von links nach rechts, das Kapitel
 * steigt 24 px auf. Danach bleibt alles sichtbar.
 *
 * Grundzustand ist „sichtbar und fertig gezeichnet“: Kapitel, die beim Laden schon im Bild sind, und alle, die nie
 * gescrollt erreicht werden (Sprung per Anker, Suche, Bildschirmfoto der ganzen Seite, Druck), sehen nie leer aus.
 * Bei „Bewegung reduzieren“ und angehaltener Bewegung (Pause-Schalter) wird nichts gesetzt.
 */
export function GoldSeamMount() {
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const chapters = Array.from(document.querySelectorAll<HTMLElement>(".xt-ch"));
    if (!chapters.length) return;
    let observer: IntersectionObserver | null = null;
    const stop = () => {
      observer?.disconnect();
      observer = null;
    };
    const start = () => {
      if (observer || prefersReducedMotion() || isPaused()) return;
      let first = true;
      observer = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          const el = entry.target as HTMLElement;
          if (!entry.isIntersecting) continue;
          // Beim ersten Bericht schon sichtbar: stehen lassen, nicht nachträglich ausblenden und wieder einblenden
          if (!first && !el.dataset.seam) el.dataset.seam = "in";
          else el.dataset.seam ??= "shown";
          observer?.unobserve(el);
        }
        first = false;
      });
      for (const el of chapters) if (!el.dataset.seam) observer.observe(el);
    };
    start();
    const off = onMotionChange(() => (isPaused() ? stop() : start()));
    return () => {
      off();
      stop();
    };
  }, []);

  return null;
}
