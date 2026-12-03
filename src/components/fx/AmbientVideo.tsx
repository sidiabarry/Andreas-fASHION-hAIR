"use client";

import { useEffect, useRef, useState } from "react";

import { useMotionStill } from "./motion";

/**
 * Stummes Stimmungsvideo über einem Standbild (dem ersten Filmbild): lädt erst, wenn es ins Bild kommt, läuft nur,
 * solange es sichtbar ist, und blendet nahtlos über das Standbild. Bei „Bewegung reduzieren“ oder Pause bleibt das
 * Standbild stehen (WCAG 2.2.2). Rein dekorativ: für Screenreader unsichtbar.
 *
 * `skip`: Sekunden, die am Anfang und vor dem Ende übersprungen werden (Vor- und Abspann, siehe `films.ts`). Der Film
 * startet dann hinter dem Vorspann und springt kurz vor dem Abspann an diese Stelle zurück.
 */
export function AmbientVideo({ desktop, mobile, className = "", skip }: { desktop: string; mobile: string; className?: string; skip?: readonly [number, number] }) {
  const ref = useRef<HTMLVideoElement>(null);
  const still = useMotionStill();
  const [visible, setVisible] = useState(false);
  const [playing, setPlaying] = useState(false);
  const head = skip?.[0] ?? 0;
  const tail = skip?.[1] ?? 0;

  useEffect(() => {
    const video = ref.current;
    if (!video || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { rootMargin: "200px 0px" });
    io.observe(video);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    if (still || !visible) {
      video.pause();
      return;
    }
    if (!video.getAttribute("src")) {
      const url = window.matchMedia("(max-width: 759px)").matches ? mobile : desktop;
      // Medienfragment: Wiedergabe beginnt hinter dem Vorspann, das erste sichtbare Bild ist schon Haar
      video.src = head > 0 ? `${url}#t=${head}` : url;
    }
    video.play().catch(() => {
      /* Autoplay verweigert: Standbild bleibt */
    });
  }, [still, visible, desktop, mobile, head]);

  // Vor- und Abspann überspringen: je Bild prüfen (requestVideoFrameCallback), sonst bei timeupdate
  useEffect(() => {
    const video = ref.current;
    if (!video || (head <= 0 && tail <= 0)) return;
    const check = () => {
      const end = video.duration - tail;
      if (!Number.isFinite(end) || end <= head) return;
      if (video.currentTime >= end || video.currentTime < head - 0.05) video.currentTime = head;
    };
    let frame = 0;
    const onFrame = () => {
      check();
      frame = video.requestVideoFrameCallback(onFrame);
    };
    if ("requestVideoFrameCallback" in video) frame = video.requestVideoFrameCallback(onFrame);
    video.addEventListener("timeupdate", check);
    return () => {
      video.removeEventListener("timeupdate", check);
      if (frame && "cancelVideoFrameCallback" in video) video.cancelVideoFrameCallback(frame);
    };
  }, [head, tail]);

  return (
    <video
      aria-hidden="true"
      className={`af-ambient ${className}`}
      data-playing={playing}
      disablePictureInPicture
      loop
      muted
      onPause={() => setPlaying(false)}
      onPlaying={() => setPlaying(true)}
      playsInline
      preload="none"
      ref={ref}
      tabIndex={-1}
    />
  );
}
