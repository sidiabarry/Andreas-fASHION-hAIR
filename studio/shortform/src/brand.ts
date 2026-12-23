import {Easing, interpolate} from 'remotion';

/** Farben und Schriften wie im Live-Shop andreasfashionhair.com */
export const C = {
  paper: '#fbf7f1', surface: '#f5ede3', line: '#e8ddd0', ink: '#1e1813', muted: '#685b50',
  goldText: '#8c5e06', gold: '#e8ae23', glow: '#f4cf72', cream: '#f8eed9', blush: '#f7e4d8', night: '#16110d',
};
export const SERIF = '"Cormorant Garamond", serif';
export const SANS = '"Geist Variable", sans-serif';
export const MONO = '"Geist Mono Variable", monospace';

export const W = 1080;
export const H = 1920;
/** Zone, die in Instagram, TikTok, Shorts und Facebook frei von Bedienelementen bleibt */
export const SAFE = {top: 236, bottom: 1560, left: 72, right: 960};

export const EASE = Easing.bezier(0.22, 1, 0.36, 1);
export const EASE_IO = Easing.bezier(0.65, 0, 0.35, 1);

/** 0 -> 1 ab Frame `at` ueber `dur` Frames */
export const ramp = (f: number, at: number, dur: number, ease: (n: number) => number = EASE) =>
  interpolate(f, [at, at + dur], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});

/** rein bei a, raus bei b */
export const inOut = (f: number, a: number, b: number, inDur = 10, outDur = 8) =>
  Math.min(ramp(f, a, inDur), 1 - ramp(f, b - outDur, outDur, EASE_IO));

export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
