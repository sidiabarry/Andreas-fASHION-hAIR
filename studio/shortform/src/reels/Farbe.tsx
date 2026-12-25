import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {C, SANS} from '../brand';
import {Endkarte} from '../lib/Endkarte';
import {Meta, Stage, cue} from '../lib/Stage';
import {Line, Micro} from '../lib/Type';
import {Farbwort, Kuerzer, Laenger, Lockig, Straehne, TON, Ton} from '../lib/Woerter';
import meta from '../data/farbe.json';

const M = meta as Meta;
const S = Object.fromEntries(M.cuts.map((c) => [c.id, c.start])) as Record<string, number>;
const w = (t: string, n = 0) => cue(M, t, n);
export const FARBE_FRAMES = M.frames + M.abspann;

const Feld: React.FC<{x?: number; y: number; w?: number; children: React.ReactNode}> = ({x = 0, y, w: b = 1080, children}) => (
  <div style={{position: 'absolute', left: x, top: y, width: b}}>{children}</div>
);

/** Die Wunschfarben: Wort und Musterstraehne. Das Haar im Film bleibt echt und unveraendert, gefaerbt wird nur die Zeichnung. */
const WORT = {size: 188, x: 66, y: 292}, STR = {x: 84, y: 548, len: 700};
const VIER: [string, Ton][] = [['schoko', TON.schoko], ['kupfer', TON.kupfer], ['schwarz', TON.schwarz], ['blau', TON.blau]];

export const Farbe: React.FC = () => {
  const f = useCurrentFrame();
  const E = M.frames, F = S.fluss, G = S.farben;
  return (
    <AbsoluteFill>
      <Stage
        meta={M}
        hinten={
          <>
            {f < F + 4 ? (
              <Feld y={238}>
                <Line size={158} out={F - 4} weg={6} words={[{t: 'Nicht deine', at: -9}]} lead={0.9} />
                <Line size={310} weight={600} out={F - 3} weg={6} words={[{t: 'Farbe?', at: -5, it: true}]} lead={0.8} />
              </Feld>
            ) : null}
            {f >= F && f < F + 62 ? <div style={{position: 'absolute', left: 74, top: 242}}><Micro at={F + 2} out={F + 49} size={36} color="#3b3029">Zum Beispiel</Micro></div> : null}
            <Farbwort at={F + 5} dur={11} out={F + 26} {...WORT} von="#b4975f" nach="#4b2a18" t="Schokobraun." />
            <Farbwort at={F + 31} dur={11} out={F + 48} {...WORT} von="#4b2a18" nach="#a9501f" t="Kupfer." />
            <Straehne id="fluss" at={F + 3} out={F + 49} {...STR} toene={[{t: F + 3, ton: TON.blond}, {t: F + 5, ton: TON.schoko}, {t: F + 31, ton: TON.kupfer}]} />
            {f >= w('maßgefertigt') - 4 && f < S.laenger + 4 ? (
              <Feld x={66} y={296} w={980}><Line align="left" size={190} weight={600} out={S.laenger - 4} weg={5} words={[{t: 'Maßgefertigt.', at: w('maßgefertigt') - 2, it: true, gold: true}]} /></Feld>
            ) : null}
            {f >= S.laenger && f < S.locken ? (
              <Feld x={72} y={232} w={900}><Line align="left" size={104} words={[{t: 'auch', at: S.laenger + 2}]} /></Feld>
            ) : null}
            <Laenger at={w('länger') - 1} out={S.kuerzer} size={156} x={66} y={326} zug={2.45} />
            <Kuerzer at={S.kuerzer} schnitt={w('kürzer') + 5} out={S.locken} size={156} x={66} y={326} zug={2.45} />
            <Lockig at={w('lockige') - 1} out={G} size={236} x={76} y={248} />
            {f >= G + 8 && f < G + 68 ? <div style={{position: 'absolute', left: 74, top: 242}}><Micro at={G + 10} out={G + 57} size={36} color="#3b3029">Egal welche Farbe</Micro></div> : null}
            <Farbwort at={G + 15} dur={8} out={G + 39} {...WORT} von="#b4975f" nach="#121014" t="Schwarz." />
            <Farbwort at={G + 44} dur={8} out={G + 57} {...WORT} von="#121014" nach="#1d47b8" t="Blau." />
            <Straehne id="farben" at={G + 12} out={G + 56} {...STR} dur={8} toene={[{t: G + 12, ton: TON.blond}, {t: G + 15, ton: TON.schwarz}, {t: G + 44, ton: TON.blau}]} />
            {f >= G + 58 && f < S.wunsch + 4 ? (
              <Feld x={66} y={290} w={900}><Line align="left" size={196} weight={600} out={S.wunsch - 2} weg={5} words={[{t: 'Du', at: G + 61}, {t: 'wählst.', at: G + 62, it: true}]} /></Feld>
            ) : null}
            {VIER.map(([name, ton], i) => <Straehne key={name} id={'wahl-' + name} at={G + 61 + i * 2} out={S.wunsch - 3} x={84 + i * 224} y={548} len={176} dick={30} n={18} toene={[{t: 0, ton}]} />)}
            {f >= S.wunsch ? (
              <Feld x={0} y={240}>
                <Line size={120} words={[{t: 'Wir', at: w('wir') + 1}, {t: 'erfüllen', at: w('erfüllen')}, {t: 'jeden', at: w('jeden')}]} />
                <Line size={284} weight={600} lead={0.82} words={[{t: 'Wunsch.', at: w('Wunsch', 1) - 2, it: true, gold: true}]} />
              </Feld>
            ) : null}
          </>
        }
      />
      <Endkarte at={E - 3} foto="haar" titel={<>Auf <i>Maß.</i></>} fakten={['Farbe', 'Länge', 'Struktur']}
        extra={<div style={{fontFamily: SANS, fontSize: 38, lineHeight: 1.36, color: C.muted, fontWeight: 480}}><span style={{color: C.ink, fontWeight: 600}}>Farbberatung per WhatsApp</span><br />Gefertigt in 15 bis 20 Werktagen</div>} />
    </AbsoluteFill>
  );
};
