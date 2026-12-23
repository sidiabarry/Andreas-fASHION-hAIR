import React from 'react';
import {Img, random, staticFile, useCurrentFrame} from 'remotion';

/** Fensterlicht mit Blattschatten: wandert langsam und wiegt sich leicht, wie Zweige vor dem Fenster */
export const Licht: React.FC<{deckkraft?: number}> = ({deckkraft = 1}) => {
  const f = useCurrentFrame();
  const a = Math.sin(f / 41) * 0.62 + Math.sin(f / 17.3) * 0.16;
  return <Img src={staticFile('gemeinsam/licht.webp')} style={{position: 'absolute', left: -210 + f * 0.2 + Math.sin(f / 53) * 9, top: -130 + f * 0.05, width: 1500, height: 2300, opacity: deckkraft, transform: `rotate(${a}deg)`, transformOrigin: '86% -6%'}} />;
};

/** Staub im Gegenlicht: wenige, winzige Lichtpunkte. Macht aus der Papierflaeche einen Raum. */
export const Staub: React.FC<{n?: number; seed?: string}> = ({n = 16, seed = 'staub'}) => {
  const f = useCurrentFrame();
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      {Array.from({length: n}, (_, i) => {
        const r = (k: string) => random(seed + i + k), t = f + r('t') * 900, life = 150 + r('l') * 120, u = (t % life) / life;
        const x = r('x') * 1180 - 50 + Math.sin(t / (34 + r('a') * 30)) * 26 + u * 40, y = 220 + r('y') * 1300 - u * (60 + r('v') * 90);
        const g = 1.4 + r('g') * 2.6, o = Math.sin(Math.PI * u) ** 1.5 * (0.35 + 0.4 * r('o')) * (0.75 + 0.25 * Math.sin(t / 5.5));
        return <g key={i} opacity={o}><circle cx={x} cy={y} r={g * 2.6} fill="#f4cf72" opacity={0.28} /><circle cx={x} cy={y} r={g} fill="#e2ab36" /></g>;
      })}
    </svg>
  );
};
