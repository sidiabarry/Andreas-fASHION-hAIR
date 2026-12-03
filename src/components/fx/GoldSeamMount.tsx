"use client";

import { useEffect, useRef } from "react";

import "./gold-seam.css";

/**
 * Goldnaht der Extensions-Seite. Rendert nur einen leeren Träger; das Feld wird als eigener Code-Teil nachgeladen, wenn
 * die Seite geladen ist und der Browser Luft hat (wie FieldMount). Ohne WebGL2 oder bei „Bewegung reduzieren“ wird
 * nichts nachgeladen. Bewusst ohne next/dynamic: Lädt der Code-Teil nicht (Funkloch), darf das nie die Seite in die
 * Fehleransicht werfen – der Fehler wird hier geschluckt, die Seite bleibt vollständig, nur ohne Feld.
 */
export function GoldSeamMount() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = ref.current;
    if (!host || typeof WebGL2RenderingContext === "undefined") return;
    let cancelled = false;
    let loading = false;
    let stop: (() => void) | null = null;
    let handle = 0;
    const hasIdle = typeof window.requestIdleCallback === "function";
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const go = () => {
      if (cancelled || loading || stop) return;
      loading = true;
      import("./GoldSeam")
        .then((m) => {
          if (!cancelled && !stop) stop = m.startSeam(host);
        })
        .catch(() => {})
        .finally(() => {
          loading = false;
        });
    };
    const schedule = () => {
      if (cancelled) return;
      if (reduced.matches) return; // erst, wenn die Einstellung wechselt (Zuhörer unten)
      handle = hasIdle ? window.requestIdleCallback(go, { timeout: 2500 }) : window.setTimeout(go, 400);
    };
    const onReduced = () => {
      if (!reduced.matches && document.readyState === "complete") schedule();
    };
    if (document.readyState === "complete") schedule();
    else window.addEventListener("load", schedule, { once: true });
    reduced.addEventListener("change", onReduced);
    return () => {
      cancelled = true;
      window.removeEventListener("load", schedule);
      reduced.removeEventListener("change", onReduced);
      if (hasIdle) window.cancelIdleCallback(handle);
      else window.clearTimeout(handle);
      stop?.();
    };
  }, []);

  return <div aria-hidden="true" className="gf-host" ref={ref} />;
}
