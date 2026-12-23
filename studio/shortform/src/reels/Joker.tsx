import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {EASE, EASE_IO, mix, ramp} from '../brand';
import {Endkarte} from '../lib/Endkarte';
import {JokerCard} from '../lib/Marke';
import {VSpur} from '../lib/Spur';
import {Meta, Shot, Stage, cue} from '../lib/Stage';
import {Strand} from '../lib/Strand';
import {Terminbuch} from '../lib/Terminbuch';
import {Line} from '../lib/Type';
import meta from '../data/joker.json';

const M = meta as Meta;
const S = Object.fromEntries(M.cuts.map((c) => [c.id, c.start])) as Record<string, number>;
const w = (t: string, n = 0) => cue(M, t, n);
export const JOKER_FRAMES = M.frames + M.abspann;

const shots: Record<string, Shot> = {
  hook: {z: [1.04, 1.1], at: [480, 860]},
  sache: {z: [1.1, 1.13], at: [480, 860]},
  joker: {z: [1.0, 1.04], at: [400, 640]},
  frau: {z: [1.08, 1.13], at: [400, 640]},
  warum: {z: [1.34, 1.4], at: [330, 760]},
  weil: {z: [1.4, 1.42], at: [330, 760]},
  zeit: {z: [1.0, 1.04], at: [330, 640]},
  termine: {z: [1.1, 1.14], at: [360, 640]},
  schoen: {z: [1.0, 1.05], at: [420, 640]},
  loesung: {z: [1.0, 1.04], at: [420, 640]},
  wirklich: {z: [1.08, 1.12], at: [520, 640]},
};

const Feld: React.FC<{x: number; y: number; w: number; children: React.ReactNode}> = ({x, y, w: b, children}) => (
  <div style={{position: 'absolute', left: x, top: y, width: b}}>{children}</div>
);

/** Karte 1: kommt verdeckt, dreht sich genau auf „Joker“, verschwindet auf „zu Hause“ hinter Andreas Schulter */
const KarteEins: React.FC = () => {
  const f = useCurrentFrame();
  const da = w('auch') - 6, dreh = w('Joker') - 5, weg = w('zu') - 2;
  const p = ramp(f, da, 20, EASE), d = ramp(f, dreh, 17, EASE_IO), q = ramp(f, weg, 15, EASE_IO);
  if (f < da || q >= 1) return null;
  const lift = Math.sin(Math.min(1, d) * Math.PI);
  const float = Math.sin((f - da) / 17) * 7;
  return (
    <div style={{position: 'absolute', left: 650, top: 286, perspective: 1500, transform: `translate(${(1 - p) * 520 - q * 170}px, ${(1 - p) * -60 + float - lift * 34 + q * 760}px) rotate(${mix(24, 5.5, p) + q * 16}deg) scale(${1 + lift * 0.09})`, transformOrigin: '50% 60%'}}>
      <JokerCard w={344} dreh={180 - 180 * d} glanz={(f - dreh - 12) / 26} p={ramp(f, dreh + 5, 34, EASE_IO)} sway={Math.sin(f / 13)} />
    </div>
  );
};

/** Karte 2: wird auf den ausgebuchten Samstag gelegt */
const KarteZwei: React.FC = () => {
  const f = useCurrentFrame();
  const at = w('trotzdem') - 4, p = ramp(f, at, 9, EASE);
  const q = ramp(f, S.loesung - 1, 12, EASE_IO);
  if (f < at || q >= 1) return null;
  return (
    <div style={{position: 'absolute', left: 612, top: 330, perspective: 1500, transform: `translate(${(1 - p) * 420}px, ${(1 - p) * 900 - q * 1100}px) rotate(${mix(-26, -5, p)}deg) scale(${1.3 - 0.3 * p})`, transformOrigin: '50% 50%'}}>
      <JokerCard w={392} dreh={mix(-46, 0, p)} glanz={(f - at - 9) / 24} sway={Math.sin(f / 13)} />
    </div>
  );
};

const Buch: React.FC = () => {
  const f = useCurrentFrame();
  const at = S.zeit - 3, p = ramp(f, at, 15, EASE), hit = w('trotzdem') + 3;
  const q = ramp(f, S.loesung - 1, 11, EASE_IO);
  if (f < at || q >= 1) return null;
  const j = f >= hit && f < hit + 12 ? Math.exp(-(f - hit) / 4) * Math.sin((f - hit) * 1.9) * 2.4 : 0;
  return (
    <div style={{position: 'absolute', left: 668, top: 282, transform: `translate(${(1 - p) * 90}px, ${(1 - p) * -760 - q * 1100}px) rotate(${mix(15, 3.2, p) + j}deg)`, transformOrigin: '50% 0'}}>
      <Terminbuch w={344} streich={[w('Zeit'), w('hast') + 1, w('Friseur'), w('gehen'), w('oder')]} stempel={w('Minute')} />
    </div>
  );
};

export const Joker: React.FC = () => {
  const f = useCurrentFrame();
  const src = M.cuts[0].src + f;
  const E = M.frames;
  return (
    <AbsoluteFill>
      <Stage
        meta={M}
        shots={shots}
        hinten={
          <>
            {/* I. Haken */}
            {f < S.sache + 4 ? (
              <Feld x={0} y={236} w={1080}>
                <Line size={186} out={S.sache - 4} weg={7} words={[{t: 'Keine', at: -9}]} lead={0.86} />
                <Line size={300} out={S.sache - 3} weg={7} words={[{t: 'Perücke.', at: -5, it: true}]} lead={0.8} weight={600} />
              </Feld>
            ) : null}
            {/* II. Was es ist, und wie Andrea es nennt */}
            {f >= S.sache && f < 100 ? (
              <Feld x={0} y={244} w={1080}>
                <Line size={176} weight={600} out={w('auch') - 7} weg={7} lead={0.92} words={[{t: 'Echthaar', at: S.sache + 1, gold: true}]} />
                <Line size={176} out={w('auch') - 6} weg={7} lead={0.92} words={[{t: 'zum', at: w('eine')}, {t: 'Einklipsen.', at: w('Sache') - 2, it: true}]} />
              </Feld>
            ) : null}
            {f >= w('auch') - 1 && f < S.warum ? (
              <Feld x={70} y={250} w={620}>
                <Line align="left" size={74} out={S.frau - 5} weg={6} words={[{t: 'Andrea', at: w('auch')}, {t: 'nennt', at: w('auch') + 3}, {t: 'es', at: w('benennen')}, {t: 'ihren', at: w('benennen') + 3}]} />
                <Line align="left" size={270} weight={600} out={S.frau - 4} weg={6} lead={0.88} words={[{t: 'Joker.', at: w('Joker') - 1, it: true, gold: true}]} />
              </Feld>
            ) : null}
            <Strand d="M-40 616 C120 590 250 640 380 616 C470 600 540 560 640 588" at={w('Joker') + 2} dur={14} out={S.frau - 6} outDur={10} w={6} />
            <KarteEins />
            {f >= S.frau - 2 && f < S.warum ? (
              <Feld x={70} y={240} w={620}>
                <Line align="left" size={108} words={[{t: 'Jede', at: w('jede')}, {t: 'moderne', at: w('moderne'), it: true}]} />
                <Line align="left" size={108} words={[{t: 'Frau', at: w('Frau')}, {t: 'braucht', at: w('braucht')}]} />
                <Line align="left" size={108} words={[{t: 'so', at: w('so')}, {t: 'einen', at: w('ein', 1)}]} />
              </Feld>
            ) : null}
            {f >= w('zu') - 1 && f < S.warum ? (
              <Feld x={560} y={420} w={450}><Line align="right" size={150} weight={600} words={[{t: 'zu Hause.', at: w('zu'), it: true, gold: true}]} /></Feld>
            ) : null}
            {/* III. Warum */}
            {f >= S.warum && f < S.zeit ? (
              <Feld x={0} y={300} w={1080}><Line size={318} weight={600} lead={0.9} words={[{t: 'Warum?', at: S.warum - 4, it: true}]} dur={10} /></Feld>
            ) : null}
            <Buch />
            {f >= S.zeit - 2 && f < S.schoen ? (
              <>
                <Feld x={70} y={262} w={560}>
                  <Line align="left" size={128} out={S.termine - 4} weg={6} words={[{t: 'Keine', at: w('keine')}, {t: 'Zeit', at: w('Zeit'), it: true}]} />
                  <Line align="left" size={128} out={S.termine - 4} weg={6} words={[{t: 'für den', at: w('zum')}]} />
                  <Line align="left" size={128} out={S.termine - 4} weg={6} words={[{t: 'Friseur?', at: w('Friseur'), it: true}]} />
                </Feld>
                <Feld x={70} y={262} w={560}>
                  <Line align="left" size={128} out={S.schoen - 4} weg={6} words={[{t: 'Kein', at: w('keine', 1)}, {t: 'Termin', at: w('Termine'), it: true}]} />
                  <Line align="left" size={128} out={S.schoen - 4} weg={6} words={[{t: 'in letzter', at: w('in', 0)}]} />
                  <Line align="left" size={128} out={S.schoen - 4} weg={6} words={[{t: 'Minute?', at: w('Minute'), it: true}]} />
                </Feld>
              </>
            ) : null}
            {/* IV. Ausspielen */}
            <KarteZwei />
            {f >= S.schoen - 1 && f < S.loesung + 10 ? (
              <Feld x={70} y={262} w={620}>
                <Line align="left" size={136} out={S.loesung - 4} weg={6} words={[{t: 'Trotzdem', at: w('trotzdem')}]} />
                <Line align="left" size={244} weight={600} out={S.loesung - 4} weg={6} lead={0.86} words={[{t: 'schön.', at: w('schön'), it: true, gold: true}]} />
              </Feld>
            ) : null}
            {/* V. Loesung */}
            {f >= S.loesung && f < S.wirklich + 4 ? (
              <Feld x={0} y={246} w={1016}>
                <Line align="right" size={150} out={S.wirklich - 4} weg={6} words={[{t: 'Eine', at: w('eine', 1)}]} />
                <Line align="right" size={214} weight={600} lead={0.86} out={S.wirklich - 3} weg={6} words={[{t: 'Lösung.', at: w('Lösung'), it: true, gold: true}]} />
              </Feld>
            ) : null}
            {f >= S.wirklich ? (
              <Feld x={0} y={246} w={1016}>
                <Line align="right" size={138} words={[{t: 'Wirklich', at: w('wirklich')}]} />
                <Line align="right" size={222} weight={600} lead={0.86} words={[{t: 'schön.', at: w('schön', 1), it: true, gold: true}]} />
              </Feld>
            ) : null}
          </>
        }
        vorne={f < S.sache ? <VSpur seite="back" src={src} at={1} dur={17} /> : null}
      />
      <Endkarte at={E - 9} foto="haar" titel="V-Topper" fakten={['Echthaar', '46 cm', 'fünf Clips']} preis="490 €" neben={['Einzelstück', 'Versand in DE kostenlos']} />
    </AbsoluteFill>
  );
};
