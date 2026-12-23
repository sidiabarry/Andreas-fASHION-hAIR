import React from 'react';
import {useCurrentFrame} from 'remotion';
import {C, EASE, EASE_IO, MONO, SERIF, ramp} from '../brand';

/** Goldfolie: Verlauf, dessen Glanz langsam ueber die Buchstaben zieht */
export const foil = (f: number, from = 0, speed = 1): React.CSSProperties => ({
  backgroundImage: 'linear-gradient(102deg, #7a4f04 0%, #96660a 26%, #b27a10 41%, #edc45f 50%, #b27a10 59%, #96660a 74%, #7a4f04 100%)',
  backgroundSize: '320% 100%',
  backgroundPosition: `${100 - (((f - from) * speed * 1.15 + 14) % 130)}% 0`,
  WebkitBackgroundClip: 'text', backgroundClip: 'text', WebkitTextFillColor: 'transparent', color: 'transparent',
});

/** Praegedruck: feine Lichtkante unten, als waere die Schrift in den Karton gedrueckt */
export const PRAEGUNG = '0 2px 0 rgba(255,255,255,.75)';
export const PRAEGUNG_GOLD = 'drop-shadow(0 1.6px 0 rgba(255,255,255,.8)) drop-shadow(0 3px 4px rgba(110,70,6,.20))';

export type Word = {t: string; at: number; gold?: boolean; it?: boolean; s?: number; dx?: number};

/** Eine Zeile Wandschrift. Jedes Wort steigt genau dann aus seiner Zeile, wenn Andrea es sagt. */
export const Line: React.FC<{words: Word[]; size: number; out?: number; color?: string; weight?: 500 | 600; align?: 'left' | 'center' | 'right'; lead?: number; track?: number; dur?: number; weg?: number}> = ({
  words, size, out = 1e9, color = C.ink, weight = 500, align = 'center', lead = 0.92, track = -0.012, dur = 13, weg = 9,
}) => {
  const f = useCurrentFrame();
  const leave = ramp(f, out, weg, EASE_IO);
  return (
    <div style={{display: 'flex', justifyContent: align === 'center' ? 'center' : align === 'left' ? 'flex-start' : 'flex-end', alignItems: 'baseline', whiteSpace: 'pre', lineHeight: lead, opacity: 1 - leave, transform: `translateY(${-leave * size * 0.22}px)`}}>
      {words.map((w, i) => {
        const p = ramp(f, w.at, dur, EASE);
        const sz = size * (w.s ?? 1);
        return (
          <span key={i} style={{display: 'inline-block', clipPath: `inset(-35% -12% ${p >= 1 ? -40 : -8}% -12%)`, marginRight: i < words.length - 1 ? size * 0.2 : 0, marginLeft: w.dx ?? 0}}>
            <span style={{display: 'inline-block', padding: '0.06em 0.05em 0.16em', margin: '-0.06em -0.05em -0.16em', fontFamily: SERIF, fontWeight: weight, fontStyle: w.it ? 'italic' : 'normal', fontSize: sz, letterSpacing: `${track + (1 - p) * 0.05}em`, color,
              transform: `translateY(${(1 - p) * 104}%) rotate(${(1 - p) * 3.2}deg)`, transformOrigin: '0 100%', opacity: p > 0.001 ? 1 : 0, ...(w.gold ? {...foil(f, w.at), filter: PRAEGUNG_GOLD} : {textShadow: PRAEGUNG})}}>
              {w.t}
            </span>
          </span>
        );
      })}
    </div>
  );
};

/** Kleine gesperrte Zeile (Atelier-Beschriftung) */
export const Micro: React.FC<{children: React.ReactNode; at?: number; out?: number; size?: number; color?: string; style?: React.CSSProperties}> = ({children, at = 0, out = 1e9, size = 25, color = C.muted, style}) => {
  const f = useCurrentFrame();
  const p = ramp(f, at, 16) * (1 - ramp(f, out, 8, EASE_IO));
  return <div style={{fontFamily: MONO, fontWeight: 500, fontSize: size, letterSpacing: `${0.2 + (1 - p) * 0.12}em`, textTransform: 'uppercase', color, opacity: p, ...style}}>{children}</div>;
};
