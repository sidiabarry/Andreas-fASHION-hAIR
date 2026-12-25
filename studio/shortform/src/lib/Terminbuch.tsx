import React from 'react';
import {random, useCurrentFrame} from 'remotion';
import {C, EASE_IO, MONO, SERIF, ramp} from '../brand';

/** Das volle Terminbuch: jede Zeile wird mit einem goldenen Haar durchgestrichen, dann faellt der Stempel. */
export const Terminbuch: React.FC<{streich: number[]; stempel: number; w?: number}> = ({streich, stempel, w = 380}) => {
  const f = useCurrentFrame();
  const zeiten = ['09:00', '10:30', '12:00', '14:00', '16:30'];
  const st = ramp(f, stempel, 6), shake = f >= stempel && f < stempel + 7 ? Math.sin((f - stempel) * 2.6) * (7 - (f - stempel)) * 0.35 : 0;
  return (
    <div style={{width: 400, height: 590, transform: `scale(${w / 400}) rotate(${shake}deg)`, transformOrigin: '50% 0', position: 'relative'}}>
      <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(170deg,#ffffff,#fdf8ee 70%,#f6ecd9)', borderRadius: 10, boxShadow: '0 0 0 1px #eadfca, 0 30px 54px -18px rgba(60,42,28,.36), 0 6px 14px rgba(60,42,28,.12)'}} />
      <div style={{position: 'absolute', left: 152, top: -20, width: 96, height: 40, borderRadius: 9, background: 'linear-gradient(180deg,#fbe9b8,#c99a35 55%,#a8720c)', boxShadow: '0 6px 12px rgba(60,42,28,.28)'}}>
        <svg width="96" height="40"><path d="M14 27 V13 M27 27 V13 M40 27 V13 M53 27 V13 M66 27 V13 M79 27 V13" stroke="#fff6d8" strokeWidth="4" strokeLinecap="round" opacity=".85" /></svg>
      </div>
      <div style={{position: 'absolute', left: 34, top: 44, fontFamily: MONO, fontSize: 19, letterSpacing: '.22em', color: C.goldText, fontWeight: 500}}>SALONTERMINE</div>
      <div style={{position: 'absolute', left: 32, top: 66, fontFamily: SERIF, fontStyle: 'italic', fontWeight: 600, fontSize: 70, color: C.ink}}>Samstag</div>
      {zeiten.map((z, i) => {
        const y = 170 + i * 76, p = ramp(f, streich[i], 9, EASE_IO), r = (n: number) => (random(z + n) - 0.5) * 9;
        return (
          <div key={z}>
            <div style={{position: 'absolute', left: 32, right: 32, top: y + 66, height: 1.5, background: '#eadfca'}} />
            <div style={{position: 'absolute', left: 34, top: y + 15, fontFamily: MONO, fontSize: 32, color: p > 0.5 ? '#a99b8b' : C.ink, fontWeight: 500}}>{z}</div>
            <div style={{position: 'absolute', right: 34, top: y + 5, fontFamily: SERIF, fontStyle: 'italic', fontWeight: 600, fontSize: 44, color: '#a4481c', opacity: p}}>belegt</div>
            <svg width="400" height="60" style={{position: 'absolute', left: 0, top: y, overflow: 'visible'}}>
              <path d={`M22 ${38 + r(1)} C110 ${22 + r(2)} 170 ${46 + r(3)} 178 ${32 + r(4)}`} pathLength={1} strokeDasharray={`${p} 2`} opacity={p > 0 ? 1 : 0} fill="none" stroke="#c48a12" strokeWidth="4.5" strokeLinecap="round" />
            </svg>
          </div>
        );
      })}
      {st > 0 ? (
        <div style={{position: 'absolute', left: 30, top: 236, width: 360, textAlign: 'center', transform: `rotate(-13deg) scale(${2.1 - 1.1 * st})`, opacity: Math.min(1, st * 1.6)}}>
          <span style={{display: 'inline-block', padding: '8px 22px 14px', border: '5px solid #a4481c', borderRadius: 14, outline: '2px solid #a4481c', outlineOffset: 5, color: '#a4481c', background: 'rgba(255,250,240,.86)', fontFamily: SERIF, fontWeight: 600, fontSize: 58, letterSpacing: '.01em'}}>ausgebucht</span>
        </div>
      ) : null}
    </div>
  );
};
