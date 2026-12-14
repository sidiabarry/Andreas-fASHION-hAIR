"use client";

import { useEffect } from "react";

import { isPaused, prefersReducedMotion } from "./motion";

/**
 * Lupe der Produktgalerie (einmal im Layout eingehängt, ohne eigenes Markup im HTML):
 * Über `[data-lens]`-Bildern zeigt ein Kreis das Bild vergrößert (nur Maus/Stift).
 * Sonst bleibt der normale Zeiger – kein eigener Cursor, keine Neigung, kein Magnet
 * (Atelier Royal: ruhig und vertraut bedienbar). Reduzierte Bewegung: Lupe ohne Nachziehen.
 */
const LENS = 2.4;

export function FxUi() {
  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)");
    if (!fine.matches) return;
    const root = document.documentElement;
    const calm = () => prefersReducedMotion() || isPaused();

    const cursor = document.createElement("div");
    cursor.className = "af-fx-cursor";
    cursor.setAttribute("aria-hidden", "true");
    cursor.innerHTML = '<span class="af-fx-cursor__ring"></span><span class="af-fx-cursor__dot"></span>';
    document.body.appendChild(cursor);
    const ring = cursor.firstElementChild as HTMLElement;
    const dot = cursor.lastElementChild as HTMLElement;
    root.classList.add("af-fx-cursor-on");

    const p = { x: -100, y: -100 };
    const r = { x: -100, y: -100 };
    let raf = 0;
    let lensImg: HTMLImageElement | null = null;

    const frame = () => {
      raf = 0;
      const k = calm() ? 1 : 0.22;
      r.x += (p.x - r.x) * k;
      r.y += (p.y - r.y) * k;
      dot.style.transform = `translate3d(${p.x}px, ${p.y}px, 0)`;
      ring.style.transform = `translate3d(${r.x}px, ${r.y}px, 0)`;
      if (lensImg) {
        const b = lensImg.getBoundingClientRect();
        const src = lensImg.currentSrc || lensImg.src;
        if (ring.dataset.src !== src) {
          ring.style.backgroundImage = `url("${src}")`;
          ring.dataset.src = src;
        }
        ring.style.backgroundSize = `${b.width * LENS}px ${b.height * LENS}px`;
        const size = ring.offsetWidth;
        ring.style.backgroundPosition = `${-((r.x - b.left) * LENS - size / 2)}px ${-((r.y - b.top) * LENS - size / 2)}px`;
      }
      if (Math.abs(p.x - r.x) > 0.3 || Math.abs(p.y - r.y) > 0.3) raf = requestAnimationFrame(frame);
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      p.x = event.clientX;
      p.y = event.clientY;
      cursor.dataset.shown = "";
      const target = event.target instanceof Element ? event.target : null;
      // Zustand des Cursors
      const lensHost = target?.closest<HTMLElement>("[data-lens]") ?? null;
      const img = lensHost?.querySelector<HTMLImageElement>("img") ?? null;
      if (img !== lensImg) {
        lensImg = img;
        if (!img) {
          ring.style.backgroundImage = "";
          delete ring.dataset.src;
        }
      }
      cursor.dataset.state = lensImg ? "lens" : "";
      kick();
    };
    const onLeave = () => {
      delete cursor.dataset.shown;
    };

    document.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    window.addEventListener("blur", onLeave);

    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("blur", onLeave);
      cursor.remove();
      root.classList.remove("af-fx-cursor-on");
    };
  }, []);
  return null;
}
