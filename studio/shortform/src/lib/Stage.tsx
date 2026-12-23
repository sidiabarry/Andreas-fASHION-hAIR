import React, {createContext, useContext} from 'react';
import {AbsoluteFill, Freeze, Img, OffthreadVideo, staticFile, useCurrentFrame} from 'remotion';
import {H, W} from '../brand';

export type Cut = {id: string; start: number; frames: number; src: number};
/** kamera: je Bild Zoom, Versatz x, Versatz y. Die Fahrt steht je Schnitt in reels/<id>.json und ist in den Bildebenen schon eingerechnet (tools/build.py). */
export type Meta = {id: string; fps: number; frames: number; bild: number; abspann: number; cuts: Cut[]; words: {w: string; f0: number; f1: number; cut: string}[]; kamera: number[][]};

const Cam = createContext({s: 1, tx: 0, ty: 0});
export const useCam = () => useContext(Cam);

export const cutAt = (m: Meta, f: number) => m.cuts.find((c) => f >= c.start && f < c.start + c.frames) ?? m.cuts[m.cuts.length - 1];
export const cue = (m: Meta, w: string, nth = 0) => {
  const hits = m.words.filter((x) => x.w.toLowerCase() === w.toLowerCase());
  if (!hits[nth]) throw new Error(`Wort fehlt: ${w} (${nth})`);
  return hits[nth].f0;
};

/** Ebenen: der leere Raum unscharf -> Lichtschleier -> Schrift -> Andrea und Haar -> Grafik am Bild -> Vordergrund.
 *  Andrea und das Haar liegen als eigene Ebene ueber dem Raum, damit Schrift zwischen ihr und der Wand stehen kann.
 *  Raum und Andrea kommen fertig gefahren in 1080x1920 (kein Skalieren im Browser: das wuerde weichzeichnen). `vorne` haengt am Bild und faehrt mit. */
export const Stage: React.FC<{meta: Meta; hinten?: React.ReactNode; vorne?: React.ReactNode; children?: React.ReactNode}> = ({meta, hinten, vorne, children}) => {
  const f = useCurrentFrame();
  const k = Math.min(f, meta.bild - 1);
  const [s, tx, ty] = meta.kamera[k];
  return (
    <Cam.Provider value={{s, tx, ty}}>
      <AbsoluteFill style={{background: '#efe6da', overflow: 'hidden'}}>
        <Freeze frame={k}>
          <OffthreadVideo muted src={staticFile(`${meta.id}/raum.mp4`)} style={{width: W, height: H, position: 'absolute'}} />
        </Freeze>
        {/* Lichtschleier: Im Schriftband liegt ein Hauch helles Licht auf der Wand (hinter Andrea). Er haelt Tinte und Gold vor dem goldenen Bild lesbar, ohne Kasten. */}
        <AbsoluteFill style={{background: 'linear-gradient(to bottom, rgba(252,248,241,.50) 0px, rgba(252,248,241,.58) 240px, rgba(252,248,241,.52) 560px, rgba(252,248,241,0) 900px)'}} />
        <AbsoluteFill>{hinten}</AbsoluteFill>
        <Img src={staticFile(`${meta.id}/fg/${String(k).padStart(4, '0')}.webp`)} style={{width: W, height: H, position: 'absolute'}} />
        <AbsoluteFill style={{transform: `translate(${tx}px, ${ty}px) scale(${s})`, transformOrigin: '0 0'}}>{vorne}</AbsoluteFill>
        {children}
      </AbsoluteFill>
    </Cam.Provider>
  );
};
