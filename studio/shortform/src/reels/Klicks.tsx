import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {C, EASE, EASE_IO, MONO, SERIF, mix, ramp} from '../brand';
import {Endkarte} from '../lib/Endkarte';
import {ClipRinge, VSpur} from '../lib/Spur';
import {Meta, Stage, cue} from '../lib/Stage';
import {Line, Micro, foil} from '../lib/Type';
import meta from '../data/klicks.json';

const M = meta as Meta;
const S = Object.fromEntries(M.cuts.map((c) => [c.id, c.start])) as Record<string, number>;
const w = (t: string, n = 0) => cue(M, t, n);
export const KLICKS_FRAMES = M.frames + M.abspann;
const KLICK = [36, 42, 48, 54, 60];      // dieselben Bilder stehen als Klangzeichen in reels/klicks.json
const VG = {x: 532, y: 400};      // unteres Ende des ersten g in „Verlängerung“ (Groesse 156, mittig): dort setzt die goldene Straehne an

const Feld: React.FC<{x?: number; y: number; w?: number; children: React.ReactNode}> = ({x = 0, y, w: b = 1080, children}) => (
  <div style={{position: 'absolute', left: x, top: y, width: b}}>{children}</div>
);

/** Wanduhr: der Zeiger streicht ein paar Minuten ab, nicht mehr */
const Uhr: React.FC<{at: number; out: number; x: number; y: number; r: number}> = ({at, out, x, y, r}) => {
  const f = useCurrentFrame();
  const p = ramp(f, at, 14, EASE_IO), z = ramp(f, at + 7, 26, EASE_IO), q = ramp(f, out, 7, EASE_IO);
  if (p <= 0 || q >= 1) return null;
  const a = z * 48, rad = (a - 90) * (Math.PI / 180), R = r * 0.86;
  return (
    <svg width={2 * r + 20} height={2 * r + 20} viewBox={`${-r - 10} ${-r - 10} ${2 * r + 20} ${2 * r + 20}`} style={{position: 'absolute', left: x - r - 10, top: y - r - 10, opacity: 1 - q, overflow: 'visible'}}>
      <circle r={r} fill="none" stroke="#b27a10" strokeWidth="5" strokeDasharray={`${p * 2 * Math.PI * r} 9999`} transform="rotate(-90)" strokeLinecap="round" />
      {Array.from({length: 60}, (_, i) => {
        const g = i % 5 === 0, on = ramp(f, at + 2 + i * 0.18, 5);
        return <line key={i} x1={0} y1={-r * (g ? 0.8 : 0.88)} x2={0} y2={-r * 0.93} stroke={g ? C.ink : '#b9a88f'} strokeWidth={g ? 5 : 2.4} transform={`rotate(${i * 6})`} opacity={on} strokeLinecap="round" />;
      })}
      <path d={`M0 0 L0 ${-R} A${R} ${R} 0 0 1 ${R * Math.cos(rad)} ${R * Math.sin(rad)} Z`} fill="#e8ae23" opacity={0.34 * Math.min(1, z * 5)} />
      <line x1="0" y1={r * 0.14} x2="0" y2={-r * 0.52} stroke={C.ink} strokeWidth="9" strokeLinecap="round" transform="rotate(305)" opacity={p} />
      <line x1="0" y1={r * 0.18} x2="0" y2={-r * 0.8} stroke="#a8720c" strokeWidth="6.5" strokeLinecap="round" transform={`rotate(${a})`} opacity={p} />
      <circle r="10" fill={C.ink} opacity={p} />
    </svg>
  );
};

/** „Verlängerung“: die Schleife des g waechst als goldenes Haar weiter die Wand hinunter. gx, gy: unteres Ende der Schleife des ersten g */
const Laenge: React.FC<{at: number; out: number; gx: number; gy: number}> = ({at, out, gx, gy}) => {
  const f = useCurrentFrame();
  const p = ramp(f, at + 5, 30, EASE_IO), q = ramp(f, out, 7, EASE_IO);
  if (f < at || q >= 1) return null;
  const s = Math.sin(f / 9) * 9;
  return (
    <svg width="1080" height="1920" style={{position: 'absolute', inset: 0, opacity: 1 - q, overflow: 'visible'}}>
      {[0, 1, 2, 3].map((i) => (
        <path key={i} d={`M${gx + i * 3} ${gy + i * 2} C${gx - 70 - i * 10} ${gy + 70} ${330 + s - i * 16} ${gy + 110 + i * 6} ${250 + s * 1.2 - i * 14} ${760} C${170 - i * 13 + s} ${880} ${120 + s * 1.6 - i * 11} ${1150} ${96 + s * 2 - i * 12} ${1580 + i * 26}`}
          pathLength={1} fill="none" stroke={['#b27a10', '#e0a92c', '#8f6209', '#cf9a26'][i]} strokeWidth={[6.5, 3.4, 2.6, 2][i]} strokeLinecap="round" strokeDasharray={`${Math.max(0, p * (1 + i * 0.05) - i * 0.05)} 2`} />
      ))}
    </svg>
  );
};

/** „Verdichtung“: das Wort wird vor den Augen dichter */
const Dichte: React.FC<{at: number; out: number; size: number}> = ({at, out, size}) => {
  const f = useCurrentFrame();
  const p = ramp(f, at, 11, EASE), d = ramp(f, at + 6, 15, EASE_IO), q = ramp(f, out, 6, EASE_IO);
  if (f < at || q >= 1) return null;
  return (
    <div style={{textAlign: 'center', opacity: 1 - q, lineHeight: 0.95, whiteSpace: 'nowrap'}}>
      <span style={{display: 'inline-block', fontFamily: SERIF, fontStyle: 'italic', fontWeight: 500, fontSize: size, letterSpacing: `${mix(0.05, -0.004, p)}em`, color: '#96660a', WebkitTextStroke: `${mix(0, 6.5 * size / 204, d)}px #96660a`, paintOrder: 'stroke', opacity: mix(0.4, 1, Math.max(p * 0.5, d)), transform: `translateY(${(1 - p) * 40}px)`}}>Verdichtung</span>
    </div>
  );
};

const Schritt: React.FC<{n: number; at: number; children: React.ReactNode; gold?: boolean}> = ({n, at, children, gold}) => {
  const f = useCurrentFrame();
  const p = ramp(f, at, 11, EASE);
  return (
    <div style={{display: 'flex', alignItems: 'center', gap: 26, height: 128, opacity: p, transform: `translateX(${(1 - p) * -70}px)`}}>
      <svg width="74" height="74" viewBox="-37 -37 74 74" style={{flex: 'none', overflow: 'visible'}}>
        <circle r="33" fill="#1e1813" /><circle r={33 * (1.6 - 0.6 * p)} fill="none" stroke="#d1941a" strokeWidth="4" />
        <text textAnchor="middle" y="15" fontFamily={SERIF} fontWeight={600} fontSize="46" fill="#f6d989" style={{fontVariantNumeric: 'lining-nums'}}>{n}</text>
      </svg>
      <div style={{fontFamily: SERIF, fontWeight: 600, fontStyle: gold ? 'italic' : 'normal', fontSize: 122, lineHeight: 1, letterSpacing: '-0.015em', color: C.ink, whiteSpace: 'nowrap', padding: '0 .08em .1em 0', ...(gold ? foil(f, at) : {})}}>{children}</div>
    </div>
  );
};

export const Klicks: React.FC = () => {
  const f = useCurrentFrame();
  const cut = M.cuts.find((c) => f >= c.start && f < c.start + c.frames) ?? M.cuts[M.cuts.length - 1];
  const src = cut.src + (f - cut.start);
  const E = M.frames;
  return (
    <AbsoluteFill>
      <Stage
        meta={M}
        hinten={
          <>
            {/* I. Haken: Frage, Handlung, Ergebnis */}
            {f < 40 ? (
              <Feld y={244} w={1032}>
                <Line size={164} out={32} weg={5} words={[{t: 'Feines Haar', at: -12}]} lead={0.92} />
                <Line size={176} weight={600} out={33} weg={5} words={[{t: 'am', at: -11}, {t: 'Oberkopf?', at: -10, it: true}]} lead={0.96} />
              </Feld>
            ) : null}
            {f >= 34 && f < 74 ? (
              <Feld y={236}>
                <Line size={150} out={63} weg={5} words={[{t: 'Fünf', at: 37}]} lead={0.88} />
                <Line size={270} weight={600} out={64} weg={5} words={[{t: 'Klicks.', at: 38, it: true}]} lead={0.84} />
              </Feld>
            ) : null}
            {f >= 63 && f < S.minuten + 3 ? (
              <Feld y={236}>
                <Line size={150} out={S.minuten - 4} weg={6} words={[{t: 'Mehr', at: w('Schauen') + 3}]} lead={0.88} />
                <Line size={290} weight={600} out={S.minuten - 3} weg={6} words={[{t: 'Haar.', at: w('Schauen') + 5, it: true, gold: true}]} lead={0.8} />
              </Feld>
            ) : null}
            {/* II. Wie lange es dauert und was es bringt. Andrea haelt das Haarteil in dieser Szene hoch: Rechts ist nur bis y 425 Platz,
                 die Zeilen stehen deshalb kleiner und hoeher als sonst, damit kein Wort hinter dem Haar verschwindet.
                 „eine tolle“ sagt sie nur: So bleibt die Zeitangabe lang genug stehen. */}
            {f >= S.minuten && f < w('Verlängerung') ? (
              <>
                <Uhr at={S.minuten + 3} out={w('tolle')} x={196} y={380} r={122} />
                <Feld x={352} y={240} w={700}>
                  <Line align="left" size={88} out={w('tolle')} weg={6} words={[{t: 'in ein paar', at: w('in')}]} />
                  <Line align="left" size={150} weight={600} out={w('tolle') + 1} weg={6} words={[{t: 'Minuten', at: w('Minuten') - 3, it: true, gold: true}]} />
                </Feld>
              </>
            ) : null}
            <Laenge at={w('Verlängerung') - 2} out={w('oder') - 1} gx={VG.x} gy={VG.y} />
            {f >= w('tolle') && f < w('oder') + 6 ? (
              <Feld y={246}>
                <Line size={156} weight={600} dur={11} out={w('oder') - 2} weg={5} words={[{t: 'Verlängerung', at: w('Verlängerung') - 2, it: true}]} color="#96660a" track={-0.02} />
              </Feld>
            ) : null}
            {f >= w('oder') - 1 && f < S.nach + 3 ? (
              <Feld y={246}>
                <div style={{display: 'flex', justifyContent: 'center', alignItems: 'baseline', gap: 26}}>
                  <Line size={104} out={S.nach - 3} weg={5} words={[{t: 'oder', at: w('oder')}]} />
                  <Dichte size={146} at={w('Verdichtung') - 2} out={S.nach - 3} />
                </div>
              </Feld>
            ) : null}
            {f >= S.nach && f < S.wirklich + 10 ? (
              <Feld x={70} y={240} w={900}>
                <Line align="left" size={122} out={S.wirklich + 4} weg={5} words={[{t: 'Je', at: w('je')}, {t: 'nach', at: w('nach')}]} />
                <Line align="left" size={230} weight={600} lead={0.84} out={S.wirklich + 4} weg={5} words={[{t: 'Wunsch.', at: w('Wunsch'), it: true, gold: true}]} />
              </Feld>
            ) : null}
            {/* III. Drei Schritte */}
            {f >= S.wirklich && f < S.ueberzeugt ? (
              <Feld x={72} y={244} w={940}>
                <Schritt n={1} at={S.wirklich + 9}>Auflegen.</Schritt>
                <Schritt n={2} at={S.einfach + 8}>Clips schließen.</Schritt>
                <Schritt n={3} at={S.sehr + 1} gold>Fertig.</Schritt>
              </Feld>
            ) : null}
            {/* IV. Andrea steht dafuer */}
            {f >= S.ueberzeugt ? (
              <Feld y={238}>
                <Micro at={w('überzeugt') + 4} size={37} color={C.goldText} style={{textAlign: 'center', marginBottom: 4, fontFamily: MONO, letterSpacing: '.09em'}}>Andrea, Haarmanufaktur Iserlohn</Micro>
                <Line size={104} words={[{t: '„Ich', at: S.ueberzeugt + 1}, {t: 'bin', at: w('bin')}, {t: 'wirklich', at: w('wirklich', 1)}]} />
                <Line size={200} weight={600} lead={0.88} words={[{t: 'überzeugt.“', at: w('überzeugt'), it: true, gold: true}]} />
              </Feld>
            ) : null}
          </>
        }
        vorne={
          <>
            {f < S.minuten ? <VSpur seite="back" src={src} at={4} dur={18} out={29} /> : null}
            {f < S.minuten ? <ClipRinge src={src} an={KLICK} out={S.minuten - 7} r={58} /> : null}
            {cut.id === 'sehr' ? <VSpur seite="front" src={src} at={S.sehr} dur={13} /> : null}
          </>
        }
      />
      <Endkarte at={E - 9} foto="clips" titel="V-Topper" fakten={['Echthaar', 'ohne Kleber', 'ohne Termin']} preis="490 €" neben={['Einzelstück, 46 cm', 'Versand in DE kostenlos']} />
    </AbsoluteFill>
  );
};
