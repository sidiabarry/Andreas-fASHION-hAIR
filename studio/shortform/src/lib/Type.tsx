import React from 'react';
import {useCurrentFrame} from 'remotion';
import {C, EASE, EASE_IO, MONO, SERIF, mix, ramp} from '../brand';

/** Goldfolie: Verlauf, dessen Glanz langsam ueber die Buchstaben zieht */
export const foil = (f: number, from = 0, speed = 1): React.CSSProperties => ({
  // tiefes Altgold: bleibt vor Tuer UND goldenem Bild lesbar (breiter Glanz hoechstens #a37410 = 3,5:1 zur Wand). Der helle Blitz in der Mitte ist schmaler als ein Buchstabe.
  backgroundImage: 'linear-gradient(102deg, #5e3c02 0%, #7a5006 26%, #8f630a 41%, #a37410 49.2%, #e2bd63 49.8%, #e2bd63 50.2%, #a37410 50.8%, #8f630a 59%, #7a5006 74%, #5e3c02 100%)',
  backgroundSize: '320% 100%',
  backgroundPosition: `${100 - (((f - from) * speed * 1.15 + 14) % 130)}% 0`,
  WebkitBackgroundClip: 'text', backgroundClip: 'text', WebkitTextFillColor: 'transparent', color: 'transparent',
});

/** Lichthof: Die Schrift steht im echten Raum. Ein weicher heller Schein haelt sie vor Tuer, Wand und goldenem Bild lesbar, ohne Kante und ohne Kasten. */
export const PRAEGUNG = '0 0 30px rgba(255,249,238,.70), 0 0 9px rgba(255,249,238,.55)';
export const PRAEGUNG_GOLD = 'drop-shadow(0 0 16px rgba(255,249,238,.72)) drop-shadow(0 0 5px rgba(255,249,238,.5)) drop-shadow(0 2px 2px rgba(64,40,4,.22))';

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
          <span key={i} style={{display: 'inline-block', clipPath: `inset(-35% -12% ${p > 0.995 ? -40 : mix(-8, -40, Math.min(1, Math.max(0, (p - 0.72) / 0.24)))}% -12%)`, marginRight: i < words.length - 1 ? size * 0.2 : 0, marginLeft: w.dx ?? 0}}>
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
