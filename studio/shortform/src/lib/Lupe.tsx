import React, {useId} from 'react';
import {AbsoluteFill, Freeze, Img, OffthreadVideo, staticFile, useCurrentFrame} from 'remotion';
import {C, H, W} from '../brand';

/** Nahfilm des echten Stuecks, fest im Bild verankert. Lupe, Riesenlinse und Buchstaben sind nur verschiedene Fenster auf denselben Film. */
const FILM = {x: -20, y: 566, w: 1120, h: 1356, frames: 191};
export type Kreis = {x: number; y: number; r: number};

export const Nahfilm: React.FC<{von: number}> = ({von}) => {
  const f = useCurrentFrame();
  return (
    <Freeze frame={Math.max(0, Math.min(FILM.frames - 1, f - von))}>
      <OffthreadVideo muted src={staticFile('gemeinsam/nahfilm.mp4')} style={{position: 'absolute', left: FILM.x, top: FILM.y, width: FILM.w, height: FILM.h}} />
    </Freeze>
  );
};

/** Papierwand ohne Raum dahinter (gleiches Licht wie im Abspann) */
export const Papier: React.FC<{style?: React.CSSProperties}> = ({style}) => {
  const f = useCurrentFrame();
  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: `radial-gradient(90% 46% at 50% 24%, #ffffff 0%, ${C.paper} 60%, ${C.surface} 100%)`, ...style}}>
      <Img src={staticFile('gemeinsam/licht.webp')} style={{position: 'absolute', left: -210 + f * 0.2, top: -130, width: 1500, height: 2300, opacity: 0.8}} />
    </div>
  );
};

/** Lupe aus Messing mit Ebenholzgriff. Zeigt innen den echten Nahfilm. */
export const Lupe: React.FC<{k: Kreis; von: number; griff?: number; dreh?: number; rand?: number}> = ({k, von, griff = 1, dreh = 42, rand = 20}) => {
  const f = useCurrentFrame();
  const id = useId().replace(/:/g, '');
  if (k.r <= 1) return null;
  const {x, y, r} = k, R = r + rand / 2, g = f * 1.4;
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', inset: 0, clipPath: `circle(${r}px at ${x}px ${y}px)`, background: C.surface}}><Nahfilm von={von} /></div>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0, overflow: 'visible', filter: 'drop-shadow(16px 26px 18px rgba(48,30,14,.34)) drop-shadow(3px 5px 4px rgba(48,30,14,.25))'}}>
        <defs>
          <linearGradient id={`m${id}`} gradientUnits="userSpaceOnUse" x1={-R} y1={-R} x2={R} y2={R} gradientTransform={`rotate(${g})`}>
            <stop offset="0" stopColor="#8c5e06" /><stop offset=".22" stopColor="#f0cd73" /><stop offset=".36" stopColor="#b27a10" /><stop offset=".55" stopColor="#fff0c4" /><stop offset=".7" stopColor="#c48a12" /><stop offset="1" stopColor="#7a4f04" />
          </linearGradient>
          <linearGradient id={`e${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4a382a" /><stop offset=".28" stopColor="#241912" /><stop offset=".72" stopColor="#140d08" /><stop offset="1" stopColor="#35271b" /></linearGradient>
          <linearGradient id={`h${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8c5e06" /><stop offset=".3" stopColor="#ffe9b0" /><stop offset=".55" stopColor="#c48a12" /><stop offset="1" stopColor="#6d4504" /></linearGradient>
        </defs>
        <g transform={`translate(${x} ${y})`}>
          {griff > 0 ? (
            <g transform={`rotate(${dreh})`} opacity={griff}>
              <rect x={R + 26} y={-19} width={330} height={38} rx={19} fill={`url(#e${id})`} /><rect x={R + 60} y={-11} width={250} height={5} rx={2.5} fill="#fff" opacity=".16" />
              <rect x={R + 2} y={-23} width={50} height={46} rx={9} fill={`url(#h${id})`} /><rect x={R + 334} y={-21} width={28} height={42} rx={12} fill={`url(#h${id})`} />
            </g>
          ) : null}
          <circle r={R} fill="none" stroke={`url(#m${id})`} strokeWidth={rand} />
          <circle r={r + rand - 1.5} fill="none" stroke="#fff3cf" strokeWidth={2.4} opacity=".85" /><circle r={r + 1} fill="none" stroke="#5e3f05" strokeWidth={3} opacity=".85" />
        </g>
      </svg>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>
        <defs>
          <radialGradient id={`g${id}`} cx=".5" cy=".5" r=".5"><stop offset=".74" stopColor="#1e1006" stopOpacity="0" /><stop offset=".93" stopColor="#1e1006" stopOpacity=".16" /><stop offset="1" stopColor="#1e1006" stopOpacity=".5" /></radialGradient>
          <linearGradient id={`s${id}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".62" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
        </defs>
        <g transform={`translate(${x} ${y})`}>
          <circle r={r} fill={`url(#g${id})`} />
          <path d={`M${-r * 0.86} ${-r * 0.18} A${r * 0.88} ${r * 0.88} 0 0 1 ${-r * 0.05} ${-r * 0.878} A${r * 1.25} ${r * 1.25} 0 0 0 ${-r * 0.86} ${-r * 0.18} Z`} fill={`url(#s${id})`} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/** Papierwand mit ausgeschnittenen Buchstaben, hinter denen der Nahfilm laeuft. Die Schnittkante wirft Schatten auf das Haar. */
export const Haarbuchstaben: React.FC<{t: string; von: number; grund: number; size?: number; hoch?: number; seite?: number}> = ({t, von, grund, size = 334, hoch = 2.12, seite = 0}) => {
  const id = useId().replace(/:/g, '');
  const text = (fill: string, extra: React.SVGProps<SVGTextElement> = {}) => (
    <text transform={`translate(${W / 2 + seite} ${grund}) scale(1 ${hoch})`} textAnchor="middle" fontFamily='"Abril Fatface", serif' fontSize={size} letterSpacing={size * 0.012} fill={fill} {...extra}>{t}</text>
  );
  return (
    <AbsoluteFill>
      <Nahfilm von={von} />
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0, filter: 'drop-shadow(7px 12px 7px rgba(38,22,8,.5)) drop-shadow(1px 2px 1px rgba(38,22,8,.4))'}}>
        <mask id={`b${id}`} maskUnits="userSpaceOnUse" x="-60" y="-60" width={W + 120} height={H + 120}><rect x="-60" y="-60" width={W + 120} height={H + 120} fill="#fff" />{text('#000')}</mask>
        <g mask={`url(#b${id})`}><foreignObject x="-40" y="-40" width={W + 80} height={H + 80}><div style={{position: 'relative', width: W + 80, height: H + 80}}><Papier /></div></foreignObject></g>
      </svg>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>{text('none', {stroke: '#d1a042', strokeWidth: 1.6, opacity: 0.9})}</svg>
    </AbsoluteFill>
  );
};
