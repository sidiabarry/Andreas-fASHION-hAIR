"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

import "./gold-seam.css";

/** Feld erst im Browser und als eigener Code-Teil (kein Einfluss auf das erste Bild). */
const GoldSeam = dynamic(() => import("./GoldSeam"), { ssr: false });

/**
 * Goldnaht der Extensions-Seite. Rendert nur einen leeren Träger; das Feld wird eingehängt, wenn die Seite geladen ist
 * und der Browser Luft hat (wie FieldMount). Ohne WebGL2 oder bei „Bewegung reduzieren“ wird nichts nachgeladen.
 */
export function GoldSeamMount() {
  const [host, setHost] = useState<HTMLDivElement | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (typeof WebGL2RenderingContext === "undefined") return;
    let cancelled = false;
    let handle = 0;
    const hasIdle = typeof window.requestIdleCallback === "function";
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const go = () => {
      if (!cancelled) setReady(true);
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
    };
  }, []);

  return (
    <div aria-hidden="true" className="gf-host" ref={setHost}>
      {ready && host ? <GoldSeam host={host} /> : null}
    </div>
  );
}
