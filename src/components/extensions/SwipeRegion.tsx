"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * Waagerechter Wischbereich (Dreierbild, Farbreihe, Vergleich am Handy). Solange er wirklich scrollt, ist er ein
 * benannter Bereich und mit der Tastatur erreichbar (WCAG 2.1.1). Passt alles nebeneinander (Desktop), entfällt der
 * Tab-Halt. Ohne JavaScript bleibt er erreichbar.
 */
export function SwipeRegion({ label, className, children }: { label: string; className?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [scrolls, setScrolls] = useState(true);

  useEffect(() => {
    const el = ref.current;
    if (!el || !("ResizeObserver" in window)) return;
    const check = () => setScrolls(el.scrollWidth > el.clientWidth + 1);
    // ResizeObserver meldet sich beim Beobachten einmal sofort: das ist die erste Prüfung
    const observer = new ResizeObserver(check);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div aria-label={scrolls ? label : undefined} className={className} ref={ref} role={scrolls ? "region" : undefined} tabIndex={scrolls ? 0 : undefined}>
      {children}
    </div>
  );
}
