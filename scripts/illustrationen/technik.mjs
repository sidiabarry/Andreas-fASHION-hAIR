/**
 * Technik-Illustrationen der Extensions (7 Methoden), als statische SVG-Dateien.
 *
 * Bildsprache: feine Atelier-Illustration. Hinterkopf einer Frisierpuppe; das Deckhaar fällt in Strähnen vom Wirbel
 * über die Kopfform. Ein Einblick-Fenster lässt das Deckhaar an der Befestigungsreihe durchscheinen: darunter der
 * schmale Abteilungsscheitel, die Befestigung und der Ansatz der Extension. Eine Lupe zeigt die Befestigung vergrößert.
 * Farbcode wie in der Legende der Seite: dunkles Haar = eigenes Haar, Honiggold = Extension, Metall/Klebestreifen/Bonding = Befestigung.
 *
 * Ebenen (von hinten nach vorn): Haarbasis, Scheitel, Extension, Befestigung, Deckhaar mit Glanz.
 *
 * Ausgabe: public/assets/illustrations/technik-<id>.svg (mit Lupe) und technik-<id>-detail.svg (nur die Lupe,
 * für kleine Kacheln). Fester Zufalls-Startwert: jeder Lauf erzeugt dieselben Dateien.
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
const lerp = (a, b, t) => a + (b - a) * t;
const num = (v) => String(q(v)).replace(/^0\./, ".").replace(/^-0\./, "-.");

/**
 * Glatter Pfad durch Punkte (Catmull-Rom als kubische Bézierkurven). Relativ notiert und auf 0,1 gerundet,
 * ohne dass sich Rundungsfehler aufsummieren. move=false liefert den Pfad ohne Startbefehl (zum Anhängen).
 */
export function smooth(points, move = true) {
  let cur = [q(points[0][0]), q(points[0][1])];
  let d = `${move ? "M" : ""}${num(cur[0])} ${num(cur[1])}c`;
  const segs = [];
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] ?? p2;
    const abs = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]].map(q);
    const rel = abs.map((v, j) => num(v - cur[j % 2]));
    segs.push(rel.join(" ").replace(/ -/g, "-"));
    cur = [abs[4], abs[5]];
  }
  return d + segs.join(" ").replace(/ -/g, "-");
}

/** Catmull-Rom-Kurve fein abtasten */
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
 * Strähne als gefülltes, sich verjüngendes Band entlang einer Mittellinie (wie ein Pinselstrich).
 * width(t) gibt die Breite bei t ∈ [0, 1] (0 = Ansatz, 1 = Spitze).
 */
export function ribbon(pts, width, per = 3) {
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
    const w = width(i / (c.length - 1)) / 2;
    L.push([c[i][0] - dy * w, c[i][1] + dx * w]);
    R.push([c[i][0] + dy * w, c[i][1] - dx * w]);
  }
  const keep = (arr) => arr.filter((_, i) => i % 2 === 0 || i === arr.length - 1);
  return `${smooth(keep(L))}L${smooth(keep(R).reverse(), false)}Z`;
}
const P = (d, attrs = "") => `<path d="${d}"${attrs ? " " + attrs : ""}/>`;

/* ---------- Farben (aus den Marken-Tokens abgeleitet) ---------- */
const C = {
  skinHi: "#f8f1e8",
  skinLo: "#e7d6c2",
  skinLine: "#d2bda2",
  base: "#2a1d14",
  own: ["#2b1e15", "#33241a", "#3a2a1e", "#433022", "#4d3727"],
  ownHi: "#a27d60",
  ext: ["#b07f3f", "#bf8f4c", "#cb9d59", "#d6ac69", "#e0bc7e"],
  extDeep: "#8e6125",
  extHi: "#f4e3bd",
  ink: "#1e1813",
  line: "#8c5e06",
  lens: "#fffaf3",
  lensRing: "#c9a35c",
};
const pick = (arr, r) => arr[Math.min(arr.length - 1, Math.floor(r * arr.length))];

/* ---------- Geometrie: Hinterkopf ---------- */
const CX = 122;
const SKULL = { cy: 108, r: 84 }; // Haaroberfläche (Kugel in Rückansicht)
const ROW = { half: 56, y: 148, rise: 7 }; // Befestigungsreihe: leichter Bogen, Mitte tiefer
const rowY = (x) => ROW.y - ROW.rise * ((x - CX) / ROW.half) ** 2;
const LENS = { x: 316, y: 146, r: 76 };
const PEEK = { x: CX + 34, y: ROW.y - 4 - 7 * (34 / 56) ** 2 }; // Guckloch auf der Reihe

const headOutline = `M${CX - 28} 242C${CX - 28} 218 ${CX - 32} 194 ${CX - 40} 176A76 78 0 1 1 ${CX + 40} 176C${CX + 32} 194 ${CX + 28} 218 ${CX + 28} 242C${CX + 28} 254 ${CX + 64} 258 ${CX + 96} 266C${CX + 112} 270 ${CX + 120} 284 ${CX + 122} 300L${CX - 122} 300C${CX - 120} 284 ${CX - 112} 270 ${CX - 96} 266C${CX - 64} 258 ${CX - 28} 254 ${CX - 28} 242Z`;

/** Punkt auf der Haaroberfläche: s = quer (−1…1), lat = Breitengrad in Grad (90 = Wirbel, 0 = breiteste Stelle) */
const onDome = (s, lat) => {
  const r = (lat * Math.PI) / 180;
  return [CX + SKULL.r * Math.cos(r) * s, SKULL.cy - SKULL.r * Math.sin(r)];
};

/** Haarbasis unter dem Deckhaar (dunkel) bis knapp unter die Reihe: im Einblick-Fenster sieht man Haar, keine Kopfhaut */
const baseMass = `M${CX - 85} ${SKULL.cy}A85 85 0 0 1 ${CX + 85} ${SKULL.cy}C${CX + 86} 140 ${CX + 82} 160 ${CX + 72} 172C${CX + 40} 182 ${CX - 40} 182 ${CX - 72} 172C${CX - 82} 160 ${CX - 86} 140 ${CX - 85} ${SKULL.cy}Z`;

/**
 * Unterkante aus spitz auslaufenden Strähnen, von rechts (x1) nach links (x2), in weicher V-Linie.
 * Die Kurven laufen an jeder Spitze zusammen, dazwischen liegen Kerben unterschiedlicher Tiefe.
 */
function tipEdge(rand, { x1, x2, base, drop, count, depth }) {
  const half = (x1 - x2) / 2;
  const mid = (x1 + x2) / 2;
  const tipY = (x) => base - drop * Math.abs((x - mid) / half) ** 1.4;
  const start = [x1, tipY(x1) - depth * 0.9];
  const tips = [];
  let prev = start;
  let d = "";
  for (let j = 0; j < count; j++) {
    const tx = lerp(x1, x2, (j + 0.5) / count) + (rand() - 0.5) * 4;
    // abwechselnd längere und kürzere Spitzen, damit die Kante nicht wie eine Borte wirkt
    const ty = tipY(tx) + (rand() - 0.5) * 6 + (j % 3 === 1 ? 8 + rand() * 6 : -rand() * 6);
    const nx = lerp(x1, x2, (j + 1) / count);
    const ny = Math.min(tipY(nx), ty) - depth * (0.45 + rand() * 0.6);
    const h1 = ty - prev[1];
    d += `C${n(prev[0] + (tx - prev[0]) * 0.15)} ${n(prev[1] + h1 * 0.55)} ${n(tx + (prev[0] - tx) * 0.06)} ${n(ty - h1 * 0.42)} ${n(tx)} ${n(ty)}`;
    const h2 = ty - ny;
    d += `C${n(tx + (nx - tx) * 0.06)} ${n(ty - h2 * 0.42)} ${n(nx + (tx - nx) * 0.15)} ${n(ny + h2 * 0.55)} ${n(nx)} ${n(ny)}`;
    tips.push([tx, ty]);
    prev = [nx, ny];
  }
  return { d, end: prev, start, tips };
}

/** Feine Haare, die über die Strähnenspitzen hinaus auslaufen */
function wisps(rand, tips, color) {
  return tips
    .flatMap(([x, y]) =>
      Array.from({ length: 4 }, () => {
        const x0 = x + (rand() - 0.5) * 12;
        const y0 = y - 18 - rand() * 14;
        return P(smooth([[x0, y0], [x0 + (rand() - 0.5) * 4, y - 3], [x0 + (rand() - 0.5) * 9, y + 3 + rand() * 9]]), `stroke="${color}" stroke-width="${n(0.35 + rand() * 0.35)}" opacity="${n(0.4 + rand() * 0.4)}"`);
      }),
    )
    .join("");
}

/** Deckhaar: geschlossene Silhouette (Kuppel, fallende Seiten, Strähnenspitzen), Fließlinien und Glanzstreifen */
function ownHair(rand) {
  const edge = tipEdge(rand, { base: 268, count: 10, depth: 20, drop: 30, x1: CX + 84, x2: CX - 84 });
  const dome = Array.from({ length: 13 }, (_, k) => {
    const a = Math.PI - (Math.PI * k) / 12;
    return [CX + 86 * Math.cos(a), SKULL.cy - 86 * Math.sin(a)];
  });
  const side = [edge.end, [CX - 83, 214], [CX - 82, 184], [CX - 85.5, 146], [CX - 86.3, 124], ...dome, [CX + 86.3, 124], [CX + 85.5, 146], [CX + 82, 184], [CX + 83, 214], edge.start];
  const mass = `M${n(edge.start[0])} ${n(edge.start[1])}${edge.d}L${smooth(side, false)}Z`;

  const lines = [];
  for (let i = 0; i < 46; i++) {
    const s = -0.985 + (1.97 * (i + rand())) / 46;
    const lat0 = 79 + rand() * 9;
    const pts = [lat0, 60, 38, 18, 4].map((lat) => onDome(s, lat));
    const xe = CX + SKULL.r * s;
    const tip = 268 - 30 * Math.abs(s) ** 1.4 - 6 - rand() * 24;
    const amp = 0.8 + rand() * 2;
    const ph = rand() * Math.PI * 2;
    for (const t of [0.3, 0.62, 1]) pts.push([CX + (xe - CX) * (1 - 0.1 * t * t) + amp * Math.sin(ph + t * 4) * t, SKULL.cy + (tip - SKULL.cy) * t]);
    const dark = rand() < 0.58;
    lines.push(P(smooth(pts), `stroke="${dark ? "#120c08" : C.ownHi}" stroke-width="${n(dark ? 0.55 + rand() * 0.75 : 0.4 + rand() * 0.5)}" opacity="${n(dark ? 0.3 + rand() * 0.35 : 0.18 + rand() * 0.3)}"`));
  }
  const streaks = [];
  for (let i = 0; i < 42; i++) {
    const s = -0.9 + (1.8 * (i + rand())) / 42;
    const bend = 1 - s * s;
    const a = 62 + 4 * bend + (rand() - 0.5) * 10;
    const b = 40 + 4 * bend + (rand() - 0.5) * 10;
    streaks.push(P(smooth([a, (a + b) / 2, b].map((lat) => onDome(s, lat))), `stroke-width="${n(0.6 + rand() * 1)}" opacity="${n(0.15 + rand() * 0.5 * bend)}"`));
  }
  const glow = (() => {
    const up = [];
    const down = [];
    for (let k = 0; k <= 10; k++) {
      const sx = -0.9 + (1.8 * k) / 10;
      const bend = 1 - sx * sx;
      up.push(onDome(sx, 60 + 5 * bend));
      down.push(onDome(sx, 42 + 3 * bend));
    }
    return `${smooth(up)}L${smooth(down.reverse(), false)}Z`;
  })();
  return { glow, lines: lines.join(""), mass, streaks: streaks.join(""), tips: edge.tips };
}

/** Extension: eigene Silhouette ab der Reihe, reicht tiefer als das eigene Haar, Fließlinien in Hell und Dunkel */
function extHair(rand) {
  const edge = tipEdge(rand, { base: 296, count: 9, depth: 18, drop: 26, x1: CX + 77, x2: CX - 77 });
  const top = Array.from({ length: 9 }, (_, k) => CX - ROW.half - 2 + ((2 * ROW.half + 4) * k) / 8).map((x) => [x, rowY(x) - 1]);
  const side = [edge.end, [CX - 75, 238], [CX - 67, 192], [CX - ROW.half - 3, rowY(CX - ROW.half) + 8], ...top, [CX + ROW.half + 3, rowY(CX + ROW.half) + 8], [CX + 67, 192], [CX + 75, 238], edge.start];
  const mass = `M${n(edge.start[0])} ${n(edge.start[1])}${edge.d}L${smooth(side, false)}Z`;
  const lines = [];
  for (let i = 0; i < 34; i++) {
    const rel = -0.97 + (1.94 * (i + rand())) / 34;
    const x0 = CX + ROW.half * rel;
    const tip = 296 - 28 * Math.abs(rel) ** 1.4 - 4 - rand() * 18;
    const xt = CX + 77 * rel * 0.98;
    const amp = 1 + rand() * 2;
    const ph = rand() * Math.PI * 2;
    const pts = [[x0, rowY(x0) + 1]];
    for (const t of [0.3, 0.62, 1]) pts.push([lerp(x0, xt, t ** 1.2) + amp * Math.sin(ph + t * 4) * t, lerp(rowY(x0), tip, t)]);
    const dark = rand() < 0.5;
    lines.push(P(smooth(pts), `stroke="${dark ? C.extDeep : C.extHi}" stroke-width="${n(0.45 + rand() * 0.6)}" opacity="${n(dark ? 0.3 + rand() * 0.35 : 0.3 + rand() * 0.4)}"`));
  }
  return { lines: lines.join(""), mass, tips: edge.tips };
}

/** Feine Einzelhaare an der Silhouette (lockert die Kontur) */
function flyaways(rand, count) {
  const out = [];
  for (let i = 0; i < count; i++) {
    const side = i % 2 ? 1 : -1;
    const s = side * (0.9 + rand() * 0.1);
    const [x0, y0] = onDome(s, 20 + rand() * 50);
    const xt = CX + side * (86 + rand() * 7);
    const yt = 190 + rand() * 60;
    out.push(P(smooth([[x0, y0], [lerp(x0, xt, 0.6) + side * 2.5, lerp(y0, yt, 0.45)], [xt, yt]]), `stroke-width="${n(0.35 + rand() * 0.3)}" opacity="${n(0.35 + rand() * 0.35)}"`));
  }
  return out.join("");
}

const ringXs = (count) => Array.from({ length: count }, (_, i) => CX - ROW.half + 6 + ((2 * ROW.half - 12) * i) / (count - 1));
const rowArc = (x1, x2, dy = 0) => smooth(Array.from({ length: 9 }, (_, k) => x1 + ((x2 - x1) * k) / 8).map((x) => [x, rowY(x) + dy]));

/** Abteilungsscheitel: schmaler Streifen Kopfhaut genau über der Reihe */
const parting = P(rowArc(CX - ROW.half - 4, CX + ROW.half + 4, -5.2), `stroke="${C.skinLo}" stroke-opacity=".9" stroke-width="2.2" stroke-linecap="round" fill="none"`);

/* ---------- Befestigung am Kopf ---------- */
const ringAt = (x, y) => `<rect x="${n(x - 2.7)}" y="${n(y - 3.5)}" width="5.4" height="7" rx="2.1" fill="url(#metal)"/><path d="M${n(x - 1.1)} ${n(y - 2.2)}v4.4" stroke="#fff" stroke-opacity=".55" stroke-width=".8" stroke-linecap="round"/>`;
const band = (w, dy) => P(rowArc(CX - ROW.half, CX + ROW.half, dy), `stroke="${C.extDeep}" stroke-width="${w}" stroke-linecap="round" fill="none"`);

const HEAD_FIX = {
  clip: () =>
    band(3.4, 2.4) +
    [CX - 34, CX, CX + 34]
      .map((x) => `<rect x="${n(x - 7.5)}" y="${n(rowY(x) - 3.6)}" width="15" height="6.6" rx="2.4" fill="url(#metal)"/><path d="M${n(x - 5)} ${n(rowY(x) - 1.8)}h10" stroke="#fff" stroke-opacity=".5" stroke-width=".8" stroke-linecap="round"/>`)
      .join(""),
  thin: () => band(1.4, 2.6) + ringXs(7).map((x) => ringAt(x, rowY(x) - 1.6)).join(""),
  genius: () => band(2.6, 3) + ringXs(7).map((x) => ringAt(x, rowY(x) - 1.6)).join(""),
  butterfly: () =>
    band(2.6, 3) +
    ringXs(7).map((x) => ringAt(x, rowY(x) - 1.6)).join("") +
    P(`M${CX - ROW.half - 3} ${n(rowY(CX - ROW.half) + 3)}C${CX - 30} ${ROW.y - 19} ${CX + 30} ${ROW.y - 19} ${CX + ROW.half + 3} ${n(rowY(CX + ROW.half) + 3)}C${CX + 30} ${ROW.y - 4} ${CX - 30} ${ROW.y - 4} ${CX - ROW.half - 3} ${n(rowY(CX - ROW.half) + 3)}Z`, `fill="url(#wingFill)" stroke="${C.ext[0]}" stroke-opacity=".6" stroke-width=".6"`),
  invisible: () => [CX - 37, CX, CX + 37].map((x) => `<rect x="${n(x - 16)}" y="${n(rowY(x) - 2.6)}" width="32" height="4.6" rx="1.8" fill="#fffaf3" fill-opacity=".78" stroke="#cbb79c" stroke-width=".6"/>`).join(""),
  tape: () => [CX - 37, CX, CX + 37].map((x) => `<rect x="${n(x - 16.5)}" y="${n(rowY(x) - 4.8)}" width="33" height="4.4" rx="1.2" fill="url(#tape)" stroke="#b9a58c" stroke-width=".6"/><rect x="${n(x - 16.5)}" y="${n(rowY(x) + 0.4)}" width="33" height="4.4" rx="1.2" fill="url(#tape)" stroke="#a89277" stroke-width=".6"/>`).join(""),
  keratin: () => ringXs(8).map((x) => `<path d="M${n(x)} ${n(rowY(x) - 5.5)}c2.8 2.5 2.8 8.5 0 11-2.8-2.5-2.8-8.5 0-11Z" fill="url(#bond)"/>`).join(""),
};

/* ---------- Lupe (Koordinaten relativ zur Lupenmitte) ---------- */
const scalpY = (x) => -46 + 5 * (x / 76) ** 2;

/** Eigenes Haar in der Lupe: freie Strähnen (hinten) und gefasste Bündel durch Ringe/Bondings */
function lensOwn(rand, { bundles = null, free = 22, grip = false } = {}) {
  const back = [];
  const front = [];
  for (let i = 0; i < free; i++) {
    const x0 = -76 + (152 * (i + 0.2 + rand() * 0.6)) / free;
    const drift = (rand() - 0.5) * 10;
    const pts = [[x0, scalpY(x0)], [x0 + drift * 0.2, -14], [x0 + drift * 0.6, 30], [x0 + drift, 86]];
    const w = 1.5 + rand() * 0.5;
    back.push(P(ribbon(pts, (t) => w * (0.45 + 0.55 * Math.min(1, t * 7))), `fill="${pick(C.own, rand())}" opacity="${n(0.45 + rand() * 0.35)}"`));
  }
  if (bundles) {
    for (const b of bundles) {
      for (let j = 0; j < 6; j++) {
        const k = j - 2.5;
        const x0 = b.x + k * 3 + (rand() - 0.5) * 1.2;
        const inside = b.x + k * (b.w / 7);
        const below = b.x + k * 2.2 + (rand() - 0.5) * 3;
        const pts = [[x0, scalpY(x0)], [lerp(x0, inside, 0.7), lerp(scalpY(x0), b.y, 0.62)], [inside, b.y], [lerp(inside, below, 0.4), b.y + 14], [below, 86]];
        front.push(P(ribbon(pts, (t) => 1.6 * (0.45 + 0.55 * Math.min(1, t * 7))), `fill="${pick(C.own, rand())}"`));
      }
    }
  }
  if (grip) {
    for (let i = 0; i < 12; i++) {
      const x0 = -27 + (54 * (i + 0.5)) / 12 + (rand() - 0.5) * 1.6;
      const pts = [[x0, scalpY(x0)], [x0, -6], [x0 + (rand() - 0.5) * 3, 40], [x0 + (rand() - 0.5) * 7, 86]];
      front.push(P(ribbon(pts, (t) => 1.7 * (0.45 + 0.55 * Math.min(1, t * 7))), `fill="${pick(C.own, rand())}"`));
    }
  }
  return { back: back.join(""), front: front.join("") };
}

function lensExt(rand, roots, w = 3.4) {
  return roots
    .map(([x, y]) => {
      const drift = (rand() - 0.5) * 16 + (x / 76) * 6;
      const pts = [[x, y], [x + drift * 0.12, y + (86 - y) * 0.3], [x + drift * 0.55, y + (86 - y) * 0.66], [x + drift, 88]];
      const ww = w * (0.85 + rand() * 0.5);
      return P(ribbon(pts, (t) => ww * (0.75 + 0.25 * Math.min(1, t * 4))), `fill="${pick(C.ext, rand())}"`);
    })
    .join("");
}
const spread = (rand, count, x1, x2, y) => Array.from({ length: count }, (_, i) => [x1 + ((x2 - x1) * (i + 0.2 + rand() * 0.6)) / count, y]);

const lensScalp = `<path d="M-90 -90H90V-41C44 -51 -44 -51 -90 -41Z" fill="url(#skinL)"/><path d="M-90 -41C-44 -51 44 -51 90 -41" fill="none" stroke="${C.skinLine}" stroke-width="1"/>`;

/** Mikroring: Metallhülse mit Lichtkante */
const lensRing = (x, y) =>
  `<rect x="${n(x - 7.5)}" y="${n(y - 9)}" width="15" height="18" rx="6.5" fill="url(#metalL)"/><path d="M${n(x - 3.6)} ${n(y - 5.6)}v11.2" stroke="#fff" stroke-opacity=".6" stroke-width="1.6" stroke-linecap="round"/><path d="M${n(x + 4.4)} ${n(y - 5)}v10" stroke="#000" stroke-opacity=".3" stroke-width="1" stroke-linecap="round"/>`;

/** Naht: Faden vom Band zu den Ringen */
const stitches = (xs, yRing, yBand) => {
  let d = "";
  xs.forEach((x, i) => {
    d += `M${n(x - 4)} ${n(yRing + 8.5)}L${n(x - 7)} ${n(yBand)}M${n(x + 4)} ${n(yRing + 8.5)}L${n(x + 7)} ${n(yBand)}`;
    if (i < xs.length - 1) d += `M${n(x + 7)} ${n(yBand)}L${n(xs[i + 1] - 7)} ${n(yBand)}`;
  });
  return P(d, `stroke="${C.ink}" stroke-width=".9" stroke-dasharray="2.4 1.8" stroke-linecap="round" fill="none" opacity=".7"`);
};
const lensBand = (y, h) => `<rect x="-80" y="${n(y)}" width="160" height="${n(h)}" rx="${n(Math.min(1.5, h / 2))}" fill="url(#bandL)"/><path d="M-80 ${n(y + 0.6)}H80" stroke="${C.extHi}" stroke-opacity=".7" stroke-width=".7"/>`;

const LENS_FIX = {
  clip(rand) {
    const own = lensOwn(rand, { free: 20, grip: true });
    const ext = lensExt(rand, spread(rand, 20, -72, 72, 18));
    // Haarclip: Bügel mit Silikonsteg, Kamm greift das eigene Haar
    const teeth = Array.from({ length: 7 }, (_, i) => -21 + i * 7).map((x) => `<path d="M${n(x - 1.5)} -9V7.5a1.5 1.5 0 0 0 3 0V-9Z" fill="url(#metalL)"/>`).join("");
    const body = `<path d="M-27 -21H27a6 6 0 0 1 6 6V-8a6 6 0 0 1-6 6H-27a6 6 0 0 1-6-6V-15a6 6 0 0 1 6-6Z" fill="url(#metalL)"/><rect x="-19" y="-16.5" width="38" height="9" rx="4.5" fill="#efe4d6"/><path d="M-25 -19H25" stroke="#fff" stroke-opacity=".55" stroke-width="1.1" stroke-linecap="round"/>`;
    const stitch = `<path d="M-30 -2V14M30 -2V14" stroke="${C.ink}" stroke-width=".9" stroke-dasharray="2 1.6" opacity=".6"/>`;
    return own.back + lensBand(12, 9) + ext + own.front + stitch + teeth + body;
  },
  thin(rand) {
    const xs = [-40, 0, 40];
    const own = lensOwn(rand, { bundles: xs.map((x) => ({ w: 9, x, y: -12 })), free: 16 });
    const ext = lensExt(rand, spread(rand, 24, -74, 74, 14), 3.4);
    return own.back + lensBand(11.5, 3.2) + ext + stitches(xs, -12, 13) + own.front + xs.map((x) => lensRing(x, -12)).join("");
  },
  genius(rand) {
    const xs = [-40, 0, 40];
    const own = lensOwn(rand, { bundles: xs.map((x) => ({ w: 9, x, y: -12 })), free: 16 });
    const ext = lensExt(rand, spread(rand, 22, -74, 74, 17), 3.8);
    return own.back + lensBand(10.5, 6.5) + ext + stitches(xs, -12, 12) + own.front + xs.map((x) => lensRing(x, -12)).join("");
  },
  butterfly(rand) {
    const xs = [-40, 0, 40];
    const own = lensOwn(rand, { bundles: xs.map((x) => ({ w: 9, x, y: -14 })), free: 16 });
    const ext = lensExt(rand, spread(rand, 22, -74, 74, 17), 3.8);
    // Flügel: das obere Haar der Tresse wird über die Ringe gelegt und fällt als Schleier darüber
    const flap = `<path d="M-88 15C-62 -38 62 -38 88 15C62 -6 -62 -6 -88 15Z" fill="url(#wingFill)"/>`;
    const veil = [];
    for (let i = 0; i < 16; i++) {
      const x = -78 + (156 * (i + 0.3 + rand() * 0.4)) / 16;
      const top = -26 + 24 * (x / 84) ** 2;
      veil.push(P(smooth([[x - 5, 14], [x - 2, top + 5], [x + 4, top], [x + 10, top + 7], [x + 12, 40], [x + 14, 88]]), `stroke-width="${n(0.7 + rand() * 0.6)}" opacity="${n(0.5 + rand() * 0.35)}"`));
    }
    return own.back + lensBand(10.5, 6.5) + ext + stitches(xs, -14, 12) + own.front + xs.map((x) => lensRing(x, -14)).join("") + flap + `<g fill="none" stroke="${C.ext[1]}" stroke-linecap="round">${veil.join("")}</g>`;
  },
  invisible(rand) {
    const own = lensOwn(rand, { free: 20 });
    // Haar ist in den hauchdünnen Streifen eingearbeitet und tritt wie aus der Kopfhaut aus
    const roots = spread(rand, 26, -66, 66, -2);
    const ext = lensExt(rand, roots, 2.8);
    const tape = `<rect x="-72" y="-9" width="144" height="12" rx="3.5" fill="#fffaf3" fill-opacity=".6" stroke="#c8b397" stroke-width=".9"/><path d="M-68 -6.5H68" stroke="#fff" stroke-opacity=".85" stroke-width="1"/>`;
    const dots = roots.map(([x]) => `<circle cx="${n(x)}" cy="${n(-3 + (rand() - 0.5) * 4)}" r="1" fill="${C.extDeep}" opacity=".7"/>`).join("");
    return own.back + own.front + ext + tape + dots;
  },
  tape(rand) {
    const own = lensOwn(rand, { free: 20 });
    const ext = lensExt(rand, spread(rand, 22, -64, 64, 15), 3.8);
    // Sandwich: ein Klebestreifen hinter dem eigenen Haar, einer davor
    const back = `<path d="M-64 -18H60l4 4V-4H-60l-4-4Z" fill="url(#tape)" stroke="#b9a58c" stroke-width=".9"/>`;
    const front = `<path d="M-68 -6H64l4 4V12H-64l-4-4Z" fill="url(#tape)" fill-opacity=".94" stroke="#a48d72" stroke-width="1"/><path d="M-64 -2.5H63" stroke="#fff" stroke-opacity=".75" stroke-width="1.1"/>`;
    return back + own.back + own.front + ext + front;
  },
  keratin(rand) {
    const xs = [-42, 0, 42];
    const own = lensOwn(rand, { bundles: xs.map((x) => ({ w: 5, x, y: -20 })), free: 16 });
    const ext = lensExt(rand, xs.flatMap((x) => spread(rand, 6, x - 5, x + 5, 16)), 2.8);
    // Bonding: spindelförmig, das Keratin umschließt eigenes Haar und Extension-Strähne
    const bonds = xs.map((x) => `<path d="M${x} -26c9 10 9 36 0 46-9-10-9-36 0-46Z" fill="url(#bond)"/><path d="M${x - 2.8} -15c-.8 9-.8 17 0 24" stroke="#fff" stroke-opacity=".6" stroke-width="1.6" stroke-linecap="round" fill="none"/>`).join("");
    return own.back + ext + own.front + bonds;
  },
};

/* ---------- Zusammensetzen ---------- */
function defs(lens, withHead) {
  const ly = lens.y;
  const head = withHead
    ? `<linearGradient id="skin" gradientUnits="userSpaceOnUse" x1="0" y1="20" x2="120" y2="300"><stop offset="0" stop-color="${C.skinHi}"/><stop offset="1" stop-color="${C.skinLo}"/></linearGradient>
<linearGradient id="bust" gradientUnits="userSpaceOnUse" x1="0" y1="250" x2="0" y2="300"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
<mask id="bustFade" maskUnits="userSpaceOnUse" x="0" y="0" width="400" height="300"><rect width="400" height="300" fill="url(#bust)"/></mask>
<radialGradient id="peek" gradientUnits="userSpaceOnUse" cx="${PEEK.x}" cy="${PEEK.y}" r="15"><stop offset="0" stop-color="#000" stop-opacity=".9"/><stop offset=".72" stop-color="#000" stop-opacity=".86"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
<mask id="topMask" maskUnits="userSpaceOnUse" x="0" y="0" width="400" height="300"><rect width="400" height="300" fill="#fff"/><circle cx="${PEEK.x}" cy="${PEEK.y}" r="15" fill="url(#peek)"/></mask>
<radialGradient id="ownFill" gradientUnits="userSpaceOnUse" cx="${CX - 22}" cy="${SKULL.cy - 40}" r="200"><stop offset="0" stop-color="#5b4230"/><stop offset=".3" stop-color="#3c2a1e"/><stop offset=".7" stop-color="#261a12"/><stop offset="1" stop-color="#1a110b"/></radialGradient>
<linearGradient id="extFill" gradientUnits="userSpaceOnUse" x1="0" y1="${ROW.y - 8}" x2="0" y2="298"><stop offset="0" stop-color="#94672f"/><stop offset=".3" stop-color="#bb8c4c"/><stop offset=".75" stop-color="#d6ad6d"/><stop offset="1" stop-color="#e4c48d"/></linearGradient>
<filter id="soft" x="-20%" y="-40%" width="140%" height="180%"><feGaussianBlur stdDeviation="4"/></filter>
<linearGradient id="metal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6b5c50"/><stop offset=".5" stop-color="#2d241d"/><stop offset="1" stop-color="#15100c"/></linearGradient>`
    : "";
  return `<defs>${head}
<linearGradient id="skinL" gradientUnits="userSpaceOnUse" x1="0" y1="${ly - 80}" x2="0" y2="${ly - 40}"><stop offset="0" stop-color="${C.skinHi}"/><stop offset="1" stop-color="${C.skinLo}"/></linearGradient>
<linearGradient id="metalL" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2a221c"/><stop offset=".3" stop-color="#5e5045"/><stop offset=".6" stop-color="#2a221c"/><stop offset="1" stop-color="#120d0a"/></linearGradient>
<linearGradient id="bandL" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a87533"/><stop offset="1" stop-color="#7a5320"/></linearGradient>
<linearGradient id="tape" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbf5ec"/><stop offset="1" stop-color="#e2d2bc"/></linearGradient>
<linearGradient id="bond" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#a8752a"/><stop offset=".42" stop-color="#ecc97e"/><stop offset="1" stop-color="#946426"/></linearGradient>
<linearGradient id="wingFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.ext[3]}" stop-opacity=".72"/><stop offset="1" stop-color="${C.ext[1]}" stop-opacity=".38"/></linearGradient>
<radialGradient id="lensShade" cx=".5" cy=".42" r=".62"><stop offset=".78" stop-color="#4a341c" stop-opacity="0"/><stop offset="1" stop-color="#4a341c" stop-opacity=".16"/></radialGradient>
<filter id="lift" x="-25%" y="-25%" width="150%" height="150%"><feDropShadow dx="0" dy="6" stdDeviation="8" flood-color="#4a341c" flood-opacity=".2"/></filter>
<clipPath id="lensClip"><circle cx="${lens.x}" cy="${lens.y}" r="${lens.r}"/></clipPath>
</defs>`;
}

function lensGroup(id, rand, lens) {
  return `<g clip-path="url(#lensClip)"><circle cx="${lens.x}" cy="${lens.y}" r="${lens.r}" fill="${C.lens}"/><g transform="translate(${lens.x} ${lens.y})">${lensScalp}${LENS_FIX[id](rand)}</g><circle cx="${lens.x}" cy="${lens.y}" r="${lens.r}" fill="url(#lensShade)"/></g>`;
}
const lensFrame = (lens) => `<circle cx="${lens.x}" cy="${lens.y}" r="${lens.r + 2.5}" fill="none" stroke="#fff" stroke-width="5" filter="url(#lift)"/><circle cx="${lens.x}" cy="${lens.y}" r="${lens.r}" fill="none" stroke="${C.lensRing}" stroke-width="1.5"/>`;

function full(id) {
  const rand = rng(seedOf(id));
  const mark = PEEK;
  const dx = LENS.x - mark.x;
  const dy = LENS.y - mark.y;
  const len = Math.hypot(dx, dy);
  const [ux, uy] = [dx / len, dy / len];
  const end = [LENS.x - ux * (LENS.r + 4), LENS.y - uy * (LENS.r + 4)];
  const lead = `<circle cx="${n(mark.x)}" cy="${n(mark.y)}" r="12" fill="none" stroke="#fff" stroke-opacity=".85" stroke-width="2.6"/><circle cx="${n(mark.x)}" cy="${n(mark.y)}" r="12" fill="none" stroke="${C.line}" stroke-width="1.1"/><path d="M${n(mark.x + ux * 12)} ${n(mark.y + uy * 12)}L${n(end[0])} ${n(end[1])}" stroke="${C.line}" stroke-width="1"/><circle cx="${n(end[0])}" cy="${n(end[1])}" r="2" fill="${C.line}"/>`;
  const own = ownHair(rand);
  const ext = extHair(rand);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" width="800" height="600">${defs(LENS, true)}
<clipPath id="ownClip"><path d="${own.mass}"/></clipPath><clipPath id="extClip"><path d="${ext.mass}"/></clipPath>
<path d="${headOutline}" fill="url(#skin)" stroke="${C.skinLine}" stroke-width="1" mask="url(#bustFade)"/>
<path d="${baseMass}" fill="${C.base}"/>
${parting}
<path d="${ext.mass}" fill="url(#extFill)"/><g clip-path="url(#extClip)" fill="none" stroke-linecap="round">${ext.lines}</g><g fill="none" stroke-linecap="round">${wisps(rand, ext.tips, "#c99f63")}</g>
${HEAD_FIX[id]()}
<g mask="url(#topMask)"><path d="${own.mass}" fill="url(#ownFill)"/><g clip-path="url(#ownClip)"><g fill="none" stroke-linecap="round">${own.lines}</g><path d="${own.glow}" fill="#d9b48e" opacity=".3" filter="url(#soft)"/><g fill="none" stroke="#dcbb98" stroke-linecap="round">${own.streaks}</g></g><g fill="none" stroke-linecap="round">${wisps(rand, own.tips, "#2a1d14")}</g></g>
<g fill="none" stroke="${C.ownHi}" stroke-linecap="round">${flyaways(rand, 8)}</g>
${lead}
${lensGroup(id, rand, LENS)}
${lensFrame(LENS)}
</svg>`;
}

function detail(id) {
  const rand = rng(seedOf(id) + 1);
  const lens = { r: 76, x: 80, y: 80 };
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160" width="320" height="320">${defs(lens, false)}${lensGroup(id, rand, lens)}<circle cx="80" cy="80" r="75.5" fill="none" stroke="${C.lensRing}" stroke-width="1.6"/></svg>`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  mkdirSync(OUT, { recursive: true });
  for (const id of METHODS) {
    writeFileSync(join(OUT, `technik-${id}.svg`), full(id).replace(/\n/g, ""));
    writeFileSync(join(OUT, `technik-${id}-detail.svg`), detail(id).replace(/\n/g, ""));
  }
  console.log(`${METHODS.length * 2} Illustrationen nach ${OUT}`);
}
