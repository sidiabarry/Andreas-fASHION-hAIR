import React from 'react';
import {useCurrentFrame} from 'remotion';
import {SERIF, EASE_IO, ramp} from '../brand';
import spur from '../data/spur-v-topper.json';
import kante from '../data/v-kante.json';

type P = [number, number];
type Track = {start: number; pts: Record<string, P[]>};
const S = spur as unknown as Record<'back' | 'front', Track>;

/** Position eines verfolgten Punktes, in Reel-Pixeln. srcFrame = Frame im Originalvideo */
export const pt = (seite: 'back' | 'front', n: string, srcFrame: number): P => {
  const a = S[seite].pts[n];
  return a[Math.max(0, Math.min(a.length - 1, srcFrame - S[seite].start))];
};

/** Weiche Linie durch gemessene Punkte (Catmull-Rom) */
const weich = (p: P[]) => p.slice(1).map((q, i) => {
  const a = p[Math.max(0, i - 1)], b = p[i], c = p[Math.min(p.length - 1, i + 2)];
  return `C${b[0] + (q[0] - a[0]) / 6} ${b[1] + (q[1] - a[1]) / 6} ${q[0] - (c[0] - b[0]) / 6} ${q[1] - (c[1] - b[1]) / 6} ${q[0]} ${q[1]}`;
}).join(' ');

/** Goldlinie auf der echten V-Kante der Montur. Die Kante ist Bild fuer Bild am Film gemessen (tools/vkante.py), die Linie folgt also der Hand. */
export const VSpur: React.FC<{seite: 'back' | 'front'; src: number; at: number; dur?: number; out?: number; w?: number}> = ({seite, src, at, dur = 18, out = 1e9, w = 7}) => {
  const f = useCurrentFrame();
  const p = ramp(f, at, dur, EASE_IO), q = ramp(f, out, 10, EASE_IO);
  if (p <= 0.03 || q >= 1) return null;
  const K = (kante as unknown as Record<'back' | 'front', {start: number; pts: P[][]}>)[seite];
  const k = K.pts[Math.max(0, Math.min(K.pts.length - 1, src - K.start))], m = (k.length - 1) / 2;
  const d = `M${k[0][0]} ${k[0][1]} ${weich(k.slice(0, m + 1))} ${weich(k.slice(m))}`;
  const dash = {pathLength: 1, strokeDasharray: `${p} 2`, strokeDashoffset: 0} as const;
  const g = (f - at - dur * 0.6) / 22;
  return (
    <svg width="1080" height="1920" style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: 1 - q}}>
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d={d} {...dash} stroke="#f4cf72" strokeWidth={w * 3.4} opacity=".28" />
        <path d={d} {...dash} stroke="#fff8e4" strokeWidth={w * 1.7} opacity=".9" />
        <path d={d} {...dash} stroke="#d1941a" strokeWidth={w} />
        {g > 0 && g < 1 ? <path d={d} pathLength={1} stroke="#fffbe9" strokeWidth={w * 0.7} strokeDasharray=".12 2" strokeDashoffset={-g * 0.9} /> : null}
      </g>
    </svg>
  );
};

/** Fuenf Goldringe auf den fuenf echten Clips. an[i] = Frame, in dem Clip i klickt */
export const ClipRinge: React.FC<{src: number; an: number[]; out?: number; r?: number; zahlen?: boolean}> = ({src, an, out = 1e9, r = 60, zahlen = true}) => {
  const f = useCurrentFrame();
  const q = ramp(f, out, 9, EASE_IO);
  if (q >= 1) return null;
  const order = ['c1', 'c4', 'c2', 'c5', 'c3'];
  const side = [[-1, -0.5], [-1, 0.7], [0, 1.25], [1, 0.7], [1, -0.5]];
  return (
    <svg width="1080" height="1920" style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: 1 - q}}>
      {order.map((n, i) => {
        const p = ramp(f, an[i], 9), o = ramp(f, an[i], 16), [x, y] = pt('back', n, src);
        if (p <= 0) return null;
        const R = r * (1.55 - 0.55 * p);
        return (
          <g key={n} transform={`translate(${x} ${y})`}>
            <circle r={r * (1 + o * 0.9)} fill="none" stroke="#f4cf72" strokeWidth={5 * (1 - o)} opacity={1 - o} />
            <circle r={R} fill="none" stroke="#fff8e4" strokeWidth="11" opacity={0.85 * p} />
            <circle r={R} fill="none" stroke="#d1941a" strokeWidth="6" opacity={p} strokeDasharray={`${p * 2 * Math.PI * R} 999`} transform="rotate(-90)" />
            {zahlen ? (
              <g transform={`translate(${side[i][0] * (r + 40)} ${side[i][1] * (r + 34)}) scale(${0.6 + 0.4 * p})`} opacity={p}>
                <circle r="33" fill="#1e1813" /><circle r="33" fill="none" stroke="#d1941a" strokeWidth="3" />
                <text textAnchor="middle" y="15" fontFamily={SERIF} fontWeight={600} fontSize="46" fill="#f6d989" style={{fontVariantNumeric: 'lining-nums'}}>{i + 1}</text>
              </g>
            ) : null}
          </g>
        );
      })}
    </svg>
  );
};
