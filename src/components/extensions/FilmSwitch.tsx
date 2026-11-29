"use client";

import { useEffect } from "react";

import { isPaused, restoreMotionChoice, setPaused, useUserPaused } from "@/components/fx/motion";

/**
 * Pause-Schalter an den Filmen der Technik-Kapitel (WCAG 2.2.2): hält alle Filme und Übergänge der Seite an
 * (globaler Schalter `data-motion="paused"`, auch der Film im Kopf) und übernimmt die auf dem Gerät gemerkte Wahl.
 * Gleichbleibende Beschriftung, Zustand über aria-pressed.
 */
export function FilmSwitch({ label }: { label: string }) {
  const paused = useUserPaused();

  useEffect(() => {
    restoreMotionChoice();
    // gemerkte Wahl allen Inseln (Filme) mitteilen
    if (isPaused()) setPaused(true);
  }, []);

  return (
    <button aria-label={label} aria-pressed={paused} className="xt-filmswitch" onClick={() => setPaused(!paused)} title={label} type="button">
      <svg aria-hidden="true" fill="currentColor" height="16" viewBox="0 0 24 24" width="16">
        {paused ? <path d="M8 5.5v13l10.5-6.5z" /> : <path d="M7 5h3.6v14H7zM13.4 5H17v14h-3.6z" />}
      </svg>
    </button>
  );
}
