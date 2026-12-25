import React from 'react';
import {Img, interpolateColors, staticFile, useCurrentFrame} from 'remotion';
import {C, EASE, SANS, SERIF, ramp} from '../brand';
import {Adresse, Kopfzeile, Milchglas, VBlende} from './Marke';
import {Strand} from './Strand';
import {foil} from './Type';

type Foto = 'haar' | 'clips';
/** Lage des V im freigestellten Atelierfoto (1240 px breit) */
const LAGE: Record<Foto, {w: number; left: number; top: number; v: string}> = {
  haar: {w: 1180, left: 0, top: 150, v: 'M338 474 C420 500 480 556 532 606 Q540 616 546 602 C566 548 588 480 604 416'},
  clips: {w: 1040, left: 28, top: 232, v: 'M350 420 C400 470 470 560 520 642 Q532 662 548 642 C606 566 680 500 742 470'},
};

/**
 * Abspann mit dem echten Atelierfoto vor dem Atelier hinter Milchglas. e = Frame, ab dem die Karte das Bild ganz bedeckt.
 * oben = Oberkante des Textblocks. Der Block (Titel, Fakten, Preis, Adresse) ist mit Fakten- und Preiszeile 488 px hoch und endet
 * so bei y = 1500: Darunter liegen bei Instagram und TikTok Name, Beschriftung und Ton (je nach Quelle 280 bis 420 px).
 */
export const Endkarte: React.FC<{at: number; foto: Foto; titel: React.ReactNode; fakten?: string[]; preis?: string; neben?: [string, string]; zeile?: string; extra?: React.ReactNode; oben?: number}> = ({at, foto, titel, fakten = [], preis, neben, zeile, extra, oben = 1012}) => {
  const f = useCurrentFrame();
  const e = at + 13, L = LAGE[foto];
  const z = 1.05 - 0.05 * ramp(f, at, 60, EASE);
  const t = ramp(f, e + 1, 15);
  const blende = `linear-gradient(to bottom,#000 0,#000 ${oben - 110}px,transparent ${oben + 142}px)`;      // das Haar laeuft hinter dem Titel aus
  return (
    <VBlende at={at}>
      <Milchglas />
      <div style={{position: 'absolute', inset: 0, transform: `scale(${z})`, transformOrigin: '540px 640px', WebkitMaskImage: blende, maskImage: blende}}>
        <Img src={staticFile(`gemeinsam/v-topper-${foto}.webp`)} style={{position: 'absolute', left: L.left, top: L.top, width: L.w}} />
        <Strand d={L.v} at={e - 4} dur={18} w={6} hairs={2} spread={4} />
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 236}}><Kopfzeile at={at + 8} /></div>
      <div style={{position: 'absolute', left: 0, right: 0, top: oben, textAlign: 'center'}}>
        <div style={{fontFamily: SERIF, fontWeight: 600, fontSize: 158, lineHeight: 1, letterSpacing: '-0.022em', color: C.ink, opacity: t, transform: `translateY(${(1 - t) * 46}px)`}}>{titel}</div>
        {fakten.length ? <div style={{display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 20, marginTop: 20, fontFamily: SANS, fontWeight: 520, fontSize: 42, color: C.muted}}>
          {fakten.map((x, i) => {
            const p = ramp(f, e + 4 + i * 3, 12);
            return (
              <React.Fragment key={x}>
                {i ? <svg width="22" height="18" viewBox="0 0 22 18" style={{opacity: p}}><path d="M2 3 L11 15 L20 3" fill="none" stroke="#c48a12" strokeWidth="2.6" strokeLinecap="round" /></svg> : null}
                <span style={{opacity: p, transform: `translateY(${(1 - p) * 16}px)`, color: interpolateColors(p, [0, 1], ['#c48a12', C.muted])}}>{x}</span>
              </React.Fragment>
            );
          })}
        </div> : null}
        {zeile ? <div style={{marginTop: 20, fontFamily: SERIF, fontStyle: 'italic', fontWeight: 600, fontSize: zeile.length > 30 ? 56 : 60, color: C.goldText, opacity: ramp(f, e + 12, 14)}}>{zeile}</div> : null}
        {extra ? <div style={{marginTop: 22, opacity: ramp(f, e + 11, 12), transform: `translateY(${(1 - ramp(f, e + 11, 14)) * 24}px)`}}>{extra}</div> : null}
        {preis ? (
          <div style={{display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 28, marginTop: 14, opacity: ramp(f, e + 11, 12), transform: `translateY(${(1 - ramp(f, e + 11, 14)) * 24}px)`}}>
            <div style={{fontFamily: SERIF, fontWeight: 600, fontSize: 112, lineHeight: 1, letterSpacing: '-0.02em', fontVariantNumeric: 'lining-nums', ...foil(f, e + 11, 1.2)}}>{preis}</div>
            {neben ? (
              <div style={{textAlign: 'left', borderLeft: '2px solid #d9bf8c', paddingLeft: 26, fontFamily: SANS, fontSize: 36, lineHeight: 1.3, color: C.muted, fontWeight: 480}}>
                <div style={{color: C.ink, fontWeight: 600}}>{neben[0]}</div><div>{neben[1]}</div>
              </div>
            ) : null}
          </div>
        ) : null}
        <div style={{marginTop: 30}}><Adresse at={e + 18} /></div>
      </div>
    </VBlende>
  );
};
