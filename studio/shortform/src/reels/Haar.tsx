import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {C, EASE, EASE_IO, MONO, mix, ramp} from '../brand';
import {Endkarte} from '../lib/Endkarte';
import {Haarbuchstaben, Kreis, Lupe, Papier} from '../lib/Lupe';
import {Meta, Stage} from '../lib/Stage';
import {Strand} from '../lib/Strand';
import {Line} from '../lib/Type';
import {Glaenzt, Schwingt} from '../lib/Woerter';
import meta from '../data/haar.json';

const M = meta as Meta;
const S = Object.fromEntries(M.cuts.map((c) => [c.id, c.start])) as Record<string, number>;
export const HAAR_FRAMES = M.frames + M.abspann;

/** Taktgitter: 112 Schlaege pro Minute, ein Takt = 64,3 Frames. Jede Szene ist genau ein Takt. */
const TAKT = 64.286, B = (n: number) => Math.round(n * TAKT);
const LUPE = S.genau + 6, FILM0 = LUPE + 14, WACHS = B(3) - 15, LINSE = B(3), WORT = B(4), KARTE = B(5) - 9;

const Feld: React.FC<{x?: number; y: number; w?: number; children: React.ReactNode}> = ({x = 0, y, w: b = 1080, children}) => (
  <div style={{position: 'absolute', left: x, top: y, width: b}}>{children}</div>
);

/** Dunkles Schild fuer den Fotohinweis */
const SCHILD: React.CSSProperties = {position: 'absolute', fontFamily: MONO, fontWeight: 560, fontSize: 31, lineHeight: 1.36, letterSpacing: '.13em', textTransform: 'uppercase', whiteSpace: 'nowrap', color: '#fff8e8', background: 'rgba(30,24,19,.62)'};

/** Weg der Lupe: ansetzen, ein Stueck am Haar entlanggleiten, zur Linse werden, sich in die Buchstaben zurueckziehen.
 *  Andrea hebt das Haarteil in dieser Szene an: Die Lupe bleibt deshalb im oberen Drittel, wo bis zum Schluss Haar unter ihr liegt.
 *  Sie kommt von links und wird von links unten gehalten: Ein Griff nach rechts laege quer ueber Andreas Gesicht. */
const kreis = (f: number): Kreis => {
  const an = ramp(f, LUPE, 15, EASE), zug = ramp(f, LUPE + 11, WACHS - LUPE - 6, EASE_IO), gross = ramp(f, WACHS, 17, EASE_IO), zu = ramp(f, WORT - 1, 17, EASE_IO);
  const x = mix(-330, 296, an) + zug * 34 + Math.sin((f - LUPE) / 11) * 12 * (1 - gross), y = mix(1500, 832, an) + zug * 128, foto = (1 - gross) * (1 - gross);
  return {x: mix(mix(x, 540, gross), 540, zu), y: mix(mix(y, 1440, gross), 1005, zu), r: mix(mix(196, 792, gross), 0, zu), versatz: [-250 * foto, -560 * foto]};
};

/** Zeile „Es … wie Haar.“: gleicher Platz, nur das Verb wechselt */
const Vergleich: React.FC<{at: number; out: number; verb: React.ReactNode}> = ({at, out, verb}) => {
  const f = useCurrentFrame();
  const weg = ramp(f, out, 7, EASE_IO);
  return (
    <div style={{opacity: 1 - weg, transform: `translateY(${-weg * 40}px)`}}>
      <div style={{display: 'flex', justifyContent: 'center', alignItems: 'baseline', gap: 26, height: 150}}>
        <Line size={116} words={[{t: 'Es', at}]} />
        {verb}
        <Line size={116} words={[{t: 'wie', at: at + 9}]} />
      </div>
      <Line size={296} weight={600} lead={0.8} words={[{t: 'Haar.', at: at + 14, it: true}]} />
    </div>
  );
};

export const Haar: React.FC = () => {
  const f = useCurrentFrame();
  const k = kreis(f), iris = ramp(f, WACHS + 2, 16, EASE_IO);
  return (
    <AbsoluteFill style={{background: C.paper}}>
      {iris < 1 ? (
        <Stage
          meta={M}
          hinten={
            <>
              {/* 1. Die Frage, die sich jede stellt */}
              {f < S.schwingt + 4 ? (
                <>
                  {/* „Ist das“ kleiner und „echt“ tiefer, sonst steckt das h im t der oberen Zeile */}
                  <Feld y={234}><Line size={146} out={S.schwingt - 5} weg={7} words={[{t: 'Ist', at: -14}, {t: 'das', at: -12}]} lead={0.86} /></Feld>
                  <Feld x={122} y={358} w={700}><Line align="left" size={392} weight={600} lead={0.8} out={S.schwingt - 4} weg={7} words={[{t: 'echt', at: -9, it: true}]} /></Feld>
                  <Strand d="M772 446 C764 380 808 342 862 342 C922 342 960 384 958 434 C956 506 858 508 852 588" at={-12} dur={20} out={S.schwingt - 7} outDur={9} w={15} hairs={3} spread={5} />
                  <svg width="1080" height="1920" style={{position: 'absolute', inset: 0}}><circle cx="849" cy="640" r={15 * ramp(f, 3, 9) * (1 - ramp(f, S.schwingt - 7, 6))} fill="#d1941a" /></svg>
                </>
              ) : null}
              {/* 2. Erste Beobachtung */}
              {f >= S.schwingt && f < S.genau + 4 ? (
                <Feld y={244}><Vergleich at={S.schwingt + 1} out={S.genau - 6} verb={<Schwingt at={S.schwingt + 4} size={146} />} /></Feld>
              ) : null}
              {/* 3. Genauer hinsehen */}
              {f >= S.genau && f < LINSE ? (
                <Feld y={246} w={960}>
                  <Line align="right" size={138} out={WACHS - 3} weg={7} words={[{t: 'Schau', at: S.genau + 1}]} />
                  <Line align="right" size={228} weight={600} lead={0.86} out={WACHS - 2} weg={7} words={[{t: 'genau', at: S.genau + 8, it: true, gold: true}]} />
                  <Line align="right" size={138} out={WACHS - 1} weg={7} words={[{t: 'hin.', at: S.genau + 16}]} />
                </Feld>
              ) : null}
            </>
          }
        />
      ) : null}
      {/* Papier-Iris hinter der wachsenden Linse */}
      {iris > 0 && f < WORT + 20 ? (
        <Papier style={iris < 1 ? {WebkitMaskImage: `radial-gradient(circle ${40 + iris * 2300}px at ${k.x}px ${k.y}px, #000 82%, transparent 100%)`, maskImage: `radial-gradient(circle ${40 + iris * 2300}px at ${k.x}px ${k.y}px, #000 82%, transparent 100%)`} : undefined} />
      ) : null}
      {/* 5. Die Buchstaben bestehen aus dem Haar */}
      {f >= WORT - 2 ? <Haarbuchstaben t="HAAR" von={FILM0} grund={1262} size={301} seite={-6} /> : null}
      {f >= WORT - 2 ? (
        <>
          <Feld y={566}><Line size={176} words={[{t: 'Weil', at: WORT + 1}, {t: 'es', at: WORT + 5}]} /></Feld>
          <Feld y={1290}><Line size={214} weight={600} words={[{t: 'ist.', at: WORT + 32, it: true, gold: true}]} /></Feld>
        </>
      ) : null}
      {/* 4. Zweite Beobachtung, durch die Riesenlinse */}
      {f >= LINSE - 4 && f < WORT + 4 ? <Feld y={244}><Vergleich at={LINSE - 2} out={WORT - 5} verb={<Glaenzt at={LINSE + 1} size={146} />} /></Feld> : null}
      {f >= LUPE && f < WORT + 18 ? <Lupe k={k} von={FILM0} griff={1 - ramp(f, WACHS + 2, 9)} rand={mix(20, 30, ramp(f, WACHS, 16))} dreh={130 + Math.sin((f - LUPE) / 14) * 5} /> : null}
      {/* Ehrlich bleiben: Die Linse zeigt ein Foto desselben Stuecks, keine Vergroesserung des Films. Der Hinweis steht, solange das Foto zu sehen ist,
          zuerst direkt unter der Lupe, nach links versetzt, damit Andreas Kinn frei bleibt (tiefer im Bild laege er auf dem gefilmten Haar und meinte das Falsche), dann in der Linse, danach als Bildnachweis unter den Buchstaben */}
      {f >= LUPE + 7 && f < WACHS + 6 ? (
        <div style={{...SCHILD, left: k.x - 200, top: k.y + 236, padding: '15px 28px 13px', borderRadius: 26, opacity: ramp(f, LUPE + 7, 8) * (1 - ramp(f, WACHS - 1, 5))}}>Foto: dasselbe<br />Stück im Atelier</div>
      ) : null}
      {f >= WACHS + 8 && f < WORT + 7 ? (
        <div style={{position: 'absolute', left: 0, width: 1080, top: 1438, display: 'flex', justifyContent: 'center', opacity: ramp(f, WACHS + 8, 8) * (1 - ramp(f, WORT, 6))}}>
          <div style={{...SCHILD, position: 'static', padding: '13px 26px 12px', borderRadius: 99}}>Foto: dasselbe Stück im Atelier</div>
        </div>
      ) : null}
      {f >= WORT + 9 && f < KARTE + 14 ? (
        <div style={{position: 'absolute', left: 102, top: 1300, fontFamily: MONO, fontWeight: 500, fontSize: 26, lineHeight: 1.36, letterSpacing: '.07em', textTransform: 'uppercase', color: C.muted, opacity: ramp(f, WORT + 9, 10)}}>Foto: dasselbe<br />Stück im Atelier</div>
      ) : null}
      <Endkarte at={KARTE} foto="haar" titel="V-Topper" zeile="Echthaar für mehr Fülle am Oberkopf" preis="490 €" neben={['Einzelstück, 46 cm', 'Versand in DE kostenlos']} oben={998} />
    </AbsoluteFill>
  );
};
