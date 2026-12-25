import React from 'react';
import {Img, interpolateColors, staticFile, useCurrentFrame} from 'remotion';
import {C, EASE, EASE_IO, SANS, SERIF, ramp} from '../brand';
import {Adresse, Kopfzeile, Milchglas, VBlende} from './Marke';
import {Strand} from './Strand';
import {foil} from './Type';

type Foto = 'haar' | 'clips';
/** Lage des freigestellten Atelierfotos (1240 px breit) auf der Karte; v = seine echte V-Kante, aus der Deckung des Freistellers gelesen */
const LAGE: Record<Foto, {w: number; left: number; top: number; v: string}> = {
  haar: {w: 1180, left: 0, top: 150, v: 'M289 463 C304 463 319 466 333 471 C341 475 366 487 381 495 C395 503 407 511 419 519 C431 526 442 534 453 542 C463 550 472 558 482 566 C492 574 502 582 511 590 C521 597 532 608 538 608 C544 608 542 599 546 591 C549 582 556 568 560 556 C565 544 568 533 573 521 C578 510 584 498 589 486 C594 475 598 463 601 452 C604 441 606 423 607 417'},
  clips: {w: 1040, left: 28, top: 232, v: 'M382 417 C385 424 396 448 404 463 C412 479 420 494 431 509 C441 525 454 540 466 556 C478 571 491 587 502 603 C514 618 526 638 534 649 C543 660 547 667 553 667 C559 667 564 658 572 649 C579 640 590 627 600 615 C610 604 619 593 630 582 C641 571 653 560 666 548 C679 537 693 526 706 515 C719 504 739 487 746 482'},
};

/**
 * Abspann mit dem echten Atelierfoto vor dem Atelier hinter Milchglas. e = Frame, ab dem die Karte das Bild ganz bedeckt; erst dann
 * erscheint das Foto, sonst stuenden Filmhaar und Foto kurz nebeneinander.
 * oben = Oberkante des Textblocks. Der Block (Titel, Fakten, Preis, Adresse) ist mit Fakten- und Preiszeile 488 px hoch und endet
 * so bei y = 1500: Darunter liegen bei Instagram und TikTok Name, Beschriftung und Ton (je nach Quelle 280 bis 420 px).
 */
export const Endkarte: React.FC<{at: number; foto: Foto; titel: React.ReactNode; fakten?: string[]; preis?: string; neben?: [string, string]; zeile?: string; extra?: React.ReactNode; oben?: number}> = ({at, foto, titel, fakten = [], preis, neben, zeile, extra, oben = 1012}) => {
  const f = useCurrentFrame();
  const e = at + 13, L = LAGE[foto];
  const z = 1.05 - 0.05 * ramp(f, at, 60, EASE) + 0.03 * ramp(f, at + 42, 150, EASE_IO);      // kommt heran und zieht danach kaum merklich weiter: Die Karte steht, das Bild friert nicht ein
  const t = ramp(f, e + 1, 15);
  const blende = `linear-gradient(to bottom,#000 0,#000 ${oben - 110}px,transparent ${oben + 142}px)`;      // das Haar laeuft hinter dem Titel aus
  return (
    <VBlende at={at}>
      <Milchglas />
      <div style={{position: 'absolute', inset: 0, transform: `scale(${z})`, transformOrigin: '540px 640px', WebkitMaskImage: blende, maskImage: blende, opacity: ramp(f, e - 1, 9)}}>
        <Img src={staticFile(`gemeinsam/v-topper-${foto}.webp`)} style={{position: 'absolute', left: L.left, top: L.top, width: L.w}} />
        <Strand d={L.v} at={e + 1} dur={18} w={6} hairs={2} spread={4} />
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
