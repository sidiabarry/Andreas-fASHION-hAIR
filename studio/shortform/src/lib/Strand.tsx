import React, {useId} from 'react';
import {useCurrentFrame} from 'remotion';
import {EASE_IO, ramp} from '../brand';

/**
 * Der goldene Faden: ein einzelnes Haar, das durch jedes Reel laeuft.
 * Drei leicht versetzte Linien mit wanderndem Glanz, damit es nach Haar aussieht und nicht nach Vektor.
 */
export const Strand: React.FC<{d: string; at: number; dur?: number; out?: number; outDur?: number; w?: number; hairs?: number; spread?: number; glow?: boolean; style?: React.CSSProperties; light?: boolean}> = ({
  d, at, dur = 22, out = 1e9, outDur = 14, w = 5, hairs = 3, spread = 3, glow = true, style, light,
}) => {
  const f = useCurrentFrame();
  const id = useId().replace(/:/g, '');
  const p = ramp(f, at, dur, EASE_IO);
  const q = ramp(f, out, outDur, EASE_IO);
  if (p <= 0 || q >= 1) return null;
  const g = ((f - at) / 34) % 1.6;
  return (
    <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', ...style}}>
      <defs>
        <linearGradient id={`g${id}`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="1080" y2="700">
          <stop offset="0" stopColor={light ? '#f6d989' : '#b27a10'} /><stop offset=".35" stopColor="#e8ae23" /><stop offset=".6" stopColor={light ? '#fff0c4' : '#c48a12'} /><stop offset="1" stopColor={light ? '#e8ae23' : '#8c5e06'} />
        </linearGradient>
      </defs>
      {Array.from({length: hairs}, (_, i) => {
        const o = (i - (hairs - 1) / 2) * spread;
        const l = Math.max(0, Math.min(1, p * (1 + i * 0.035) - i * 0.035));
        return (
          <g key={i} transform={`translate(${o * 0.8} ${o})`} fill="none" strokeLinecap="round" strokeLinejoin="round">
            {glow && i === 0 ? <path d={d} pathLength={1} stroke="#f4cf72" strokeWidth={w * 3.2} opacity={0.2} strokeDasharray={`${Math.max(0, l - q)} 2`} strokeDashoffset={-q} /> : null}
            <path d={d} pathLength={1} stroke={`url(#g${id})`} strokeWidth={i === 0 ? w : w * 0.46} opacity={i === 0 ? 1 : 0.75} strokeDasharray={`${Math.max(0, l - q)} 2`} strokeDashoffset={-q} />
            {i === 0 && l - q > 0.1 ? <path d={d} pathLength={1} stroke="#fff6d8" strokeWidth={w * 0.5} opacity={0.95} strokeDasharray={`${Math.min(0.12, l - q)} 3`} strokeDashoffset={-(q + Math.min(g, 1) * Math.max(0, l - q - 0.12))} /> : null}
          </g>
        );
      })}
    </svg>
  );
};
