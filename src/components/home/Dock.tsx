"use client";

import { useEffect, useState } from "react";

import { setPaused, useUserPaused } from "@/components/fx/motion";

/**
 * Leise, immer erreichbare Leiste unten rechts, sobald der Auftakt (`after`, z. B. die Titelseite) aus dem Bild ist:
 * WhatsApp-Beratung (kurz: „Beratung“) und der Bewegungs-Schalter (WCAG 2.2.2). Flach, Elfenbein mit Haarlinie.
 * Die Beratung tritt zurück, solange eine gleichwertige Aktion im Bild ist (`[data-consult]`, z. B. „Foto senden“
 * oder der Abschluss) oder der Seitenfuß, und während nach unten gelesen wird: dann gibt es keinen doppelten Knopf,
 * und nichts liegt über Namen, Preisen oder Knöpfen am Rand. Wer zurückscrollt, sucht Hilfe: dann erscheint sie.
 * Der Bewegungs-Schalter bleibt immer erreichbar.
 */
export function Dock({ whatsapp, label, note, pause, play, after }: { whatsapp: string | null; label: string; note: string; pause: string; play: string; after: string }) {
  const [shown, setShown] = useState(false);
  const [nearAction, setNearAction] = useState(false);
  const [reading, setReading] = useState(false);
  const quiet = nearAction || reading;
  const paused = useUserPaused();
  useEffect(() => {
    const lead = document.querySelector(after);
    if (!lead || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(([entry]) => setShown(!entry.isIntersecting), { threshold: 0.15 });
    io.observe(lead);
    return () => io.disconnect();
  }, [after]);
  useEffect(() => {
    if (!whatsapp || !("IntersectionObserver" in window)) return;
    const targets = Array.from(document.querySelectorAll("[data-consult], footer"));
    const visible = new Set<Element>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.add(entry.target);
          else visible.delete(entry.target);
        }
        setNearAction(visible.size > 0);
      },
      { threshold: 0 },
    );
    targets.forEach((el) => io.observe(el));
    // Leserichtung: nach unten = lesen (Beratung leise), nach oben = suchen (Beratung zeigen). Nur ein Zustand je Frame.
    let last = window.scrollY;
    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const y = window.scrollY;
        if (Math.abs(y - last) < 12) return;
        setReading(y > last);
        last = y;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, [whatsapp]);
  return (
    <div className="dock" data-shown={shown || undefined} inert={!shown}>
      {whatsapp ? (
        <a className="dock__wa" data-quiet={quiet || undefined} href={whatsapp} inert={quiet} rel="noopener noreferrer" target="_blank">
          <svg aria-hidden="true" height="18" viewBox="0 0 24 24" width="18">
            <path
              d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3Zm0 1.6a7.4 7.4 0 1 1-3.8 13.8l-.3-.2-2.7.7.7-2.6-.2-.3A7.4 7.4 0 0 1 12 4.6Zm-3 3.6c-.2 0-.5 0-.7.3-.2.3-.9.9-.9 2.1s.9 2.4 1 2.6c.1.2 1.8 2.8 4.4 3.8 2.2.8 2.6.7 3.1.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.2-.2-.5-.3l-1.7-.8c-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1-.3-.1-1.1-.4-2-1.3-.8-.7-1.3-1.5-1.4-1.8-.2-.3 0-.4.1-.5l.4-.5.2-.4v-.4l-.8-1.9c-.2-.5-.4-.4-.5-.4h-.5Z"
              fill="currentColor"
            />
          </svg>
          <span>{label}</span>
          <span className="af-sr"> ({note})</span>
        </a>
      ) : null}
      <button aria-label={paused ? play : pause} className="dock__motion" onClick={() => setPaused(!paused)} title={paused ? play : pause} type="button">
        <svg aria-hidden="true" height="12" viewBox="0 0 16 16" width="12">
          {paused ? <path d="M5 3l8 5-8 5z" fill="currentColor" /> : <path d="M5 3h2v10H5zM9 3h2v10H9z" fill="currentColor" />}
        </svg>
      </button>
    </div>
  );
}
