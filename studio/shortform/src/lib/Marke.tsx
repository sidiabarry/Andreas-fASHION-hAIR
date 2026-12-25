import React, {useId} from 'react';
import {Img, random, staticFile, useCurrentFrame} from 'remotion';
import {C, EASE, EASE_IO, H, MONO, SERIF, W, mix, ramp} from '../brand';
import {PHOENIX, PHOENIX_CUT} from './phoenixPath';
import {CLAIM} from './claimPath';

export const Phoenix: React.FC<{size: number; color?: string; style?: React.CSSProperties}> = ({size, color = C.gold, style}) => {
  const id = useId().replace(/:/g, '');
  return (
    <svg width={size} height={size} viewBox="0 0 1254 1254" style={style}>
      <mask id={id} maskUnits="userSpaceOnUse" x="0" y="0" width="1254" height="1254"><rect width="1254" height="1254" fill="#fff" /><path d={PHOENIX_CUT} fill="#000" /></mask>
      <path d={PHOENIX} fill={color} mask={`url(#${id})`} />
    </svg>
  );
};

export const Claim: React.FC<{width: number; color?: string}> = ({width, color = C.goldText}) => (
  <svg width={width} height={(width * 1167) / 6661} viewBox="0 0 6661 1167" style={{overflow: 'visible'}}><path d={CLAIM} fill={color} /></svg>
);

/** Zeichnung des echten Stuecks: V-Basis, fuenf Clips, fallendes Haar. Grundform fuer Karte und Icons. */
export const VPiece: React.FC<{w: number; color?: string; seed?: string; p?: number; n?: number; sway?: number; clips?: boolean}> = ({w, color = '#a8720c', seed = 'v', p = 1, n = 34, sway = 0, clips = true}) => {
  const id = useId().replace(/:/g, '');
  const hair = Array.from({length: n}, (_, i) => {
    const u = i / (n - 1), a = Math.PI * (1.06 - 1.12 * u);
    const x0 = Math.cos(a) * 92, y0 = 8 + Math.sin(a) * 66;
    const r = random(seed + i), r2 = random(seed + 'b' + i);
    const x1 = x0 * (1.16 + r * 0.1) + sway * 14, y1 = 235 + r2 * 34 - Math.abs(u - 0.5) * 26;
    const cx = x0 * 1.34 + (r - 0.5) * 10;
    return {d: `M${x0.toFixed(1)} ${y0.toFixed(1)} C${cx.toFixed(1)} ${(y0 + 46).toFixed(1)} ${(cx * 1.02 + sway * 10).toFixed(1)} ${(y1 - 78).toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)}`, o: 0.45 + r2 * 0.55, sw: 0.9 + r * 1.5, dl: r * 0.3};
  });
  return (
    <svg width={w} height={w * 1.32} viewBox="-128 -72 256 338" style={{overflow: 'visible'}}>
      <defs><linearGradient id={id} x1="0" y1="0" x2="0.35" y2="1"><stop offset="0" stopColor="#7d5205" /><stop offset=".4" stopColor={color} /><stop offset=".62" stopColor="#e8b53c" /><stop offset="1" stopColor="#8c5e06" /></linearGradient></defs>
      {hair.map((h, i) => <path key={i} d={h.d} pathLength={1} fill="none" stroke={`url(#${id})`} strokeWidth={h.sw} strokeLinecap="round" opacity={h.o} strokeDasharray={`${Math.max(0, Math.min(1, p * 1.3 - h.dl))} 2`} />)}
      <path d="M-78 -56 L0 34 L78 -56 C104 -20 96 52 0 74 C-96 52 -104 -20 -78 -56 Z" fill="#fbf3e2" stroke={`url(#${id})`} strokeWidth="3" strokeLinejoin="round" />
      {clips ? [[-76, -30, 62], [76, -30, -62], [0, 50, 0], [-52, 48, 40], [52, 48, -40]].map(([x, y, r], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${r})`}><rect x="-13" y="-5.5" width="26" height="11" rx="2.5" fill="#fff8e6" stroke="#a8720c" strokeWidth="1.8" /><path d="M-8 2 v-4 M-4 2 v-4 M0 2 v-4 M4 2 v-4 M8 2 v-4" stroke="#c48a12" strokeWidth="1.4" /></g>
      )) : null}
    </svg>
  );
};

const Index: React.FC<{flip?: boolean}> = ({flip}) => (
  <div style={{position: 'absolute', ...(flip ? {right: 30, bottom: 22, transform: 'rotate(180deg)'} : {left: 30, top: 22}), textAlign: 'center', color: C.goldText, lineHeight: 1}}>
    <div style={{fontFamily: SERIF, fontWeight: 600, fontSize: 62, lineHeight: 0.9}}>V</div>
    <svg width="22" height="16" viewBox="0 0 22 16" style={{marginTop: 6}}><path d="M2 2 L11 13 L20 2" fill="none" stroke="#c48a12" strokeWidth="3" strokeLinecap="round" /></svg>
  </div>
);

/** Die Joker-Karte. dreh: 180 = Rueckseite, 0 = Vorderseite */
/** wortOben: Der Name steht ueber der Zeichnung statt darunter, fuer eine Karte, deren untere Haelfte hinter Andreas Haar liegt. */
export const JokerCard: React.FC<{dreh: number; w?: number; glanz?: number; p?: number; sway?: number; wortOben?: boolean}> = ({dreh, w = 400, glanz = -1, p = 1, sway = 0, wortOben = false}) => {
  const k = w / 400, front = Math.abs(((dreh % 360) + 360) % 360 - 180) > 90;
  const side: React.CSSProperties = {position: 'absolute', inset: 0, borderRadius: 26, overflow: 'hidden', backfaceVisibility: 'hidden'};
  return (
    <div style={{width: 400 * k, height: 600 * k, transformStyle: 'preserve-3d', position: 'relative', transform: `rotateY(${dreh}deg)`}}>
      <div style={{width: 400, height: 600, transform: `scale(${k})`, transformOrigin: '0 0', transformStyle: 'preserve-3d', position: 'relative'}}>
      {front ? (
        <div style={{...side, background: 'linear-gradient(158deg,#fffdf8 0%,#fbf1de 58%,#f1e0c0 100%)', boxShadow: '0 2px 0 #fff inset, 0 0 0 1.5px #d9bf8c, 0 34px 60px -18px rgba(60,42,28,.42), 0 8px 18px rgba(60,42,28,.16)'}}>
          <div style={{position: 'absolute', inset: 14, border: '2.5px solid #c99a35', borderRadius: 16}} />
          <div style={{position: 'absolute', inset: 21, border: '1px solid #dcc08a', borderRadius: 11}} />
          <Index /><Index flip />
          <div style={{position: 'absolute', left: 78, top: wortOben ? 158 : 124}}><VPiece w={244} p={p} sway={sway} seed="karte" /></div>
          <div style={{position: 'absolute', left: 0, right: 0, top: wortOben ? 44 : 474, textAlign: 'center', fontFamily: SERIF, fontWeight: 600, fontStyle: 'italic', fontSize: 66, color: C.ink, letterSpacing: '-0.01em'}}>Joker</div>
          <div style={{position: 'absolute', inset: 0, background: `linear-gradient(112deg, rgba(255,255,255,0) ${glanz * 100 - 16}%, rgba(255,250,232,.85) ${glanz * 100}%, rgba(255,255,255,0) ${glanz * 100 + 16}%)`}} />
        </div>
      ) : (
        <div style={{...side, transform: 'rotateY(180deg)', background: 'radial-gradient(120% 90% at 50% 40%, #35281c 0%, #1b140e 70%)', boxShadow: '0 0 0 1.5px #8c6a2a, 0 34px 60px -18px rgba(30,20,10,.55)'}}>
          <svg width="400" height="600" style={{position: 'absolute', inset: 0}}>
            {Array.from({length: 22}, (_, r) => Array.from({length: 13}, (_, c) => <path key={`${r}-${c}`} d={`M${c * 32 + (r % 2 ? 16 : 0) - 14} ${r * 29 - 4} l12 15 l12 -15`} fill="none" stroke="#c99a35" strokeWidth="1.5" opacity=".34" />))}
          </svg>
          <div style={{position: 'absolute', inset: 14, border: '2.5px solid #c99a35', borderRadius: 16}} />
          <div style={{position: 'absolute', left: 84, top: 184, width: 232, height: 232, borderRadius: 999, background: '#1b140e', boxShadow: '0 0 0 2.5px #c99a35, 0 0 0 9px #1b140e, 0 0 0 10.5px rgba(201,154,53,.6)', display: 'grid', placeItems: 'center'}}><Phoenix size={196} color="#e8b53c" /></div>
        </div>
      )}
      </div>
    </div>
  );
};

/**
 * V-Blende: Das Bild schliesst sich mit einer Papierkante, die denselben V-Ausschnitt hat wie das Haarteil.
 * Der Inhalt (Abspannkarte) sitzt auf dem Papier und faehrt mit hoch.
 */
/** Das echte Atelier, stark unscharf und aufgehellt: Grund fuer Abspann und Karten. Bleibt ein Raum mit Licht, wird nie eine flache Flaeche. */
export const Milchglas: React.FC<{mitte?: number; style?: React.CSSProperties}> = ({mitte = 30, style}) => (
  <div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: C.paper, ...style}}>
    <Img src={staticFile('gemeinsam/raum-weich.jpg')} style={{position: 'absolute', inset: 0, width: W, height: H}} />
    <div style={{position: 'absolute', inset: 0, background: `radial-gradient(92% 48% at 50% ${mitte}%, rgba(255,255,255,.90) 0%, rgba(251,247,241,.80) 58%, rgba(245,237,227,.66) 100%)`}} />
  </div>
);

export const VBlende: React.FC<{at: number; dur?: number; children: React.ReactNode}> = ({at, dur = 22, children}) => {
  const f = useCurrentFrame();
  const p = ramp(f, at, dur, EASE_IO);
  if (p <= 0) return null;
  const y = mix(H + 40, -620, p), n = 560;
  const edge = `M-20 ${y} L250 ${y} C330 ${y} 356 ${y + 26} 392 ${y + 78} L500 ${y + n * 0.9} C520 ${y + n} 560 ${y + n} 580 ${y + n * 0.9} L688 ${y + 78} C724 ${y + 26} 750 ${y} 830 ${y} L1100 ${y}`;
  const clip = `path('${edge} L1100 2600 L-20 2600 Z')`;
  return (
    <div style={{position: 'absolute', inset: 0}}>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
        <path d={edge} fill="none" stroke="rgba(60,42,28,.20)" strokeWidth="46" style={{filter: 'blur(22px)'}} />
      </svg>
      <div style={{position: 'absolute', inset: 0, clipPath: clip, background: C.paper}}>{children}</div>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}><path d={edge} fill="none" stroke="#d59a1d" strokeWidth="5" /><path d={edge} fill="none" stroke="#f6d989" strokeWidth="1.6" transform="translate(0 9)" opacity=".9" /></svg>
    </div>
  );
};

export const Adresse: React.FC<{at: number; dark?: boolean}> = ({at, dark}) => {
  const f = useCurrentFrame();
  const p = ramp(f, at, 14, EASE);
  return (
    <div style={{display: 'inline-flex', alignItems: 'center', gap: 20, padding: '24px 40px 25px', borderRadius: 999, background: dark ? C.cream : C.ink, color: dark ? C.ink : '#fbf3e2', fontFamily: '"Geist Variable", sans-serif', fontWeight: 560, fontSize: 40, letterSpacing: '-0.005em', opacity: p, transform: `translateY(${(1 - p) * 26}px) scale(${0.96 + 0.04 * p})`}}>
      andreasfashionhair.com
      <svg width="34" height="24" viewBox="0 0 34 24"><path d="M2 12 H30 M20 3 L30 12 L20 21" fill="none" stroke={dark ? '#8c5e06' : '#e8ae23'} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
    </div>
  );
};

export const Kopfzeile: React.FC<{at?: number; color?: string}> = ({at = 0, color = C.goldText}) => {
  const f = useCurrentFrame();
  const p = ramp(f, at, 16);
  return (
    <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, opacity: p}}>
      <Phoenix size={104} />
      <div style={{fontFamily: MONO, fontWeight: 500, fontSize: 23, letterSpacing: '0.26em', color, marginRight: '-0.26em'}}>ANDREA’S FASHION HAIR</div>
    </div>
  );
};
