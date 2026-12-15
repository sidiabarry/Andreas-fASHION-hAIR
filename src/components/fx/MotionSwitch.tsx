"use client";

import { useEffect } from "react";

import { isPaused, restoreMotionChoice, setPaused, useUserPaused } from "./motion";

/**
 * Pause-Schalter direkt am bewegten Element (WCAG 2.2.2): Film im Passepartout, Kamerafahrt der Tafeln,
 * Haar-Simulation. Ein runder 44-px-Knopf in der Ecke des Bildes statt eines schwebenden Knopfs über dem Inhalt.
 * Schaltet den globalen Zustand `html[data-motion="paused"]` (alle Filme, Wechsel und Partikel der Seite) und
 * übernimmt die auf dem Gerät gemerkte Wahl. Gleichbleibende Beschriftung, Zustand über aria-pressed.
 * Bei „Bewegung reduzieren“ bewegt sich nichts: dann ist der Knopf ausgeblendet (CSS).
 */
export function MotionSwitch({ label, className }: { label: string; className?: string }) {
  const paused = useUserPaused();

  useEffect(() => {
    restoreMotionChoice();
    // gemerkte Wahl allen Inseln (Filme, Wechsel, Partikel) mitteilen
    if (isPaused()) setPaused(true);
  }, []);

  return (
    <button aria-label={label} aria-pressed={paused} className={`af-motion${className ? ` ${className}` : ""}`} onClick={() => setPaused(!paused)} title={label} type="button">
      <svg aria-hidden="true" fill="currentColor" height="16" viewBox="0 0 24 24" width="16">
        {paused ? <path d="M8 5.5v13l10.5-6.5z" /> : <path d="M7 5h3.6v14H7zM13.4 5H17v14h-3.6z" />}
      </svg>
    </button>
  );
}
