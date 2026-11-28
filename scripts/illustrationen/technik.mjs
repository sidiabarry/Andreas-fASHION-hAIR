/**
 * Technik-Tafeln der Extensions (7 Methoden) im Stil eines Kupferstichs aus dem Atelierhandbuch.
 *
 * Bildsprache: Tusche auf Elfenbein, nur Linien. Jede Haarlinie schwillt an und läuft spitz aus; Licht und Schatten
 * entstehen allein aus der Strichstärke (Licht von links oben, Glanzband auf der Kuppel). Gold ausschließlich als
 * Haarlinie: die Extension, die Ziffern, die Medaille. Eine Detail-Medaille mit doppeltem Ring zeigt die Befestigung
 * vergrößert. Römische Ziffern: I eigenes Haar, II Befestigung, III Extension (Legende in der Seite, übersetzt).
 *
 * Ausgabe: public/assets/illustrations/technik-<id>.svg (Tafel, quadratisch) und technik-<id>-detail.svg
 * (nur die Medaille, für kleine Kacheln). Fester Zufalls-Startwert: jeder Lauf erzeugt dieselben Dateien.
 *
 * Aufruf: node scripts/illustrationen/technik.mjs
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const OUT = join(dirname(fileURLToPath(import.meta.url)), "../../public/assets/illustrations");
export const METHODS = ["clip", "thin", "genius", "butterfly", "invisible", "tape", "keratin"];

/* ---------- Werkzeuge ---------- */

/** Mulberry32: kleiner Zufallsgenerator mit Startwert */
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const seedOf = (text) => [...text].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) | 0, 7);
const q = (v) => Math.round(v * 10) / 10;
export const n = (v) => String(q(v));
const num = (v) => String(q(v)).replace(/^0\./, ".").replace(/^-0\./, "-.");
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const smoothstep = (a, b, v) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/** Glatter Pfad durch Punkte (Catmull-Rom → kubische Bézier), relativ notiert, ohne aufsummierte Rundungsfehler */
export function smooth(points, move = true) {
  let cur = [q(points[0][0]), q(points[0][1])];
  const d = `${move ? "M" : ""}${num(cur[0])} ${num(cur[1])}c`;
  const segs = [];
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] ?? p2;
    const abs = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]].map(q);
    segs.push(abs.map((v, j) => num(v - cur[j % 2])).join(" ").replace(/ -/g, "-"));
    cur = [abs[4], abs[5]];
  }
  return d + segs.join(" ").replace(/ -/g, "-");
}

/** Catmull-Rom-Kurve abtasten */
export function sample(pts, per = 3) {
  const out = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    for (let k = 0; k < per; k++) {
      const t = k / per;
      const t2 = t * t;
      const t3 = t2 * t;
      out.push([0, 1].map((j) => 0.5 * (2 * p1[j] + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3)));
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
}

/**
 * Stichlinie: gefülltes Band entlang einer Mittellinie, Breite aus width(t, punkt).
 * So schwillt jede Linie an und läuft spitz aus wie ein Kupferstich-Strich.
 */
export function line(pts, width, per = 3) {
  const c = sample(pts, per);
  const L = [];
  const R = [];
  for (let i = 0; i < c.length; i++) {
    const a = c[Math.max(0, i - 1)];
    const b = c[Math.min(c.length - 1, i + 1)];
    let dx = b[0] - a[0];
    let dy = b[1] - a[1];
    const len = Math.hypot(dx, dy) || 1;
    dx /= len;
    dy /= len;
    const w = Math.max(0.04, width(i / (c.length - 1), c[i])) / 2;
    L.push([c[i][0] - dy * w, c[i][1] + dx * w]);
    R.push([c[i][0] + dy * w, c[i][1] - dx * w]);
  }
  const keep = (arr) => arr.filter((_, i) => i % 2 === 0 || i === arr.length - 1);
  return `${smooth(keep(L))}L${smooth(keep(R).reverse(), false)}Z`;
}
/** Anschwellen und spitz Auslaufen (Kupferstich-Taille) */
const swell = (t, a = 0.1, b = 0.22) => smoothstep(0, a, t) * smoothstep(1, 1 - b, t);
const P = (d, attrs = "") => `<path d="${d}"${attrs ? " " + attrs : ""}/>`;

/* ---------- Farben ---------- */
const INK = "#2b2119";
const GOLD = "#a5824a";
const GOLD_LIGHT = "#c4a46c";
const PAPER = "#fffdf8";

/* ---------- Geometrie der Tafel (360 × 360) ---------- */
const CX = 140;
const DOME = { cy: 118, r: 80 };
const ROW = { half: 52, rise: 6, y: 156 };
const rowY = (x) => ROW.y - ROW.rise * ((x - CX) / ROW.half) ** 2;
const MED = { r: 60, x: 284, y: 226 };
const onDome = (s, lat) => {
  const a = (lat * Math.PI) / 180;
  return [CX + DOME.r * Math.cos(a) * s, DOME.cy - DOME.r * Math.sin(a)];
};

/** Kalligrafischer Strich: Mittellinie, Breite schwillt an und läuft spitz aus */
const stroke = (pts, max, a = 0.12, b = 0.25, per = 3) => P(line(pts, (t) => max * swell(t, a, b) + 0.05, per));

/**
 * Deckhaar als Croquis: zwei kalligrafische Konturen, fließende Strähnenlinien mit S-Schwung, die an
 * unterschiedlichen Stellen der Kuppel beginnen. Auf dem Glanzband (links oben) setzen die Linien aus.
 */
function ownHair(rand) {
  const out = [];
  const contour = (side) => {
    const m = (x) => CX + side * x;
    const pts = [
      [m(5), 37],
      [m(46), 49],
      [m(73), 81],
      [m(83.5), 118],
      [m(84.5), 162],
      [m(81), 210],
      [m(76), 246],
      [m(70), 270 + (side > 0 ? 4 : 0)],
    ];
    return stroke(pts, side > 0 ? 2.5 : 1.7, 0.06, 0.2);
  };
  out.push(contour(-1), contour(1));
  const strands = 19;
  for (let i = 0; i < strands; i++) {
    const s = -0.86 + (1.72 * (i + 0.2 + rand() * 0.6)) / strands;
    const lat0 = 34 + rand() * 46;
    const dome = [];
    for (let lat = lat0; lat > 0; lat -= 12) dome.push(onDome(s, lat));
    dome.push(onDome(s, 0));
    const xe = CX + DOME.r * s;
    const tipX = CX + DOME.r * 0.84 * s + (rand() - 0.5) * 6;
    const tipY = 266 - 28 * Math.abs(s) ** 1.4 - rand() * 26;
    const sway = (rand() - 0.5) * 12;
    const fall = [
      [lerp(xe, tipX, 0.3) + sway * 0.5, lerp(DOME.cy, tipY, 0.32)],
      [lerp(xe, tipX, 0.62) - sway * 0.35, lerp(DOME.cy, tipY, 0.66)],
      [tipX, tipY],
    ];
    const max = 0.7 + 1.05 * clamp((s + 1) / 2) + rand() * 0.2;
    const pts = [...dome, ...fall];
    // Glanzband: Linien links der Mitte setzen zwischen 44° und 58° aus
    const inSheen = s < 0.25 && lat0 > 50;
    if (inSheen) {
      const cut = dome.findIndex(([, y]) => y > DOME.cy - DOME.r * Math.sin((56 * Math.PI) / 180));
      const resume = dome.findIndex(([, y]) => y > DOME.cy - DOME.r * Math.sin((42 * Math.PI) / 180));
      if (cut > 1) out.push(stroke(pts.slice(0, cut + 1), max * 0.55, 0.2, 0.35));
      if (resume > 0) out.push(stroke(pts.slice(resume), max, 0.08, 0.22));
      else out.push(stroke(pts, max));
    } else out.push(stroke(pts, max));
  }
  // kurze Striche an den Spitzen: trennen die Strähnen
  for (let i = 0; i < 9; i++) {
    const u = ((i + 0.5) / 9) * 2 - 1;
    const x = CX + 72 * u + (rand() - 0.5) * 6;
    const y1 = 214 + rand() * 18;
    const y2 = 262 - 26 * Math.abs(u) ** 1.4 + rand() * 8;
    out.push(stroke([[x, y1], [x + (rand() - 0.5) * 3, (y1 + y2) / 2], [x + u * 4, y2]], 0.8 + 0.7 * clamp((u + 1) / 2), 0.2, 0.4));
  }
  return `<g fill="${INK}">${out.join("")}</g>`;
}

/** Extension: wenige feine Goldlinien ab der Reihe, mit S-Schwung, reichen tiefer als das eigene Haar */
function extHair(rand, roots) {
  const xs = roots.map(([x]) => x);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const count = 15;
  const out = [];
  for (let i = 0; i < count; i++) {
    const f = (i + 0.2 + rand() * 0.6) / count;
    const x0 = lerp(minX, maxX, f);
    const u = f * 2 - 1;
    const y0 = rowY(x0) + 3;
    const tipX = CX + 78 * u + (rand() - 0.5) * 5;
    const tipY = 324 - 28 * Math.abs(u) ** 1.4 - rand() * 18;
    const sway = (rand() - 0.5) * 8;
    out.push(stroke([[x0, y0], [lerp(x0, tipX, 0.3) + sway, lerp(y0, tipY, 0.33)], [lerp(x0, tipX, 0.66) - sway * 0.5, lerp(y0, tipY, 0.68)], [tipX, tipY]], 0.9 + rand() * 0.6, 0.06, 0.3));
  }
  return `<g fill="${GOLD}">${out.join("")}</g>`;
}
const rowRoots = (rand, count, x1 = CX - ROW.half + 2, x2 = CX + ROW.half - 2, dy = 2.5) =>
  Array.from({ length: count }, (_, i) => {
    const x = x1 + ((x2 - x1) * (i + 0.2 + rand() * 0.6)) / count;
    return [x, rowY(x) + dy];
  });

/** Schultern und Nacken außerhalb des Haars: kalligrafische Kontur, Schraffur im Schatten, unten ausgeblendet */
function bust() {
  const right = [
    [CX + 70, 262],
    [CX + 98, 276],
    [CX + 118, 296],
    [CX + 128, 330],
    [CX + 132, 362],
  ];
  const left = right.map(([x, y]) => [2 * CX - x, y]);
  const contour = (pts, heavy) => P(line(pts, (t) => (heavy ? 1.8 : 1.05) * swell(t, 0.15, 0.3) + 0.2), `fill="${INK}"`);
  const hatch = [];
  for (let k = 0; k < 16; k++) {
    const x = CX + 84 + k * 2.6;
    const y = 270 + k * 1.9;
    hatch.push(P(line([[x, y], [x + 5, y + 9], [x + 8, y + 17]], (t) => 0.6 * swell(t, 0.2, 0.3)), ""));
  }
  return `<g mask="url(#fade)">${contour(right, true)}${contour(left, false)}<g fill="${INK}" opacity=".7">${hatch.join("")}</g></g>`;
}

/* ---------- Befestigung an der Reihe (zart, liegt unter dem Deckhaar) ---------- */
const ringXs = (count) => Array.from({ length: count }, (_, i) => CX - ROW.half + 6 + ((2 * ROW.half - 12) * i) / (count - 1));
const rowArc = (x1, x2, dy = 0) => smooth(Array.from({ length: 9 }, (_, k) => x1 + ((x2 - x1) * k) / 8).map((x) => [x, rowY(x) + dy]));
const headRing = (x) => `<rect x="${n(x - 2.4)}" y="${n(rowY(x) - 4.4)}" width="4.8" height="6" rx="1.8" fill="${PAPER}" stroke="${INK}" stroke-width=".6"/>`;
const HEAD_FIX = {
  butterfly: () => P(rowArc(CX - ROW.half, CX + ROW.half, 2), `fill="none" stroke="${GOLD}" stroke-width="1.6"`) + ringXs(7).map(headRing).join(""),
  clip: () => P(rowArc(CX - ROW.half, CX + ROW.half, 2), `fill="none" stroke="${GOLD}" stroke-width="2"`) + [CX - 32, CX, CX + 32].map((x) => `<rect x="${n(x - 7)}" y="${n(rowY(x) - 3.6)}" width="14" height="5.6" rx="2" fill="${PAPER}" stroke="${INK}" stroke-width=".7"/>`).join(""),
  genius: () => P(rowArc(CX - ROW.half, CX + ROW.half, 2), `fill="none" stroke="${GOLD}" stroke-width="1.6"`) + ringXs(7).map(headRing).join(""),
  invisible: () => [CX - 35, CX, CX + 35].map((x) => `<rect x="${n(x - 15)}" y="${n(rowY(x) - 2.6)}" width="30" height="4" rx="1.4" fill="${PAPER}" fill-opacity=".85" stroke="${INK}" stroke-width=".5" stroke-dasharray="1.6 1.2"/>`).join(""),
  keratin: () => ringXs(8).map((x) => `<path d="M${n(x)} ${n(rowY(x) - 5)}c2.4 2.2 2.4 7.8 0 10-2.4-2.2-2.4-7.8 0-10Z" fill="${PAPER}" stroke="${INK}" stroke-width=".55"/>`).join(""),
  tape: () => [CX - 35, CX, CX + 35].map((x) => `<rect x="${n(x - 15)}" y="${n(rowY(x) - 3.4)}" width="30" height="5.4" rx="1" fill="${PAPER}" stroke="${INK}" stroke-width=".6"/>`).join(""),
  thin: () => P(rowArc(CX - ROW.half, CX + ROW.half, 2), `fill="none" stroke="${GOLD}" stroke-width="1"`) + ringXs(7).map(headRing).join(""),
};
function headRoots(id, rand) {
  if (id === "invisible" || id === "tape") return [CX - 35, CX, CX + 35].flatMap((x) => rowRoots(rand, 18, x - 14, x + 14, 2.5));
  if (id === "keratin") return ringXs(8).flatMap((x) => rowRoots(rand, 7, x - 1.6, x + 1.6, 5.5));
  return rowRoots(rand, 64);
}

/* ---------- Medaille (Koordinaten relativ zur Mitte, Radius 60) ---------- */
const scalpY = (x) => -34 + 4 * (x / 60) ** 2;

/** Kopfhaut oben in der Medaille: feine waagerechte Schraffur über der Kontur */
function medScalp() {
  const lines = [];
  for (let y = -60; y < -36; y += 2.6) lines.push(`M-66 ${n(y)}H66`);
  return `<g clip-path="url(#scalpClip)"><path d="${lines.join("")}" stroke="${INK}" stroke-width=".3" opacity=".45"/></g>${P(smooth(Array.from({ length: 9 }, (_, k) => -66 + (132 * k) / 8).map((x) => [x, scalpY(x)])), `fill="none" stroke="${INK}" stroke-width=".8"`)}`;
}

/** Eigenes Haar in der Medaille: frei fallend oder zu Bündeln gefasst (durch Ring oder Bonding) */
function medOwn(rand, { bundles = null, free = 26, faint = false } = {}) {
  const out = [];
  for (let i = 0; i < free; i++) {
    const x0 = -64 + (128 * (i + 0.2 + rand() * 0.6)) / free;
    const drift = (rand() - 0.5) * 6;
    const pts = [[x0, scalpY(x0)], [x0 + drift * 0.3, -6], [x0 + drift * 0.7, 30], [x0 + drift, 66]];
    out.push(P(line(pts, (t) => (faint ? 0.65 : 1.05) * swell(t, 0.05, 0.1) + 0.06, 2), faint ? `opacity=".6"` : ""));
  }
  if (bundles) {
    for (const b of bundles) {
      for (let j = 0; j < 5; j++) {
        const k = j - 2;
        const x0 = b.x + k * 3.4 + (rand() - 0.5);
        const inside = b.x + k * (b.w / 6);
        const below = b.x + k * 2.6 + (rand() - 0.5) * 2;
        const pts = [[x0, scalpY(x0)], [lerp(x0, inside, 0.7), lerp(scalpY(x0), b.y, 0.6)], [inside, b.y], [lerp(inside, below, 0.4), b.y + 12], [below, 66]];
        out.push(P(line(pts, (t) => 1.3 * swell(t, 0.04, 0.08) + 0.1, 2)));
      }
    }
  }
  return `<g fill="${INK}">${out.join("")}</g>`;
}

function medExt(rand, roots) {
  return `<g fill="${GOLD}">${roots
    .map(([x, y]) => {
      const drift = (rand() - 0.5) * 7;
      const w = 0.8 + rand() * 0.55;
      return P(line([[x, y], [x + drift * 0.2, lerp(y, 66, 0.35)], [x + drift * 0.7, lerp(y, 66, 0.7)], [x + drift, 68]], (t) => w * smoothstep(0, 0.08, t) + 0.05, 2));
    })
    .join("")}</g>`;
}
const spread = (rand, count, x1, x2, y) => Array.from({ length: count }, (_, i) => [x1 + ((x2 - x1) * (i + 0.2 + rand() * 0.6)) / count, y]);

/** Schraffur innerhalb eines Rechtecks (senkrecht), für Schattenseiten von Metall und Band */
const vhatch = (x1, x2, y1, y2, step = 1.5, w = 0.32) => {
  let d = "";
  for (let x = x1; x <= x2; x += step) d += `M${n(x)} ${n(y1)}V${n(y2)}`;
  return P(d, `stroke="${INK}" stroke-width="${w}"`);
};
const dhatch = (x1, x2, y1, y2, step = 2.2, color = GOLD, w = 0.45) => {
  let d = "";
  for (let x = x1 - (y2 - y1); x <= x2; x += step) d += `M${n(Math.max(x1, x))} ${n(y2 - Math.max(0, x1 - x))}L${n(Math.min(x2, x + (y2 - y1)))} ${n(y1 + Math.max(0, x + (y2 - y1) - x2))}`;
  return P(d, `stroke="${color}" stroke-width="${w}"`);
};

/** Mikroring: Hülse mit Kontur, Schattenschraffur rechts, Goldlicht links */
const medRing = (x, y) =>
  `<rect x="${n(x - 6)}" y="${n(y - 8)}" width="12" height="16" rx="5" fill="${PAPER}" stroke="${INK}" stroke-width="1.15"/>` +
  `<g clip-path="url(#r${Math.round(x + 100)})">${vhatch(x + 0.5, x + 6, y - 8, y + 8, 1.3, 0.34)}</g>` +
  `<clipPath id="r${Math.round(x + 100)}"><rect x="${n(x - 6)}" y="${n(y - 8)}" width="12" height="16" rx="5"/></clipPath>` +
  `<path d="M${n(x - 3.2)} ${n(y - 5)}v10" stroke="${GOLD_LIGHT}" stroke-width=".9" stroke-linecap="round"/>`;

/** Naht: goldener Faden vom Band zu den Ringen */
const stitches = (xs, yRing, yBand) =>
  P(
    xs.map((x) => `M${n(x - 3.5)} ${n(yRing + 8)}L${n(x - 6.5)} ${n(yBand)}M${n(x + 3.5)} ${n(yRing + 8)}L${n(x + 6.5)} ${n(yBand)}`).join(""),
    `stroke="${GOLD}" stroke-width=".7" stroke-dasharray="1.8 1.4" fill="none"`,
  );

/** Tressenband: Kontur in Tusche, Fläche golden schraffiert */
const medBand = (y, h) => `<rect x="-66" y="${n(y)}" width="132" height="${n(h)}" fill="${PAPER}" stroke="${INK}" stroke-width=".7"/>${h > 2.5 ? dhatch(-66, 66, y, y + h, 2, GOLD, 0.5) : P(`M-66 ${n(y + h / 2)}H66`, `stroke="${GOLD}" stroke-width="${n(h * 0.7)}"`)}`;

const MED_FIX = {
  clip(rand) {
    const own = medOwn(rand, { free: 22 });
    const ext = medExt(rand, spread(rand, 26, -60, 60, 13));
    const teeth = Array.from({ length: 6 }, (_, i) => -17.5 + i * 7).map((x) => P(line([[x, -6], [x, 1], [x, 8]], (t) => 1.3 - 0.6 * t), `fill="${INK}"`)).join("");
    const body = `<rect x="-24" y="-21" width="48" height="15" rx="5" fill="${PAPER}" stroke="${INK}" stroke-width=".95"/><g clip-path="url(#clipBody)">${vhatch(-24, 24, -14, -6, 1.4, 0.34)}</g><clipPath id="clipBody"><rect x="-24" y="-21" width="48" height="15" rx="5"/></clipPath><rect x="-15" y="-17" width="30" height="6" rx="3" fill="${PAPER}" stroke="${INK}" stroke-width=".6"/><path d="M-20 -19.2H20" stroke="${GOLD_LIGHT}" stroke-width=".9" stroke-linecap="round"/>`;
    return own + medBand(8, 6) + ext + teeth + body;
  },
  thin(rand) {
    const xs = [-34, 0, 34];
    const own = medOwn(rand, { bundles: xs.map((x) => ({ w: 7, x, y: -14 })), faint: true, free: 18 });
    const ext = medExt(rand, spread(rand, 28, -62, 62, 11.5));
    return own + medBand(9, 2) + ext + stitches(xs, -14, 10) + xs.map((x) => medRing(x, -14)).join("");
  },
  genius(rand) {
    const xs = [-34, 0, 34];
    const own = medOwn(rand, { bundles: xs.map((x) => ({ w: 7, x, y: -14 })), faint: true, free: 18 });
    const ext = medExt(rand, spread(rand, 26, -62, 62, 14));
    return own + medBand(8, 6) + ext + stitches(xs, -14, 8.5) + xs.map((x) => medRing(x, -14)).join("");
  },
  butterfly(rand) {
    const xs = [-34, 0, 34];
    const own = medOwn(rand, { bundles: xs.map((x) => ({ w: 7, x, y: -16 })), faint: true, free: 18 });
    const ext = medExt(rand, spread(rand, 26, -62, 62, 14));
    // Flügel: das Haar der Tresse wird über die Ringreihe gelegt und fällt als Schleier davor
    const wings = [];
    for (let i = 0; i < 16; i++) {
      const x = -60 + (120 * (i + 0.3 + rand() * 0.4)) / 16;
      const top = -34 + 18 * (x / 64) ** 2;
      wings.push(P(line([[x - 4, 10], [x - 3, top + 8], [x + 2, top], [x + 7, top + 8], [x + 9, 30], [x + 10, 68]], (t) => 0.6 * swell(t, 0.06, 0.05) + 0.05)));
    }
    return own + medBand(8, 6) + ext + stitches(xs, -16, 8.5) + xs.map((x) => medRing(x, -16)).join("") + `<g fill="${GOLD}" opacity=".9">${wings.join("")}</g>`;
  },
  invisible(rand) {
    const own = medOwn(rand, { faint: true, free: 22 });
    const roots = spread(rand, 26, -58, 58, -4);
    const ext = medExt(rand, roots);
    const tape = `<rect x="-62" y="-10" width="124" height="10" rx="2.5" fill="${PAPER}" fill-opacity=".7" stroke="${INK}" stroke-width=".7"/>`;
    const dots = roots.map(([x]) => `<circle cx="${n(x)}" cy="${n(-5 + (rand() - 0.5) * 3)}" r=".75" fill="${INK}"/>`).join("");
    return own + tape + ext + dots;
  },
  keratin(rand) {
    const xs = [-34, 0, 34];
    const own = medOwn(rand, { bundles: xs.map((x) => ({ w: 4, x, y: -24 })), faint: true, free: 16 });
    const ext = medExt(rand, xs.flatMap((x) => spread(rand, 7, x - 4, x + 4, 16)));
    const bonds = xs
      .map((x, i) => {
        const id = `b${i}`;
        return `<path d="M${x} -27c8 9 8 36 0 45-8-9-8-36 0-45Z" fill="${PAPER}" stroke="${INK}" stroke-width=".85"/><clipPath id="${id}"><path d="M${x} -27c8 9 8 36 0 45-8-9-8-36 0-45Z"/></clipPath><g clip-path="url(#${id})">${vhatch(x + 0.6, x + 8, -27, 18, 1.4, 0.34)}${dhatch(x + 1, x + 8, -18, 10, 2.4, INK, 0.28)}</g><path d="M${x - 2.6} -16c-.6 8-.6 17 0 25" stroke="${GOLD_LIGHT}" stroke-width="1" stroke-linecap="round" fill="none"/>`;
      })
      .join("");
    return own + ext + bonds;
  },
  tape(rand) {
    const back = `<rect x="-58" y="-20" width="114" height="11" rx="1.5" fill="none" stroke="${INK}" stroke-width=".6" stroke-dasharray="2 1.6"/>`;
    const own = medOwn(rand, { free: 22 });
    const ext = medExt(rand, spread(rand, 26, -58, 58, 9));
    let h = "";
    for (let y = -6; y < 8; y += 2.2) h += `M-60 ${n(y)}H58`;
    const front = `<rect x="-62" y="-9" width="122" height="18" rx="1.5" fill="${PAPER}" fill-opacity=".86" stroke="${INK}" stroke-width=".85"/>${P(h, `stroke="${INK}" stroke-width=".28" opacity=".6"`)}<path d="M-60 -7.4H58" stroke="${GOLD_LIGHT}" stroke-width=".9"/>`;
    return back + own + ext + front;
  },
};

/* ---------- Ziffern I, II, III als Pfade (keine Schrift nötig, überall gleich) ---------- */
function numeral(count, x, y, s = 1) {
  const stems = Array.from({ length: count }, (_, i) => x + i * 4.2 * s);
  const w = (count - 1) * 4.2 * s;
  const stem = stems.map((sx) => `M${n(sx)} ${n(y)}v${n(9 * s)}`).join("");
  const serif = `M${n(x - 1.6 * s)} ${n(y)}h${n(w + 3.2 * s)}M${n(x - 1.6 * s)} ${n(y + 9 * s)}h${n(w + 3.2 * s)}`;
  return `<path d="${stem}" stroke="${GOLD}" stroke-width="${n(1.15 * s)}"/><path d="${serif}" stroke="${GOLD}" stroke-width="${n(0.6 * s)}"/>`;
}
const leader = (from, to) => `<path d="M${n(from[0])} ${n(from[1])}L${n(to[0])} ${n(to[1])}" stroke="${GOLD}" stroke-width=".85"/><circle cx="${n(to[0])}" cy="${n(to[1])}" r="1.9" fill="${GOLD}"/>`;

/* ---------- Zusammensetzen ---------- */
function medallion(id, rand, m, { frame = true } = {}) {
  return `<g clip-path="url(#medClip)"><circle cx="${m.x}" cy="${m.y}" r="${m.r}" fill="${PAPER}"/><g transform="translate(${m.x} ${m.y})">${medScalp()}${MED_FIX[id](rand)}</g></g>${
    frame ? `<circle cx="${m.x}" cy="${m.y}" r="${m.r + 3.5}" fill="none" stroke="${PAPER}" stroke-width="7"/>` : ""
  }<circle cx="${m.x}" cy="${m.y}" r="${m.r}" fill="none" stroke="${GOLD}" stroke-width="1.7"/><circle cx="${m.x}" cy="${m.y}" r="${m.r - 3.5}" fill="none" stroke="${INK}" stroke-width=".6"/>`;
}
const defs = (m, extra = "") =>
  `<defs><clipPath id="medClip"><circle cx="${m.x}" cy="${m.y}" r="${m.r}"/></clipPath><clipPath id="scalpClip"><path d="M-70 -70H70V${n(scalpY(70))}C30 -38 -30 -38 -70 ${n(scalpY(-70))}Z"/></clipPath>${extra}</defs>`;

function plate(id) {
  const rand = rng(seedOf(id) + 3);
  const mark = [CX + 34, rowY(CX + 34)];
  const dx = MED.x - mark[0];
  const dy = MED.y - mark[1];
  const len = Math.hypot(dx, dy);
  const edge = [MED.x - (dx / len) * (MED.r + 7), MED.y - (dy / len) * (MED.r + 7)];
  const fade = `<linearGradient id="fadeG" x1="0" y1="0" x2="0" y2="1"><stop offset=".72" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><mask id="fade" maskUnits="userSpaceOnUse" x="0" y="0" width="360" height="360"><rect width="360" height="360" fill="url(#fadeG)"/></mask>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 360" width="720" height="720">${defs(MED, fade)}
${bust()}
${extHair(rand, headRoots(id, rand))}
${HEAD_FIX[id]()}
${ownHair(rand)}
<circle cx="${n(mark[0])}" cy="${n(mark[1])}" r="7" fill="none" stroke="${PAPER}" stroke-width="2.4"/><circle cx="${n(mark[0])}" cy="${n(mark[1])}" r="7" fill="none" stroke="${GOLD}" stroke-width="1.3"/>
<path d="M${n(mark[0] + (dx / len) * 7)} ${n(mark[1] + (dy / len) * 7)}L${n(edge[0])} ${n(edge[1])}" stroke="${GOLD}" stroke-width="1"/>
${medallion(id, rand, MED)}
${numeral(1, 24, 88, 1.45)}${leader([36, 101], [CX - 72, 112])}
${numeral(2, MED.x - 5, MED.y - MED.r - 28, 1.45)}
${numeral(3, 16, 316, 1.45)}${leader([38, 329], [CX - 50, 300])}
</svg>`;
}

function detail(id) {
  const rand = rng(seedOf(id) + 5);
  const m = { r: 64, x: 70, y: 70 };
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 140" width="280" height="280">${defs(m)}${medallion(id, rand, m, { frame: false })}</svg>`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  mkdirSync(OUT, { recursive: true });
  for (const id of METHODS) {
    writeFileSync(join(OUT, `technik-${id}.svg`), plate(id).replace(/\n/g, ""));
    writeFileSync(join(OUT, `technik-${id}-detail.svg`), detail(id).replace(/\n/g, ""));
  }
  console.log(`${METHODS.length * 2} Tafeln nach ${OUT}`);
}
