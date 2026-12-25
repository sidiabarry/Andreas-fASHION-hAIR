import React from 'react';
import {random, useCurrentFrame} from 'remotion';
import {C, EASE, EASE_IO, SERIF, mix, ramp} from '../brand';
import {foil} from './Type';

/** Woerter, die tun, was sie bedeuten. */

const base = (size: number, color: string = C.ink): React.CSSProperties => ({display: 'inline-block', fontFamily: SERIF, fontWeight: 600, fontSize: size, lineHeight: 1, letterSpacing: '-0.015em', color, whiteSpace: 'nowrap', padding: '0 .08em .18em .02em'});

/** laenger: das Wort waechst nach unten wie Haar. zug = Streckung am Ende. Schmal gesetzt, damit das „r“ nicht hinter dem gehaltenen Haar verschwindet */
export const Laenger: React.FC<{at: number; out: number; size: number; x: number; y: number; zug?: number}> = ({at, out, size, x, y, zug = 2.05}) => {
  const f = useCurrentFrame();
  if (f < at || f >= out) return null;
  const p = ramp(f, at, 6), g = ramp(f, at + 1, 15, EASE);
  return <div style={{position: 'absolute', left: x, top: y, transform: `scaleY(${mix(0.86, zug, g)})`, transformOrigin: '0 0', opacity: p}}><span style={base(size)}>länger.</span></div>;
};

/** kuerzer: ein Schnitt, das Wort schnellt zusammen, Spitzen fallen */
export const Kuerzer: React.FC<{at: number; schnitt: number; out: number; size: number; x: number; y: number; zug?: number}> = ({at, schnitt, out, size, x, y, zug = 2.05}) => {
  const f = useCurrentFrame();
  if (f < at || f >= out) return null;
  const k = ramp(f, schnitt, 6, EASE), yCut = y + size * 1.12, line = ramp(f, schnitt - 3, 6, EASE_IO), weg = ramp(f, schnitt + 3, 6, EASE_IO);
  return (
    <>
      <div style={{position: 'absolute', left: x, top: y, transform: `scaleY(${mix(zug, 1, k)})`, transformOrigin: '0 0'}}><span style={base(size)}>kürzer.</span></div>
      <svg width="1080" height="1920" style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
        {line > weg && <path d={`M${x - 60} ${yCut + 16} L${x + size * 3.5} ${yCut - 18}`} pathLength={1} fill="none" stroke="#d1941a" strokeWidth="7" strokeLinecap="round" strokeDasharray={`${Math.max(0, line - weg)} 2`} strokeDashoffset={-weg} />}
        {Array.from({length: 46}, (_, i) => {
          const t = f - schnitt; if (t < 0) return null;
          const u = random('s' + i), v = random('t' + i), sx = x + u * size * 2.9, vy = 3 + v * 7, l = 34 + random('l' + i) * 74, a = (random('a' + i) - 0.5) * 70 + t * (random('r' + i) - 0.5) * 9;
          const yy = yCut + 10 + v * 60 + vy * t + 0.95 * t * t, o = Math.max(0, 1 - t / 20);
          return <line key={i} x1={-l / 2} x2={l / 2} y1="0" y2="0" stroke={['#cdb48c', '#a88a5c', '#e2cfa8', '#1e1813'][i % 4]} strokeWidth={i % 4 === 3 ? 3 : 2.4} strokeLinecap="round" opacity={o} transform={`translate(${sx + (u - 0.5) * t * 9} ${yy}) rotate(${90 + a})`} />;
        })}
      </svg>
    </>
  );
};

/** lockig: Buchstaben auf einer Welle, darunter dreht sich eine Straehne zur Locke */
export const Lockig: React.FC<{at: number; out: number; size: number; x: number; y: number; t?: string}> = ({at, out, size, x, y, t = 'lockig.'}) => {
  const f = useCurrentFrame();
  if (f < at || f >= out) return null;
  const w: Record<string, number> = {l: 0.25, o: 0.5, c: 0.42, k: 0.5, i: 0.27, g: 0.48, '.': 0.25};
  const g = ramp(f, at + 1, 14, EASE); let cx = 0;
  const N = 220, L = 960, pts = Array.from({length: N}, (_, i) => {
    const u = i / (N - 1), r = mix(4, 44, ramp(f, at + 4 + u * 7, 14, EASE)), a = u * Math.PI * 2 * 7.5 - f * 0.16;
    return `${i ? 'L' : 'M'}${(-60 + u * L + r * 1.25 * Math.sin(a)).toFixed(1)} ${(y + size * 1.42 + u * 34 + r * Math.cos(a)).toFixed(1)}`;
  }).join(' ');
  const p = ramp(f, at, 15, EASE_IO);
  return (
    <>
      <svg width="1080" height="1920" style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d={pts} pathLength={1} stroke="#8f6209" strokeWidth="9" strokeDasharray={`${p} 2`} />
          <path d={pts} pathLength={1} stroke="#d9a02a" strokeWidth="5.4" strokeDasharray={`${p} 2`} />
          <path d={pts} pathLength={1} stroke="#f8dd97" strokeWidth="1.8" strokeDasharray={`${p} 2`} transform="translate(-1.4 -1.6)" />
        </g>
      </svg>
      {t.split('').map((c, i) => {
        const X = cx; cx += (w[c] ?? 0.45) * size;
        const a = i * 0.95 + f * 0.2, q = ramp(f, at + i * 0.8, 9, EASE);
        return <span key={i} style={{...base(size), padding: 0, position: 'absolute', left: x + X, top: y, fontStyle: 'italic', opacity: q, transform: `translateY(${Math.sin(a) * size * 0.11 * g + (1 - q) * 60}px) rotate(${Math.cos(a) * 13 * g}deg)`, transformOrigin: '50% 70%'}}>{c}</span>;
      })}
    </>
  );
};

/** Farbname: die Farbe laeuft von links nach rechts durch das Wort, im selben Takt wie durch die Musterstraehne darunter */
export const Farbwort: React.FC<{at: number; dur: number; out: number; size: number; von: string; nach: string; x: number; y: number; t: string}> = ({at, dur, out, size, von, nach, x, y, t}) => {
  const f = useCurrentFrame();
  if (f < at || f >= out + 5) return null;
  const p = ramp(f, at, dur, EASE_IO) * 130 - 15, q = ramp(f, at, 9, EASE), o = 1 - ramp(f, out, 5, EASE_IO);
  return (
    <div style={{position: 'absolute', left: x, top: y, opacity: Math.min(1, q * 1.4) * o, transform: `translateY(${(1 - q) * 50}px)`, filter: 'drop-shadow(0 0 14px rgba(255,249,238,.7)) drop-shadow(0 0 4px rgba(255,249,238,.5))'}}>
      <span style={{...base(size), fontStyle: 'italic', backgroundImage: `linear-gradient(to right, ${nach} ${p - 10}%, ${von} ${p + 10}%)`, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent', WebkitTextFillColor: 'transparent'}}>{t}</span>
    </div>
  );
};

/** Toene der Musterstraehnen: dunkel, mittel, hell */
export type Ton = [string, string, string];
export const TON: Record<'blond' | 'schoko' | 'kupfer' | 'schwarz' | 'blau', Ton> = {
  blond: ['#8a6f42', '#b4975f', '#e6d3a4'],
  schoko: ['#2a160b', '#4b2a18', '#80502f'],
  kupfer: ['#6a2c0e', '#a9501f', '#de9156'],
  schwarz: ['#040305', '#17141a', '#514b5b'],
  blau: ['#0f286e', '#1d47b8', '#7094ec'],
};

/** Musterstraehne: eine gezeichnete Straehne an einer goldenen Bindung, wie am Farbring im Atelier. Die neue Farbe laeuft von der Bindung
 *  zur Spitze durch die Straehne. Gezeichnet, nicht gefilmt: Das echte Haar im Bild bleibt, wie es ist. */
export const Straehne: React.FC<{id: string; at: number; out: number; x: number; y: number; len: number; dick?: number; n?: number; dur?: number; toene: {t: number; ton: Ton}[]}> = ({id, at, out, x, y, len, dick = 40, n = 26, dur = 11, toene}) => {
  const f = useCurrentFrame();
  if (f < at || f >= out + 6) return null;
  const o = 1 - ramp(f, out, 6, EASE_IO);
  let k = 0;
  while (k < toene.length - 1 && f >= toene[k + 1].t) k++;
  const neu = toene[k].ton, alt = toene[Math.max(0, k - 1)].ton;
  const lauf = k === 0 ? 1.2 : ramp(f, toene[k].t, dur, EASE_IO) * 1.24 - 0.12;                    // Front der neuen Farbe, 0 = Bindung, 1 = Spitze
  const blitz = ramp(f, toene[k].t + (k === 0 ? 2 : 4), dur + 9, EASE_IO);                          // ein Glanz laeuft der Farbe nach
  const M = 22;
  const haare = Array.from({length: n}, (_, i) => {
    const u = (i + 0.5) / n, r = (s: string) => random(`${id}-${s}-${i}`);
    const lang = 0.8 + 0.2 * r('l'), amp = (2.5 + r('a') * 4.5) * (dick / 40), kk = 0.55 + r('k') * 0.7, ph = r('p') * 6.28;
    const d = Array.from({length: M}, (_, j) => {
      const s = (j / (M - 1)) * lang;
      const yy = y + (u - 0.5) * dick * (1 + 0.42 * s) + Math.sin(s * 6.28 * kk + ph) * amp * s + Math.sin(f * 0.085 - s * 2.6 + ph * 0.3) * 3.4 * s * s * (dick / 40);
      return `${j ? 'L' : 'M'}${(x + s * len).toFixed(1)} ${yy.toFixed(1)}`;
    }).join(' ');
    return {d, ton: [1, 0, 1, 2, 1, 1, 0, 2][Math.floor(r('t') * 8)], breit: (1.9 + r('b') * 1.7) * Math.max(0.72, dick / 40), ein: ramp(f, at + u * 2.5, 9, EASE)};
  });
  return (
    <svg width="1080" height="1920" style={{position: 'absolute', inset: 0, overflow: 'visible', opacity: o, filter: 'drop-shadow(0 0 9px rgba(255,249,238,.62)) drop-shadow(0 3px 5px rgba(40,26,8,.16))'}}>
      <defs>
        {[0, 1, 2].map((j) => (
          <linearGradient key={j} id={`${id}-g${j}`} gradientUnits="userSpaceOnUse" x1={x} y1="0" x2={x + len} y2="0">
            <stop offset="0" stopColor={neu[j]} />
            <stop offset={Math.min(1, Math.max(0, lauf - 0.07))} stopColor={neu[j]} />
            <stop offset={Math.min(1, Math.max(0, lauf + 0.07))} stopColor={alt[j]} />
            <stop offset="1" stopColor={alt[j]} />
          </linearGradient>
        ))}
        <linearGradient id={`${id}-b`} gradientUnits="userSpaceOnUse" x1={x + (blitz * 1.5 - 0.3) * len} y1="0" x2={x + (blitz * 1.5 - 0.06) * len} y2="0" spreadMethod="reflect">
          <stop offset="0" stopColor="#fff7e2" stopOpacity="0" />
          <stop offset="1" stopColor="#fff7e2" stopOpacity={blitz > 0 && blitz < 1 ? 0.5 : 0} />
        </linearGradient>
        <linearGradient id={`${id}-m`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#f6dc93" /><stop offset=".45" stopColor="#d49f25" /><stop offset="1" stopColor="#8f6209" />
        </linearGradient>
      </defs>
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        {haare.map((h, i) => <path key={i} d={h.d} pathLength={1} stroke={`url(#${id}-g${h.ton})`} strokeWidth={h.breit} strokeDasharray={`${h.ein} 2`} />)}
        {blitz > 0 && blitz < 1 ? haare.filter((_, i) => i % 3 === 1).map((h, i) => <path key={'b' + i} d={h.d} stroke={`url(#${id}-b)`} strokeWidth={h.breit * 0.8} />) : null}
      </g>
      <rect x={x - 15} y={y - dick / 2 - 7} width={17} height={dick + 14} rx={5.5} fill={`url(#${id}-m)`} stroke="#7a5006" strokeWidth="1.2" opacity={ramp(f, at, 5)} />
      <rect x={x - 11.5} y={y - dick / 2 - 3} width={3.2} height={dick + 6} rx={1.6} fill="#fff3cf" opacity={0.75 * ramp(f, at, 5)} />
    </svg>
  );
};

/** schwingt: die Buchstaben haengen an einem Faden und pendeln im Takt der Musik. Jede Drehung schiebt einen Buchstaben zur Seite:
 *  die mittlere Verschiebung wird abgezogen und der Rand mitgerechnet, damit das Wort seine Nachbarn nie beruehrt. */
export const Schwingt: React.FC<{at: number; size: number; t?: string; takt?: number}> = ({at, size, t = 'schwingt', takt = 32.14}) => {
  const f = useCurrentFrame(), n = t.length;
  const p = ramp(f, at, 12, EASE), amp = 11 * Math.exp(-Math.max(0, f - at) / 62) + 2.5;
  const win = (i: number) => amp * Math.sin((2 * Math.PI * (f - at)) / takt - i * 0.3);
  const seite = (i: number) => -Math.sin((win(i) * Math.PI) / 180) * size * 0.95;
  const mitte = Array.from({length: n}, (_, i) => seite(i)).reduce((a, b) => a + b, 0) / n;
  return (
    <span style={{display: 'inline-flex', opacity: Math.min(1, p * 2), padding: `0 ${size * 0.17}px`, transform: `translateX(${(-mitte).toFixed(2)}px)`}}>
      {t.split('').map((c, i) => (
        <span key={i} style={{display: 'inline-block', fontFamily: SERIF, fontStyle: 'italic', fontWeight: 600, fontSize: size, lineHeight: 1, letterSpacing: '-0.004em', color: C.ink, transformOrigin: '50% -45%', transform: `rotate(${win(i).toFixed(3)}deg) translateY(${(1 - p) * -46}px)`}}>{c}</span>
      ))}
    </span>
  );
};

/** glaenzt: ein Lichtreflex auf den Punkten des ae und einer am Wortende. Sie blitzen kurz auf und lassen das Wort lesbar. */
export const Glaenzt: React.FC<{at: number; size: number}> = ({at, size}) => {
  const f = useCurrentFrame();
  const p = ramp(f, at, 12, EASE);
  const stern = (x: number, y: number, d: number, gross: number) => {
    const t = f - at - d;
    if (t < 0) return null;
    const s = Math.max(0, Math.sin(Math.min(1, t / 7) * Math.PI * 0.5)) * (t < 7 ? 1 : 0.34 + 0.66 * Math.exp(-(t - 7) / 7)) * (1 + 0.16 * Math.sin((2 * Math.PI * t) / 32.14));
    return (
      <svg width={size} height={size} viewBox="-50 -50 100 100" style={{position: 'absolute', left: `calc(${x}% - ${size / 2}px)`, top: size * y - size / 2, overflow: 'visible'}}>
        <g transform={`scale(${(s * gross).toFixed(3)})`}>
          <path d="M0 -44 C1.1 -9 2.6 -2.6 30 0 C2.6 2.6 1.1 9 0 44 C-1.1 9 -2.6 2.6 -30 0 C-2.6 -2.6 -1.1 -9 0 -44 Z" fill="#d79a1c" />
          <path d="M0 -22 C0.6 -5 1.6 -1.6 15 0 C1.6 1.6 0.6 5 0 22 C-0.6 5 -1.6 1.6 -15 0 C-1.6 -1.6 -0.6 -5 0 -22 Z" fill="#fff6dc" />
        </g>
      </svg>
    );
  };
  const st: React.CSSProperties = {fontFamily: SERIF, fontStyle: 'italic', fontWeight: 600, fontSize: size, lineHeight: 1, letterSpacing: '-0.012em', padding: '0 .06em .1em .02em', display: 'inline-block', ...foil(f, at, 2.4)};
  return (
    <span style={{display: 'inline-block', position: 'relative', opacity: p, transform: `translateY(${(1 - p) * 40}px)`}}>
      <span style={st}>glänzt</span>
      {stern(97, 0.2, 5, 0.72)}
      {stern(4, 0.92, 12, 0.36)}
    </span>
  );
};
