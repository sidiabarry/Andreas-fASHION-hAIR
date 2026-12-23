import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {C, MONO, SANS, ramp} from '../brand';
import {Endkarte} from '../lib/Endkarte';
import {Meta, Shot, Stage, cue} from '../lib/Stage';
import {Line} from '../lib/Type';
import {Farbwort, Kuerzer, Laenger, Lockig} from '../lib/Woerter';
import meta from '../data/farbe.json';

const M = meta as Meta;
const S = Object.fromEntries(M.cuts.map((c) => [c.id, c.start])) as Record<string, number>;
const w = (t: string, n = 0) => cue(M, t, n);
export const FARBE_FRAMES = M.frames + M.abspann;

const shots: Record<string, Shot> = {
  frage: {z: [1.0, 1.05], at: [480, 700]},
  fluss: {z: [1.0, 1.07], at: [560, 760]},
  mass: {z: [1.07, 1.075], at: [560, 760]},
  laenger: {z: [1.02, 1.05], at: [420, 640]},
  kuerzer: {z: [1.05, 1.06], at: [420, 640]},
  locken: {z: [1.0, 1.03], at: [420, 640]},
  farben: {z: [1.02, 1.1], at: [560, 760]},
  wunsch: {z: [1.0, 1.05], at: [420, 700]},
};

const Feld: React.FC<{x?: number; y: number; w?: number; children: React.ReactNode}> = ({x = 0, y, w: b = 1080, children}) => (
  <div style={{position: 'absolute', left: x, top: y, width: b}}>{children}</div>
);

/** Ehrlich bleiben: sobald das Haar umgefaerbt ist, steht es da. */
const Hinweis: React.FC<{an: number; aus: number}> = ({an, aus}) => {
  const f = useCurrentFrame();
  const p = ramp(f, an, 5), z = ramp(f, aus, 5);
  if (f < an) return null;
  const echt = z > 0.5;
  return (
    <div style={{position: 'absolute', left: 74, top: 244, display: 'flex', alignItems: 'center', gap: 16, opacity: p * (echt ? z : 1 - z) * 1, fontFamily: MONO, fontWeight: 560, fontSize: 29, letterSpacing: '.12em', textTransform: 'uppercase', color: echt ? C.goldText : C.muted}}>
      <span style={{width: 17, height: 17, borderRadius: 99, background: echt ? '#d1941a' : 'transparent', border: `3px solid ${echt ? '#d1941a' : C.muted}`}} />
      {echt ? 'Originalfarbe' : 'Farbe simuliert'}
    </div>
  );
};

export const Farbe: React.FC = () => {
  const f = useCurrentFrame();
  const E = M.frames, F = S.fluss, G = S.farben;
  return (
    <AbsoluteFill>
      <Stage
        meta={M}
        shots={shots}
        hinten={
          <>
            {f < F + 4 ? (
              <Feld y={238}>
                <Line size={158} out={F - 4} weg={6} words={[{t: 'Nicht deine', at: -9}]} lead={0.9} />
                <Line size={310} weight={600} out={F - 3} weg={6} words={[{t: 'Farbe?', at: -5, it: true}]} lead={0.8} />
              </Feld>
            ) : null}
            <Farbwort at={F + 5} dur={11} out={F + 29} size={184} von="#cbb390" nach="#4b2a18" x={66} y={286} t="Schokobraun" />
            <Farbwort at={F + 31} dur={11} out={F + 54} size={270} von="#4b2a18" nach="#a9501f" x={66} y={262} t="Kupfer" />
            {f >= F && f < S.laenger ? <Hinweis an={F + 5} aus={F + 65} /> : null}
            {f >= w('maßgefertigt') - 4 && f < S.laenger + 4 ? (
              <Feld x={66} y={296} w={980}><Line align="left" size={190} weight={600} out={S.laenger - 4} weg={5} words={[{t: 'Maßgefertigt.', at: w('maßgefertigt') - 2, it: true, gold: true}]} /></Feld>
            ) : null}
            {f >= S.laenger && f < S.locken ? (
              <Feld x={72} y={232} w={900}><Line align="left" size={104} words={[{t: 'auch', at: S.laenger + 2}]} /></Feld>
            ) : null}
            <Laenger at={w('länger') - 1} out={S.kuerzer} size={196} x={66} y={326} />
            <Kuerzer at={S.kuerzer} schnitt={w('kürzer') + 5} out={S.locken} size={196} x={66} y={326} />
            <Lockig at={w('lockige') - 1} out={G} size={236} x={76} y={248} />
            <Farbwort at={G + 15} dur={8} out={G + 41} size={250} von="#cbb390" nach="#121014" x={66} y={276} t="schwarz." />
            <Farbwort at={G + 44} dur={8} out={G + 63} size={290} von="#121014" nach="#1d47b8" x={66} y={256} t="blau." />
            {f >= G + 63 && f < S.wunsch + 3 ? (
              <Feld x={66} y={290} w={900}><Line align="left" size={196} weight={600} out={S.wunsch - 4} weg={5} words={[{t: 'Du', at: G + 67}, {t: 'wählst.', at: G + 69, it: true}]} /></Feld>
            ) : null}
            {f >= G && f < S.wunsch ? <Hinweis an={G + 15} aus={G + 73} /> : null}
            {f >= S.wunsch ? (
              <Feld x={0} y={240}>
                <Line size={124} words={[{t: 'Wir', at: w('wir')}, {t: 'erfüllen', at: w('erfüllen')}, {t: 'jeden', at: w('jeden')}]} />
                <Line size={284} weight={600} lead={0.82} words={[{t: 'Wunsch.', at: w('Wunsch', 1), it: true, gold: true}]} />
              </Feld>
            ) : null}
          </>
        }
      />
      <Endkarte at={E - 9} foto="haar" titel={<>Auf <i>Maß.</i></>} fakten={['Farbe', 'Länge', 'Struktur']}
        extra={<div style={{fontFamily: SANS, fontSize: 38, lineHeight: 1.36, color: C.muted, fontWeight: 480}}><span style={{color: C.ink, fontWeight: 600}}>Gefertigt in 15 bis 20 Werktagen</span><br />Tageslichtvideo vor dem Versand</div>} />
    </AbsoluteFill>
  );
};
