import React, {createContext, useContext} from 'react';
import {AbsoluteFill, Freeze, Img, OffthreadVideo, staticFile, useCurrentFrame} from 'remotion';
import {EASE_IO, H, W, mix, ramp} from '../brand';
import {Licht, Staub} from './Licht';

export type Cut = {id: string; start: number; frames: number; src: number};
export type Meta = {id: string; fps: number; frames: number; bild: number; abspann: number; cuts: Cut[]; words: {w: string; f0: number; f1: number; cut: string}[]};
/** Kamerafahrt je Schnitt: Zoom von/nach, Zielpunkt im Bild; papier = wie stark der Raum zur Papierwand wird */
export type Shot = {z?: [number, number]; at?: [number, number]; papier?: [number, number]; ab?: number; dauer?: number; unten?: number};

const Cam = createContext({s: 1, tx: 0, ty: 0});
export const useCam = () => useContext(Cam);

export const cutAt = (m: Meta, f: number) => m.cuts.find((c) => f >= c.start && f < c.start + c.frames) ?? m.cuts[m.cuts.length - 1];
export const cue = (m: Meta, w: string, nth = 0) => {
  const hits = m.words.filter((x) => x.w.toLowerCase() === w.toLowerCase());
  if (!hits[nth]) throw new Error(`Wort fehlt: ${w} (${nth})`);
  return hits[nth].f0;
};

/** Ebenen: Raum -> Papierwand -> Schrift -> Andrea und Haar -> Vordergrund */
export const Stage: React.FC<{meta: Meta; shots: Record<string, Shot>; hinten?: React.ReactNode; vorne?: React.ReactNode; children?: React.ReactNode}> = ({meta, shots, hinten, vorne, children}) => {
  const f = useCurrentFrame();
  const c = cutAt(meta, f);
  const sh = shots[c.id] ?? {};
  const k = Math.min(f, meta.bild - 1);
  const t = (f - c.start) / Math.max(1, c.frames - 1);
  const z = sh.z ?? [1, 1.03];
  const s = mix(z[0], z[1], EASE_IO(Math.min(1, Math.max(0, t))) * 0.5 + 0.5 * Math.min(1, t));
  const [ox, oy] = sh.at ?? [W / 2, 900];
  const tx = ox * (1 - s), ty = oy * (1 - s);
  const p = sh.papier ?? [1, 1];
  const v = mix(p[0], p[1], ramp(f, c.start + (sh.ab ?? 0), sh.dauer ?? 14, EASE_IO));
  const low = sh.unten ?? 1;
  const mask = low < 1 ? `linear-gradient(to bottom, #000 0, #000 42%, rgba(0,0,0,${low}) 62%)` : undefined;
  const move = {transform: `translate(${tx}px, ${ty}px) scale(${s})`, transformOrigin: '0 0'} as const;
  return (
    <Cam.Provider value={{s, tx, ty}}>
      <AbsoluteFill style={{background: '#fbf7f1', overflow: 'hidden'}}>
        <AbsoluteFill style={move}>
          <Freeze frame={k}>
            {v < 1 || low < 1 ? <OffthreadVideo muted src={staticFile(`${meta.id}/bg.mp4`)} style={{width: W, height: H, position: 'absolute'}} /> : null}
            {v > 0 ? (
              <div style={{position: 'absolute', inset: 0, opacity: v, WebkitMaskImage: mask, maskImage: mask}}>
                <OffthreadVideo muted src={staticFile(`${meta.id}/paper.mp4`)} style={{width: W, height: H}} />
              </div>
            ) : null}
          </Freeze>
          {v > 0 ? <div style={{position: 'absolute', inset: 0, opacity: v, WebkitMaskImage: mask, maskImage: mask}}><Licht /></div> : null}
        </AbsoluteFill>
        <AbsoluteFill>{hinten}{v > 0.5 ? <Staub seed={meta.id} /> : null}</AbsoluteFill>
        <AbsoluteFill style={move}>
          <Img src={staticFile(`${meta.id}/fg/${String(k).padStart(4, '0')}.webp`)} style={{width: W, height: H}} />
          {vorne}
        </AbsoluteFill>
        {children}
      </AbsoluteFill>
    </Cam.Provider>
  );
};
