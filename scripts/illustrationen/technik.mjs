/**
 * Technik-Tafeln der Extensions (7 Methoden) im Stil eines Kupferstichs aus dem Atelierhandbuch.
 *
 * Federregeln (docs/arbeitsnotizen/design-2026-11-30/00-leitlinie.md): Tusche auf Papier, nur Linien. Drei
 * Strichstufen (Kontur, Formlinie, Schraffur); jede Linie schwillt an und läuft spitz aus. Licht von links oben:
 * Lichtlücke auf der Kuppel, Schatten nur durch Strichstärke und Schraffur. Keine Verläufe, Masken, Deckkraft.
 * Gold nur für das Stück (Extension), Ziffern, Hinweislinien und den äußeren Ring des Medaillons.
 *
 * Tafel (360 × 360): Hinterkopf mit Wirbel, Strähnen in sechs Gruppen; im Fenster an der Reihe sitzt die Befestigung
 * jeder Technik; darunter reicht die Extension in Gold sichtbar tiefer. Medaillon rechts zeigt die Befestigung
 * vergrößert mit einem Merkzeichen je Technik. Ziffern: I eigenes Haar, II Befestigung, III Extension (Legende in der
 * Seite, übersetzt). Siegel (140 × 140, technik-<id>-detail.svg): eigene, vereinfachte Zeichnung für 44–160 px,
 * Goldring ohne inneren Tuschering, kein Strich unter 2.2.
 *
 * Was jede Technik zeigt, folgt den Methodentexten (src/messages/de.json, ext.methods.*): Clips an der Tresse;
 * Tresse an einer Ringreihe (extra dünnes Band, Genius als flache Naht, Butterfly mit Haar über der Reihe);
 * Klebestreifen (Invisible dünn, Tape-In als Sandwich); Keratin-Verbindung je Strähne. Schematisch, keine Maße.
 *
 * Ausgabe: public/assets/illustrations/technik-<id>.svg und technik-<id>-detail.svg. Fester Zufalls-Startwert:
 * jeder Lauf erzeugt dieselben Dateien. Prüfbogen: scripts/illustrationen/technik-vorschau.mjs.
 *
 * Aufruf: node scripts/illustrationen/technik.mjs   (TAFEL_DEBUG=1 zeigt die Bytes je Bildteil; Tafel höchstens 30 KB)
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
export const swell = (t, a = 0.1, b = 0.22) => smoothstep(0, a, t) * smoothstep(1, 1 - b, t);

/* ---------- Kompakte Stichlinien mit Verdeckung ---------- */

/** Zahlen kurz verketten: Leerzeichen nur, wo nötig */
function nums(list) {
  let out = "";
  let dot = false;
  list.forEach((v, i) => {
    const s = num(v);
    out += i === 0 || s[0] === "-" || (s[0] === "." && dot) ? s : ` ${s}`;
    dot = s.includes(".");
  });
  return out;
}

/** Polylinie relativ notiert */
function polyRel(pts) {
  const P = pts.map(([x, y]) => [q(x), q(y)]);
  const rel = [];
  for (let k = 1; k < P.length; k++) rel.push(P[k][0] - P[k - 1][0], P[k][1] - P[k - 1][1]);
  return `M${nums(P[0])}l${nums(rel)}`;
}

/** Catmull-Rom als Bézier mit s-Befehlen (der erste Kontrollpunkt ist jeweils die Spiegelung), relativ */
function smoothRel(points, from) {
  const P = points.map(([x, y]) => [q(x), q(y)]);
  let d = "";
  if (!from) d = `M${nums(P[0])}`;
  else if (P[0][0] !== from[0] || P[0][1] !== from[1]) d = `l${nums([P[0][0] - from[0], P[0][1] - from[1]])}`;
  let cur = P[0];
  const rest = [];
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] ?? p2;
    const c2 = [q(p2[0] - (p3[0] - p1[0]) / 6), q(p2[1] - (p3[1] - p1[1]) / 6)];
    const e = P[i + 1];
    if (i === 0) {
      const c1 = [q(p1[0] + (p2[0] - p0[0]) / 6), q(p1[1] + (p2[1] - p0[1]) / 6)];
      d += `c${nums([c1[0] - cur[0], c1[1] - cur[1], c2[0] - cur[0], c2[1] - cur[1], e[0] - cur[0], e[1] - cur[1]])}`;
    } else rest.push(c2[0] - cur[0], c2[1] - cur[1], e[0] - cur[0], e[1] - cur[1]);
    cur = e;
  }
  if (rest.length) d += `s${nums(rest)}`;
  return { d, end: cur };
}

/** Umriss eines Strichs aus Mittellinie und Breiten */
function ribbon(c, w) {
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
    const h = w[i] / 2;
    L.push([c[i][0] - dy * h, c[i][1] + dx * h]);
    R.push([c[i][0] + dy * h, c[i][1] - dx * h]);
  }
  const A = smoothRel(L, null);
  const B = smoothRel(R.reverse(), A.end);
  return `${A.d}${B.d}z`;
}

/** Polylinie auf etwa gleiche Schritte verdichten */
function densify(pts, step = 1) {
  const out = [pts[0]];
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1];
    const b = pts[i];
    const dist = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (dist < 1e-6) continue; // doppelte Punkte kippen sonst die Normale (Sporn im Umriss)
    const k = Math.max(1, Math.ceil(dist / step));
    for (let j = 1; j <= k; j++) out.push([lerp(a[0], b[0], j / k), lerp(a[1], b[1], j / k)]);
  }
  return out;
}
const curve = (ctrl, step = 1) => densify(sample(ctrl, 10), step);

/** Stützpunkte für den Umriss: Abstand res, in Biegungen und wo die Breite sich ändert dichter */
function pick(c, S, res, w) {
  res = Math.min(res, Math.max((S[c.length - 1] - S[0]) / 3, 3.6)); // kurze Striche brauchen Stützpunkte in der Mitte
  const idx = [0];
  let acc = 0;
  for (let i = 1; i < c.length - 1; i++) {
    const a = Math.atan2(c[i][1] - c[i - 1][1], c[i][0] - c[i - 1][0]);
    const b = Math.atan2(c[i + 1][1] - c[i][1], c[i + 1][0] - c[i][0]);
    let turn = Math.abs(b - a);
    if (turn > Math.PI) turn = 2 * Math.PI - turn;
    acc += S[i] - S[i - 1] + turn * 28 + Math.abs(w[i] - w[i - 1]) * 9;
    if (acc >= res) {
      idx.push(i);
      acc = 0;
    }
  }
  if (idx.length > 1 && S[c.length - 1] - S[idx[idx.length - 1]] < res * 0.45) idx.pop();
  idx.push(c.length - 1);
  return idx;
}

/**
 * Stichlinie mit Verdeckung: Wo ein Verdecker (Fenster, Lichtlücke, Medaillon, Hinweislinie) die Mittellinie trifft,
 * setzt der Strich aus; beide Enden laufen dort spitz aus (Länge taper des Verdeckers).
 * width(t, punkt, s): Breite bei Anteil t der Länge bzw. Bogenlänge s.
 */
function engrave(cl, width, { occ = [], res = 7 } = {}) {
  const N = cl.length;
  const S = [0];
  for (let i = 1; i < N; i++) S.push(S[i - 1] + Math.hypot(cl[i][0] - cl[i - 1][0], cl[i][1] - cl[i - 1][1]));
  const total = S[N - 1] || 1;
  const hid = cl.map(([x, y]) => occ.findIndex((o) => o.hit(x, y)));
  const out = [];
  let i = 0;
  while (i < N) {
    if (hid[i] !== -1) {
      i++;
      continue;
    }
    let j = i;
    while (j + 1 < N && hid[j + 1] === -1) j++;
    const t0 = i > 0 ? occ[hid[i - 1]].taper : 0;
    const t1 = j < N - 1 ? occ[hid[j + 1]].taper : 0;
    if (S[j] - S[i] >= 2) {
      const seg = cl.slice(i, j + 1);
      const Ss = S.slice(i, j + 1);
      const w = seg.map((p, k) => {
        let v = width(Ss[k] / total, p, Ss[k]);
        if (t0) v *= smoothstep(0, t0, Ss[k] - S[i]);
        if (t1) v *= smoothstep(0, t1, S[j] - Ss[k]);
        return v;
      });
      if (Math.max(...w) > 0.2) {
        const keep = pick(seg, Ss, res, w);
        out.push(ribbon(keep.map((k) => seg[k]), keep.map((k) => w[k])));
      }
    }
    i = j + 1;
  }
  return out;
}
/** Kurzer gerader Strich, der anschwillt und spitz ausläuft (Schraffur, Zähne) */
function dash([x1, y1], [x2, y2], w, a = 0.2, b = 0.3) {
  const len = Math.hypot(x2 - x1, y2 - y1) || 1;
  const nx = (-(y2 - y1) / len) * (w / 2);
  const ny = ((x2 - x1) / len) * (w / 2);
  const P = (t) => [lerp(x1, x2, t), lerp(y1, y2, t)];
  // feine Striche (Schraffur) als schmale Linse mit vier Punkten, kräftige (Zähne) mit Schulter
  const raw = w < 1 ? [P(0), [P(0.4)[0] + nx, P(0.4)[1] + ny], P(1), [P(0.4)[0] - nx, P(0.4)[1] - ny]] : [P(0), [P(a)[0] + nx, P(a)[1] + ny], [P(1 - b)[0] + nx, P(1 - b)[1] + ny], P(1), [P(1 - b)[0] - nx, P(1 - b)[1] - ny], [P(a)[0] - nx, P(a)[1] - ny]];
  const pts = raw.map(([x, y]) => [q(x), q(y)]);
  let d = `M${nums(pts[0])}l`;
  const rel = [];
  for (let k = 1; k < pts.length; k++) rel.push(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]);
  return `${d}${nums(rel)}z`;
}

/** Schraffur: parallele Striche im Winkel ang (45 = nach rechts fallend), beschnitten auf inside(x, y) */
function hatch(inside, [x1, y1, x2, y2], { ang = 45, step = 2.8, w = 0.5, color = "#2b2119", min = 1.2, a = 0.15, b = 0.25 } = {}) {
  const r = (ang * Math.PI) / 180;
  const dir = [Math.cos(r), Math.sin(r)];
  const nor = [-dir[1], dir[0]];
  const cx = (x1 + x2) / 2;
  const cy = (y1 + y2) / 2;
  const R = Math.hypot(x2 - x1, y2 - y1) / 2 + 1;
  let d = "";
  for (let o = -R + step / 2; o <= R; o += step) {
    let run = null;
    for (let t = -R; t <= R + 0.2; t += 0.2) {
      const p = [cx + nor[0] * o + dir[0] * t, cy + nor[1] * o + dir[1] * t];
      const ins = t <= R && inside(p[0], p[1]);
      if (ins) run = run ? [run[0], p] : [p, p];
      else if (run) {
        if (Math.hypot(run[1][0] - run[0][0], run[1][1] - run[0][1]) >= min) d += dash(run[0], run[1], w, a, b);
        run = null;
      }
    }
  }
  return d ? `<path d="${d}" fill="${color}"/>` : "";
}

const P = (d, attrs = "") => `<path d="${d}"${attrs ? " " + attrs : ""}/>`;
/** Alle Stichlinien einer Farbe in einem Pfad: jede Linie ist gleich herum umlaufen, Überlappungen bleiben gefüllt */
const fillGroup = (color, paths) => (paths.length ? `<path fill="${color}" d="${paths.join("")}"/>` : "");
const distSeg = ([x, y], [ax, ay], [bx, by]) => {
  const t = clamp(((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2 || 1));
  return Math.hypot(x - lerp(ax, bx, t), y - lerp(ay, by, t));
};
const rrectInside = (x, y, w, h, r, inset = 0) => (px, py) => {
  const dx = Math.max(Math.abs(px - (x + w / 2)) - (w / 2 - r), 0);
  const dy = Math.max(Math.abs(py - (y + h / 2)) - (h / 2 - r), 0);
  return Math.hypot(dx, dy) <= r - inset && Math.abs(px - (x + w / 2)) <= w / 2 - inset && Math.abs(py - (y + h / 2)) <= h / 2 - inset;
};
const rect = (x, y, w, h, r, attrs) => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}"${r ? ` rx="${n(r)}"` : ""} ${attrs}/>`;

/* ---------- Farben ---------- */
const INK = "#2b2119";
const GOLD = "#94701f";
const NUM = "#8c5e06";
const PAPER = "#fffdf8";

/* ---------- Geometrie der Tafel (360 × 360) ---------- */
const CX = 142;
const HEAD = { cy: 150, rx: 84, ry: 110, rz: 92 }; // Haar-Ellipsoid: Kuppel ab y = 40, größte Breite 168 bei y = 150
const WHORL = [CX - 8, 62];
const ROW = { half: 54, rise: 6, y: 160 };
const rowY = (x) => ROW.y - ROW.rise * ((x - CX) / ROW.half) ** 2;
const WIN = { half: 58, up: 9, down: 7 };
const ownHemY = (x) => 236 + 22 * (1 - clamp(((x - CX) / 76) ** 2));
const extHemY = (x) => 300 + 22 * (1 - clamp(((x - CX) / 74) ** 2));
const MED = { x: 286, y: 228, r: 62, ri: 58 };
const MARK = { x: CX + 34, r: 8 };
const narrow = (y) => 1 - 0.1 * smoothstep(150, 245, y);

/* ---------- Eigenes Haar: Strähnen vom Wirbel über die Kuppel, dann fallend ---------- */

const v3 = {
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  norm: (v) => {
    const l = Math.hypot(v[0], v[1], v[2]) || 1;
    return [v[0] / l, v[1] / l, v[2] / l];
  },
};
const tangent = (v, nn) => v3.norm(v.map((c, i) => c - v3.dot(v, nn) * nn[i]));
const normalAt = ([x, y, z]) => v3.norm([x / HEAD.rx ** 2, y / HEAD.ry ** 2, z / HEAD.rz ** 2]);
const onSurface = ([x, y, z]) => {
  const k = Math.hypot(x / HEAD.rx, y / HEAD.ry, z / HEAD.rz);
  return [x / k, y / k, z / k];
};
function rotate(v, a, ang) {
  const c = Math.cos(ang);
  const s = Math.sin(ang);
  const cr = [a[1] * v[2] - a[2] * v[1], a[2] * v[0] - a[0] * v[2], a[0] * v[1] - a[1] * v[0]];
  const d = v3.dot(a, v);
  return v.map((vi, i) => vi * c + cr[i] * s + a[i] * d * (1 - c));
}

/**
 * Eine Strähne auf der Kopfoberfläche: startet im Wirbel in Richtung phi (Grad, 0 = rechts, 90 = nach unten),
 * dreht sich zuerst mit dem Wirbel und biegt dann unter der Schwerkraft nach unten. Endet an der breitesten Stelle
 * (y = 150) oder, wenn sie über den Scheitel nach vorn läuft, an der Kontur (over).
 */
const crownCache = new Map();
function crownPath(phi) {
  if (crownCache.has(phi)) return crownCache.get(phi);
  const twist = (40 * Math.PI) / 180;
  const zmin = 31;
  const wx = WHORL[0] - CX;
  const wy = WHORL[1] - HEAD.cy;
  let p = [wx, wy, HEAD.rz * Math.sqrt(1 - (wx / HEAD.rx) ** 2 - (wy / HEAD.ry) ** 2)];
  let nn = normalAt(p);
  const ex = tangent([1, 0, 0], nn);
  const ey = tangent([0, 1, 0], nn);
  const a = (phi * Math.PI) / 180 + twist;
  let d = v3.norm(ex.map((c, i) => c * Math.cos(a) + ey[i] * Math.sin(a)));
  const pts = [[p[0] + CX, p[1] + HEAD.cy]];
  let s = 0;
  let over = false;
  while (p[1] < 0 && s < 400) {
    nn = normalAt(p);
    d = rotate(d, nn, (twist / 9) * Math.exp(-s / 9));
    const g = tangent([0, 1, 0], nn);
    const k = 0.035 * smoothstep(2, 30, s);
    d = tangent(d.map((c, i) => c + k * g[i]), nn);
    p = onSurface(p.map((c, i) => c + d[i]));
    if (p[2] < zmin) {
      if (p[1] < -60) {
        over = true;
        break;
      }
      const k2 = Math.sqrt((1 - (zmin / HEAD.rz) ** 2) / ((p[0] / HEAD.rx) ** 2 + (p[1] / HEAD.ry) ** 2));
      p = [p[0] * k2, p[1] * k2, zmin];
    }
    s += 1;
    pts.push([p[0] + CX, p[1] + HEAD.cy]);
  }
  const res = { over, pts };
  crownCache.set(phi, res);
  return res;
}

/** Tabelle phi → x an der breitesten Stelle, um Strähnen nach ihrer Lage auszuwählen */
let phiTable = null;
function phiFor(x) {
  if (!phiTable) {
    phiTable = [];
    for (let f = -158; f <= 176; f += 0.5) {
      const r = crownPath(f);
      if (!r.over) phiTable.push([f, r.pts[r.pts.length - 1][0]]);
    }
  }
  for (let i = 1; i < phiTable.length; i++) {
    const [f0, x0] = phiTable[i - 1];
    const [f1, x1] = phiTable[i];
    if ((x0 - x) * (x1 - x) <= 0 && x0 !== x1) return lerp(f0, f1, (x - x0) / (x1 - x0));
  }
  return phiTable[x > CX ? 0 : phiTable.length - 1][0];
}

/** Strähnenlage an der breitesten Stelle: sechs Gruppen, zwischen den Gruppen größerer Abstand */
const GROUPS = [5, 4, 4, 5, 4, 4];
const GROUP_GAP = 1.5;
function strandLayout(rand) {
  const out = [];
  let x = 0;
  GROUPS.forEach((count, g) => {
    for (let k = 0; k < count; k++) {
      out.push({ g, k, x });
      x += 1;
    }
    x += GROUP_GAP;
  });
  const span = x - 1 - GROUP_GAP;
  return out.map((s) => {
    const count = GROUPS[s.g];
    return { ...s, r: count > 1 ? (s.k / (count - 1)) * 2 - 1 : 0, xd: CX - 78 + (156 * s.x) / span + (rand() - 0.5) * 1.2 };
  });
}

/** Lichtlücke links oben auf der Kuppel: ein Band entlang der Kontur, an den Enden schmaler */
function inSheen(x, y) {
  if (x > CX - 4 || y > 132) return false;
  const rho = Math.hypot((x - CX) / HEAD.rx, (y - HEAD.cy) / HEAD.ry);
  const alpha = (Math.atan2(HEAD.cy - y, CX - x) * 180) / Math.PI;
  if (alpha < 26 || alpha > 74) return false;
  return Math.abs(rho - 0.79) < 0.085 * Math.sin((Math.PI * (alpha - 26)) / 48);
}

/**
 * Eigenes Haar: 26 Strähnen in sechs Gruppen. Jede Gruppe läuft unten zu einer Spitze zusammen (Locke) und
 * schwingt leicht; die mittlere Strähne einer Gruppe ist die längste. Liefert die Pfade und die vollen
 * Mittellinien (für die Verdeckung der Extension).
 */
function ownHair(rand, occ) {
  const strands = strandLayout(rand);
  const sway = GROUPS.map(() => 1.3 + rand() * 1.1);
  const centers = GROUPS.map((_, g) => {
    const m = strands.filter((s) => s.g === g);
    return m.reduce((a, s) => a + s.xd, 0) / m.length;
  });
  const paths = [];
  const lines = [];
  const tips = GROUPS.map(() => []);
  for (const s of strands) {
    const crown = crownPath(Math.round(phiFor(s.xd) * 4) / 4).pts;
    const start = Math.round(9 + ((s.k * 3 + s.g * 2) % 5) * 3.4 + rand() * 2);
    const top = crown.slice(Math.min(start, crown.length - 8));
    const xd = top[top.length - 1][0];
    const gc = centers[s.g];
    const xAt = (y, v = xd) => CX + (v - CX) * narrow(y);
    const yt = ownHemY(xAt(240, gc)) - 16 * Math.abs(s.r) ** 1.3 - rand() * 2;
    // Locke: die Strähnen einer Gruppe laufen zur Spitze zusammen; alle Locken schwingen gleichsinnig (S)
    const fx = (y) => {
      const u = clamp((y - 150) / (yt - 150));
      const lock = (xAt(y, gc) - xAt(y)) * 0.62 * smoothstep(160, yt + 4, y);
      return xAt(y) + lock + sway[s.g] * (Math.sin(Math.PI * u) - 0.6 * Math.sin(2 * Math.PI * u)) * smoothstep(150, 168, y);
    };
    const ys = [174, 198, 220, 238].filter((y) => y < yt - 7);
    const fall = sample([top[Math.max(0, top.length - 7)], top[top.length - 1], ...ys.map((y) => [fx(y), y]), [fx(yt), yt]], 10).slice(10);
    const cl = densify([...top, ...fall], 1);
    lines.push(cl);
    tips[s.g].push(cl[cl.length - 1][0]);
    // Schattenseite: rechte Kante jeder Locke kräftiger, Innenstriche leichter; rechts der Mitte insgesamt kräftiger
    const side = clamp((s.xd - (CX - 78)) / 156);
    const edge = s.k === GROUPS[s.g] - 1 ? 0.32 : s.k === 0 ? 0.12 : 0;
    const w = Math.min(1.5, 0.9 + 0.3 * side + edge + rand() * 0.05);
    paths.push(...engrave(cl, (t) => w * swell(t, 0.09, 0.22), { occ, res: 32 }));
  }
  // Wirbel: fünf Kommastriche, die sich vom Mittelpunkt im Uhrzeigersinn öffnen (Schwung wie die Strähnen)
  for (let k = 0; k < 5; k++) {
    const pts = [];
    const reach = k % 2 ? 9 : 12;
    for (let t = 0; t <= 1.001; t += 0.1) {
      const a = (k * 72 + 30) * (Math.PI / 180) + 1.5 * t;
      const r = 1.4 + reach * t;
      pts.push([WHORL[0] + Math.cos(a) * r, WHORL[1] + Math.sin(a) * r * 0.8]);
    }
    paths.push(...engrave(densify(sample(pts, 3), 0.8), (t) => 1.1 * swell(t, 0.3, 0.45), { res: 5 }));
  }
  const lockTips = tips.map((xs) => xs.reduce((a, v) => a + v, 0) / xs.length);
  return { lines, notches: lockTips.slice(1).map((x, g) => (x + lockTips[g]) / 2), paths };
}

/** Wo eigenes Haar liegt: Punkt (x, y) liegt höchstens r neben einer Strähne gleicher Höhe */
function coverage(lines, r) {
  const rows = new Map();
  for (const cl of lines)
    for (const [x, y] of cl) {
      const k = Math.round(y);
      if (!rows.has(k)) rows.set(k, []);
      rows.get(k).push(x);
    }
  return (x, y) => (rows.get(Math.round(y)) ?? []).some((v) => Math.abs(v - x) < r);
}

/** Außenkontur des Haars: links (Licht) 1.6–1.9 mit verlorener Kante, rechts (Schatten) 2.4–2.8 */
function hairContour(occ) {
  const side = (s) => {
    const pts = [];
    for (let b = 94; b >= 0; b -= 8) {
      const r = (b * Math.PI) / 180;
      pts.push([CX + s * HEAD.rx * Math.cos(r), HEAD.cy - HEAD.ry * Math.sin(r)]);
    }
    for (const y of [174, 198, 220, 238]) pts.push([CX + s * HEAD.rx * narrow(y), y]);
    return densify(sample(pts, 6), 1);
  };
  const lostEdge = {
    hit: (x, y) => {
      if (x > CX) return false;
      const alpha = (Math.atan2(HEAD.cy - y, CX - x) * 180) / Math.PI;
      return alpha > 40 && alpha < 60;
    },
    taper: 10,
  };
  const right = engrave(side(1), (t) => 2.6 * (0.35 + 0.65 * smoothstep(0.04, 0.4, t)) * swell(t, 0.05, 0.24), { occ, res: 22 });
  const left = engrave(side(-1), (t) => 1.75 * (0.5 + 0.5 * smoothstep(0.1, 0.5, t)) * swell(t, 0.05, 0.24), { occ: [lostEdge, ...occ], res: 22 });
  return [...right, ...left];
}

/* ---------- Extension (Gold) ---------- */

/** Wurzeln der Extension an der Reihe, je nach Befestigung */
const RINGS = [-50, -30, -10, 10, 30, 50];
const TAPES = [-36, 0, 36];
const BONDS = [-48, -32, -16, 0, 16, 32, 48];
const FIX_BOTTOM = { butterfly: 7, clip: 3, genius: 7, invisible: 3, keratin: 4.5, tape: 4, thin: 4 };
function extRoots(id, rand) {
  const count = 22;
  if (id === "invisible" || id === "tape") return Array.from({ length: count }, (_, i) => CX + TAPES[Math.floor((i * 3) / count)] + (((i * 3) % count) / count) * 28 - 14 + 28 / count / 2 + (rand() - 0.5));
  if (id === "keratin") return Array.from({ length: count }, (_, i) => CX + BONDS[Math.floor((i * 7) / count)] + ((i % 3) - 1) * 1.3 + (rand() - 0.5) * 0.4);
  return Array.from({ length: count }, (_, i) => CX - 52 + (104 * (i + 0.25 + rand() * 0.5)) / count);
}

/**
 * Extension als Strähnen: 22 Goldlinien in fünf Locken zu 4–5 Linien. Die Locken liegen in den Kerben zwischen den
 * Locken des eigenen Haars, setzen deren Schwung fort (oben leicht nach links, unten zurück), laufen zu Spitzen
 * zusammen und sind verschieden lang; so entsteht unten eine weiche, unregelmäßige Kante.
 * Liefert die Mittellinien mit Breite; gestochen wird erst in der Tafel (Verdeckung, Hinweislinie III).
 */
const EXT_LOCKS = [4, 5, 4, 5, 4];
function extLines(id, rand, notches) {
  const roots = extRoots(id, rand).sort((a, b) => a - b);
  const bottom = FIX_BOTTOM[id];
  const lines = [];
  let i = 0;
  EXT_LOCKS.forEach((count, L) => {
    const c = notches[L];
    const tipL = extHemY(c) - 2 - rand() * 6;
    const sway = 2 + rand() * 1.2;
    const hw0 = 12.5 + rand() * 1.5;
    const lockX = (y) => {
      const v = clamp((y - 190) / (tipL - 190));
      return c - sway * (Math.sin(Math.PI * v) + 0.4 * Math.sin(2 * Math.PI * v));
    };
    for (let k = 0; k < count; k++, i++) {
      const r = (k / (count - 1)) * 2 - 1;
      const x0 = roots[i];
      const y0 = rowY(x0) + bottom - 0.5;
      const tip = tipL - 13 * Math.abs(r) ** 1.3 - rand() * 4;
      const x = (y) => lockX(y) + r * hw0 * (1 - 0.58 * smoothstep(196, tip, y));
      const ys = [190, 222, 252, 280].filter((y) => y < tip - 8);
      const cl = curve([[x0, y0], [lerp(x0, x(190), 0.12), y0 + 18], ...ys.map((y) => [x(y), y]), [x(tip), tip]]);
      const side = clamp((c - (CX - 60)) / 120);
      const w = Math.min(1.9, 1.15 + 0.35 * side + (k === count - 1 ? 0.3 : k === 0 ? 0.1 : 0) + rand() * 0.1);
      lines.push({ cl, w });
    }
  });
  return lines;
}

function extHair(id, lines, covered, occBelow) {
  const bottom = FIX_BOTTOM[id];
  const stub = Math.max(WIN.down + 3, bottom + 6);
  // Unter dem eigenen Haar verdeckt; sichtbar im Fenster, in den Kerben zwischen den Lockenspitzen und darunter
  const cover = [
    { hit: (x, y) => y > rowY(x) + stub && y < 200, taper: 4.5 },
    { hit: (x, y) => y >= 200 && y < ownHemY(x) - 17, taper: 10 },
    { hit: (x, y) => y >= 200 && covered(x, y), taper: 12 },
    ...occBelow,
  ];
  return lines.flatMap(({ cl, w }) => engrave(cl, (t, p, s) => w * smoothstep(0, 3, s) * smoothstep(0, 24, (t > 0 ? s / t : 0) - s), { occ: cover, res: 30 }));
}

/* ---------- Büste: Schulterkontur, rechts im Schatten, vier Schraffurstriche ---------- */
function bust(occ) {
  const right = [
    [CX + 71, 244],
    [CX + 88, 254],
    [CX + 100, 270],
    [CX + 105, 294],
    [CX + 106, 332],
  ];
  const left = right.map(([x, y]) => [2 * CX - x, y]);
  const out = [];
  // rechts liegt das Medaillon auf der Schulter: die Kontur läuft dahinter durch und endet hart unter dem Goldring
  const behindMedal = { hit: (x, y) => Math.hypot(x - MED.x, y - MED.y) < MED.r + 0.6, taper: 0 };
  out.push(...engrave(curve(right), (t) => 2.4 * swell(t, 0.07, 0.3), { occ: [behindMedal, ...occ], res: 12 }));
  out.push(...engrave(curve(left), (t) => 1.6 * swell(t, 0.07, 0.3), { occ, res: 12 }));
  // Schraffur im Schatten: 45° nach rechts fallend, Abstand 2.8, endet kurz vor der Kontur
  let d = "";
  for (let k = 0; k < 4; k++) {
    const y = 300 + k * 2.8 * Math.SQRT2;
    const xc = CX + 105.5;
    d += dash([xc - 12, y - 8], [xc - 3, y + 1], 0.55, 0.25, 0.3);
  }
  return { hatch: `<path d="${d}" fill="${INK}"/>`, paths: out };
}

/* ---------- Befestigung am Kopf (im Fenster, Strich mindestens 1.1) ---------- */
const rowArc = (x1, x2, dy = 0) => smooth(Array.from({ length: 9 }, (_, k) => x1 + ((x2 - x1) * k) / 8).map((x) => [x, rowY(x) + dy]));
const slope = (x) => (Math.atan((2 * ROW.rise * (x - CX)) / ROW.half ** 2) * 180) / Math.PI;
const tilt = (x, y, body) => `<g transform="rotate(${n(slope(x))} ${n(x)} ${n(y)})">${body}</g>`;
const headRing = (x, dy = -2) => {
  const y = rowY(CX + x) + dy;
  return rect(CX + x - 3.5, y - 4.5, 7, 9, 2.8, `transform="rotate(${n(slope(CX + x))} ${n(CX + x)} ${n(y)})"`);
};
const headRings = (dy) => `<g fill="${PAPER}" stroke="${INK}" stroke-width="1.1">${RINGS.map((x) => headRing(x, dy)).join("")}</g>`;
const L = (d, color, w, extra = "") => P(d, `fill="none" stroke="${color}" stroke-width="${w}"${extra}`);
const HEAD_FIX = {
  clip: () =>
    L(rowArc(CX - ROW.half, CX + ROW.half, 2), GOLD, 2) +
    [-34, 0, 34]
      .map((x) => {
        const y = rowY(CX + x) - 1;
        return tilt(CX + x, y, rect(CX + x - 10, y - 4, 20, 8, 3, `fill="${PAPER}" stroke="${INK}" stroke-width="1.15"`) + L(`M${n(CX + x - 5)} ${n(y)}h10`, INK, 1.1));
      })
      .join(""),
  thin: () => L(rowArc(CX - ROW.half, CX + ROW.half, 3.5), GOLD, 1.1) + headRings(-2),
  genius: () => L(rowArc(CX - ROW.half, CX + ROW.half, 2.2), GOLD, 1.1) + L(rowArc(CX - ROW.half, CX + ROW.half, 6.3), GOLD, 1.1) + headRings(-2),
  butterfly: () => {
    // Gitterband 6 hoch: zwei gegenläufige Zickzacklinien zwischen den Randlinien ergeben die Rauten
    const zig = (phase) => {
      const pts = [];
      for (let k = 0; CX - ROW.half + k * 3 <= CX + ROW.half + 0.01; k++) {
        const x = CX - ROW.half + k * 3;
        pts.push([x, rowY(x) + ((k + phase) % 2 ? 7 : 1)]);
      }
      return polyRel(pts);
    };
    return L(rowArc(CX - ROW.half, CX + ROW.half, 1), GOLD, 1.1) + L(rowArc(CX - ROW.half, CX + ROW.half, 7), GOLD, 1.1) + L(zig(0) + zig(1), GOLD, 1.1) + headRings(-3.5);
  },
  invisible: () =>
    TAPES.map((x) => {
      const y = rowY(CX + x);
      return tilt(CX + x, y, rect(CX + x - 16, y - 3, 32, 6, 1.5, `fill="${PAPER}" stroke="${INK}" stroke-width="1.1" stroke-dasharray="3 2"`));
    }).join(""),
  tape: () =>
    TAPES.map((x) => {
      const y = rowY(CX + x);
      return tilt(CX + x, y, rect(CX + x - 14, y - 7, 32, 8, 1, `fill="none" stroke="${INK}" stroke-width="1.1" stroke-dasharray="3 2"`) + rect(CX + x - 16, y - 4, 32, 8, 1, `fill="${PAPER}" stroke="${INK}" stroke-width="1.2"`));
    }).join(""),
  keratin: () =>
    BONDS.map((x) => {
      const cx = CX + x;
      const y = rowY(cx) - 2;
      return P(`M${n(cx)} ${n(y - 6.5)}c1 3 2.5 6.5 2.5 10.5a2.5 2.5 0 0 1-5 0c0-4 1.5-7.5 2.5-10.5z`, `fill="${PAPER}" stroke="${INK}" stroke-width="1.1"`);
    }).join(""),
};

/* ---------- Medaillon in der Tafel (Koordinaten relativ zur Mitte, Inhalt bis Radius 58) ---------- */
const scalpY = (x) => -36 + 4 * (x / 58) ** 2;

/** Strähne im Medaillon: Mittellinie aus Stützpunkten, Breite w, spitzer Anfang, auslaufendes oder offenes Ende */
const mStrand = (ctrl, w, { a = 0.08, b = 0.3, open = false, occ = [] } = {}) => engrave(curve(ctrl), (t, p, s) => w * smoothstep(0, a, t) * (open ? 1 : smoothstep(1, 1 - b, t)) * (s < 2 ? s / 2 : 1), { occ, res: 28 });
const ownFree = (rand, x0, yEnd, occ) => mStrand([[x0, scalpY(x0) + 0.4], [x0 + (rand() - 0.5) * 2, lerp(scalpY(x0), yEnd, 0.5)], [x0 + (rand() - 0.5) * 3, yEnd]], 1.0 + 0.5 * clamp((x0 + 58) / 116) + rand() * 0.06, { occ });
const goldFrom = (rand, x0, y0, { drift = 4, w } = {}) => {
  const d = (rand() - 0.5) * drift;
  return mStrand([[x0, y0], [x0 + d * 0.25, lerp(y0, 66, 0.4)], [x0 + d, 66]], w ?? 1.2 + rand() * 0.6, { a: 0.05, open: true });
};
/** Goldsträhnen gleichmäßig über die Breite verteilen, nicht genau über einer eigenen Strähne */
const spreadXs = (rand, count, x1, x2, avoid = []) =>
  Array.from({ length: count }, (_, i) => {
    let x = x1 + ((x2 - x1) * (i + 0.3 + rand() * 0.4)) / count;
    for (const a of avoid) if (Math.abs(x - a) < 1.8) x += x > a ? 1.8 : -1.8;
    return x;
  });

/** Kopfhaut: Bogen bei y = −36 (Tusche 1.3), darüber Schraffur */
const medScalp = () => hatch((x, y) => y < scalpY(x) - 1.6 && Math.hypot(x, y) < 60, [-60, -62, 60, -32], { step: 2.8, w: 0.5 }) + L(smooth(Array.from({ length: 9 }, (_, k) => -62 + (124 * k) / 8).map((x) => [x, scalpY(x)])), INK, 1.3);

/** Mikroring 12 × 16: Kontur 1.3, rechte Hälfte schraffiert */
const medRing = (x, y) => rect(x - 6, y - 8, 12, 16, 5, `fill="${PAPER}" stroke="${INK}" stroke-width="1.3"`) + hatch((px, py) => rrectInside(x - 6, y - 8, 12, 16, 5, 1.6)(px, py) && px > x + 0.6, [x - 6, y - 8, x + 6, y + 8], { step: 2.4, w: 0.5, min: 1 });
/** Bündel eigenes Haar durch einen Ring: von der Kopfhaut zusammenlaufend, unten wieder auseinander */
const bundle = (rand, xr, yTop, yBot, yEnd, spread = 9, count = 3) =>
  Array.from({ length: count }, (_, i) => {
    const k = count > 1 ? (i / (count - 1)) * 2 - 1 : 0;
    const x0 = xr + k * spread;
    return mStrand([[x0, scalpY(x0) + 0.4], [xr + k * spread * 0.55, lerp(scalpY(x0), yTop, 0.55)], [xr + k * 3, yTop], [xr + k * 3, yBot], [xr + k * 4, yBot + 8], [xr + k * 4.5 + (rand() - 0.5) * 2, yEnd]], 1.05 + 0.4 * clamp((xr + 58) / 116), {});
  }).flat();

const MED_FIX = {
  clip(rand) {
    // eigene Strähnen liegen zwischen den Zähnen des Clips
    const xs = [-52, -42, -32, -21, -14, -7, 0, 7, 14, 21, 32, 42, 52].map((x) => x + (Math.abs(x) < 25 ? 0 : (rand() - 0.5) * 2));
    const own = fillGroup(INK, xs.flatMap((x) => ownFree(rand, x, 26 + rand() * 16)));
    const band = rect(-64, -2, 128, 6, 0, `fill="${PAPER}" stroke="${INK}" stroke-width="1.1"`) + hatch((x, y) => y > -1.4 && y < 3.4, [-62, -2, 62, 4], { step: 2.4, w: 0.6, color: GOLD, min: 1 });
    const gold = fillGroup(GOLD, spreadXs(rand, 16, -58, 58, xs).flatMap((x) => goldFrom(rand, x, 4.4)));
    const teeth = Array.from({ length: 6 }, (_, i) => -17.5 + i * 7).map((x) => dash([x, -19.6], [x + 0.4, -32.6], 2, 0.05, 0.75)).join("");
    const body =
      rect(-26, -20, 52, 18, 6, `fill="${PAPER}" stroke="${INK}" stroke-width="1.3"`) +
      hatch((x, y) => rrectInside(-26, -20, 52, 18, 6, 1.6)(x, y) && !rrectInside(-16.6, -15.6, 33.2, 9.2, 4.6)(x, y) && x + y > 4, [-26, -20, 26, -2], { step: 2.6, w: 0.5, min: 1 }) +
      rect(-15, -14, 30, 6, 3, `fill="${PAPER}" stroke="${INK}" stroke-width="1.1"`);
    return own + `<path d="${teeth}" fill="${INK}"/>` + band + gold + body;
  },
  thin(rand) {
    const xs = [-32, 0, 32];
    const free = [-50, -16, 16, 50].map((x) => x + (rand() - 0.5) * 2);
    const own = fillGroup(INK, [...xs.flatMap((x) => bundle(rand, x, -14, 2, 30 + rand() * 12)), ...free.flatMap((x) => ownFree(rand, x, 30 + rand() * 12))]);
    const band = L("M-64 10H64", PAPER, 5.4) + L("M-64 10H64", INK, 2.2);
    const thread = xs.map((x) => `M${x - 3} 2.4l-2.6 6.6M${x + 3} 2.4l2.6 6.6`).join("");
    const gold = fillGroup(GOLD, spreadXs(rand, 16, -58, 58).flatMap((x) => goldFrom(rand, x, 11.4)));
    return own + band + gold + L(thread, GOLD, 1, ` stroke-dasharray="1.6 1.2"`) + xs.map((x) => medRing(x, -6)).join("");
  },
  genius(rand) {
    const xs = [-32, 0, 32];
    const free = [-50, -16, 16, 50].map((x) => x + (rand() - 0.5) * 2);
    const own = fillGroup(INK, [...xs.flatMap((x) => bundle(rand, x, -16, 0, 30 + rand() * 12)), ...free.flatMap((x) => ownFree(rand, x, 30 + rand() * 12))]);
    // flache Naht: zwei Tuschelinien im Abstand 6, dazwischen der Goldfaden im Zickzack
    let zig = "M-64 10.4";
    for (let i = 1; i <= 43; i++) zig += `l3 ${i % 2 ? -2.8 : 2.8}`;
    const seam = rect(-64, 6, 128, 6, 0, `fill="${PAPER}"`) + L("M-64 6H64M-64 12H64", INK, 1.3) + L(zig, GOLD, 1);
    const gold = fillGroup(GOLD, spreadXs(rand, 16, -58, 58).flatMap((x) => goldFrom(rand, x, 12.6)));
    return own + seam + gold + xs.map((x) => medRing(x, -8)).join("");
  },
  butterfly(rand) {
    const xs = [-32, 0, 32];
    const free = [-50, -16, 16, 50].map((x) => x + (rand() - 0.5) * 2);
    const own = fillGroup(INK, [...xs.flatMap((x) => bundle(rand, x, -6, 10, 32 + rand() * 10)), ...free.flatMap((x) => ownFree(rand, x, 30 + rand() * 12))]);
    // Netzband 12 hoch: Rautengitter (Masche 6) zwischen zwei Randlinien
    const zz = (phase) => polyRel(Array.from({ length: 23 }, (_, k) => [-66 + k * 6, (k + phase) % 2 ? 18 : 6]));
    const lattice = zz(0) + zz(1);
    const band = rect(-64, 6, 128, 12, 0, `fill="${PAPER}"`) + L(lattice, INK, 0.9) + L("M-64 6H64M-64 18H64", INK, 1.3);
    const gold = fillGroup(GOLD, spreadXs(rand, 10, -58, 58).flatMap((x) => goldFrom(rand, x, 18.4)));
    // Flügel: Haar der Tresse wird über die Ringreihe gelegt und fällt zwischen den Ringen über das Band;
    // je Lücke zwei ineinanderliegende Bögen (aufsteigend dünn, fallend kräftig)
    const wings = [-48, -16, 16, 48].flatMap((c) =>
      [
        [5, -8],
        [2.6, -3.2],
      ].map(([h, top]) => {
        const ctrl = [[c - h, 6], [c - h, top + 4], [c - h * 0.55, top], [c + h * 0.55, top], [c + h, top + 4], [c + h, 12], [c + h + 0.6, 30], [c + h + 1 + (rand() - 0.5), 66]];
        return { ctrl, d: mStrand(ctrl, 1.45 + rand() * 0.25, { a: 0.3, open: true }) };
      }),
    );
    const under = L(wings.map((w) => `M${n(w.ctrl[5][0])} 2V22`).join(""), PAPER, 4);
    return own + band + gold + xs.map((x) => medRing(x, 2)).join("") + under + fillGroup(GOLD, wings.flatMap((w) => w.d));
  },
  invisible(rand) {
    const xs = [-52, -43, -34, -25, -16, -7, 2, 11, 20, 29, 38, 47, 56].map((x) => x + (rand() - 0.5) * 2);
    const own = fillGroup(INK, xs.flatMap((x) => ownFree(rand, x, 28 + rand() * 14)));
    const tape = rect(-62, -8, 124, 12, 3, `fill="${PAPER}" stroke="${INK}" stroke-width="1.1"`);
    const pts = spreadXs(rand, 16, -56, 56, xs).map((x) => [x, 0.4 + rand() * 2]);
    const gold = fillGroup(GOLD, pts.flatMap(([x, y]) => goldFrom(rand, x, y)));
    const dots = pts.map(([x, y]) => `<circle cx="${n(x)}" cy="${n(y)}" r="1.2" fill="${INK}"/>`).join("");
    return own + tape + gold + dots;
  },
  tape(rand) {
    const back = rect(-61, -16, 122, 18, 1.5, `fill="none" stroke="${INK}" stroke-width="1.1" stroke-dasharray="3 2"`);
    const xs = [-52, -43, -34, -25, -16, -7, 2, 11, 20, 29, 38, 47, 56].map((x) => x + (rand() - 0.5) * 2);
    const own = fillGroup(INK, xs.flatMap((x) => ownFree(rand, x, 28 + rand() * 14)));
    const front = rect(-61, -6, 122, 18, 1.5, `fill="${PAPER}" stroke="${INK}" stroke-width="1.3"`) + hatch((x, y) => x > -59.6 && x < 59.6 && y > -4.6 && y < 10.6, [-61, -6, 61, 12], { ang: 0, step: 2.6, w: 0.5, a: 0.06, b: 0.1 });
    const gold = fillGroup(GOLD, spreadXs(rand, 16, -58, 58, xs).flatMap((x) => goldFrom(rand, x, 12.6)));
    return back + own + gold + front;
  },
  keratin(rand) {
    const xs = [-32, 0, 32];
    const free = [-50, -16, 16, 50].map((x) => x + (rand() - 0.5) * 2);
    const own = fillGroup(INK, [
      ...xs.flatMap((x) => [-1, 0, 1].flatMap((k) => mStrand([[x + k * 9, scalpY(x + k * 9) + 0.4], [x + k * 4, -29], [x + k * 0.8, -22]], 1.05 + 0.4 * clamp((x + 58) / 116), { b: 0.15 }))),
      ...free.flatMap((x) => ownFree(rand, x, 30 + rand() * 12)),
    ]);
    const drop = (x) => `M${x} -24c2 6 7 20 7 37a7 7 0 0 1-14 0c0-17 5-31 7-37z`; // Tropfen 14 × 44
    const inside = (x) => (px, py) => {
      if (py < -23 || py > 20) return false;
      const half = py > 13 ? Math.sqrt(Math.max(0, 49 - (py - 13) ** 2)) : 7 * Math.sin(((py + 24) / 37) * (Math.PI / 2)) ** 0.8;
      return Math.abs(px - x) < half - 1.4;
    };
    const bonds = xs.map((x) => P(drop(x), `fill="${PAPER}" stroke="${INK}" stroke-width="1.3"`) + hatch((px, py) => inside(x)(px, py) && px > x + 0.8, [x, -24, x + 7, 22], { step: 2.4, w: 0.5, min: 1 })).join("");
    const gold = fillGroup(
      GOLD,
      xs.flatMap((x) =>
        Array.from({ length: 6 }, (_, i) => {
          const k = (i / 5) * 2 - 1;
          const x0 = x + k * 4.2;
          return mStrand([[x0, 22.5 - Math.abs(k) * 2], [x + k * 6, 38], [x + k * 9 + (rand() - 0.5) * 2, 66]], 1.2 + rand() * 0.6, { a: 0.04, open: true });
        }).flat(),
      ),
    );
    return own + gold + bonds;
  },
};

/* ---------- Ziffern I, II, III als Pfade (keine Schrift nötig, überall gleich) ---------- */
function numeral(count, x, y) {
  const gap = 5.2;
  const w = (count - 1) * gap;
  const stems = Array.from({ length: count }, (_, i) => `M${n(x + i * gap)} ${n(y + 0.5)}v14`).join("");
  const serifs = `M${n(x - 2.4)} ${n(y + 0.5)}h${n(w + 4.8)}M${n(x - 2.4)} ${n(y + 14.5)}h${n(w + 4.8)}`;
  return { serifs, stems };
}
const leader = (from, to, w = 1.1) => `<path d="M${n(from[0])} ${n(from[1])}L${n(to[0])} ${n(to[1])}" stroke="${GOLD}" stroke-width="${w}"/><circle cx="${n(to[0])}" cy="${n(to[1])}" r="2.3" fill="${GOLD}"/>`;

/* ---------- Tafel ---------- */
const NUMS = {
  I: { at: [22, 84], from: [28, 92.5], to: [CX - 70, 116] },
  II: { at: [MED.x - 8, MED.y - 92] },
  III: { at: [16, 300], from: [33, 306.5], to: [CX - 48, 296] },
};

function plate(id) {
  const hairRand = rng(seedOf("hinterkopf") + 3);
  const rand = rng(seedOf(id) + 3);
  const mark = [MARK.x, rowY(MARK.x)];
  const dx = MED.x - mark[0];
  const dy = MED.y - mark[1];
  const len = Math.hypot(dx, dy);
  const markA = [mark[0] + (dx / len) * MARK.r, mark[1] + (dy / len) * MARK.r];
  const markB = [MED.x - (dx / len) * (MED.r + 1.1), MED.y - (dy / len) * (MED.r + 1.1)];
  const nearSeg = (a, b, r) => (x, y) => distSeg([x, y], a, b) < r;
  const medOcc = { hit: (x, y) => Math.hypot(x - MED.x, y - MED.y) < MED.r + 5, taper: 3 };
  const leaders = [
    { hit: nearSeg(markA, markB, 2.6), taper: 1.6 },
    { hit: (x, y) => Math.hypot(x - mark[0], y - mark[1]) < MARK.r + 2.4, taper: 2 },
    { hit: nearSeg(NUMS.I.from, NUMS.I.to, 2.6), taper: 1.6 },
  ];
  const windowOcc = { hit: (x, y) => Math.abs(x - CX) <= WIN.half && y > rowY(x) - WIN.up && y < rowY(x) + WIN.down, taper: 5 };
  const sheenOcc = { hit: inSheen, taper: 7 };

  const own = ownHair(hairRand, [windowOcc, sheenOcc, medOcc, ...leaders]);
  const covered = coverage(own.lines, 4.2);
  const goldLines = extLines(id, rand, own.notches);
  // Hinweislinie III endet auf einer Goldsträhne nahe (CX − 48, 296); die Strähne läuft unter dem Punkt durch
  let iii = NUMS.III.to;
  let best = Infinity;
  for (const { cl } of goldLines)
    for (const p of cl) {
      const dist = Math.hypot(p[0] - NUMS.III.to[0], (p[1] - NUMS.III.to[1]) * 3);
      if (dist < best) [best, iii] = [dist, p];
    }
  const iiiLen = Math.hypot(iii[0] - NUMS.III.from[0], iii[1] - NUMS.III.from[1]);
  const iiiStop = [lerp(NUMS.III.from[0], iii[0], 1 - 3.6 / iiiLen), lerp(NUMS.III.from[1], iii[1], 1 - 3.6 / iiiLen)];
  leaders.push({ hit: nearSeg(NUMS.III.from, iiiStop, 2.6), taper: 1.6 });

  const b = bust(leaders);
  const ext = extHair(id, goldLines, (x, y) => covered(x, y + 6), [medOcc, ...leaders]);
  const contour = hairContour([medOcc, ...leaders]);
  const med = MED_FIX[id](rand);
  const nI = numeral(1, ...NUMS.I.at);
  const nII = numeral(2, ...NUMS.II.at);
  const nIII = numeral(3, ...NUMS.III.at);
  const iiX = NUMS.II.at[0] + 2.6;
  const iiTo = [iiX, MED.y - Math.sqrt(MED.r ** 2 - (iiX - MED.x) ** 2)];
  const parts = {
    head: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 360" width="720" height="720"><defs><clipPath id="m"><circle cx="${MED.x}" cy="${MED.y}" r="${MED.ri}"/></clipPath></defs>`,
    bust: fillGroup(INK, b.paths) + b.hatch,
    ext: fillGroup(GOLD, ext),
    own: fillGroup(INK, [...contour, ...own.paths]),
    fix: HEAD_FIX[id](),
    mark: `<circle cx="${n(mark[0])}" cy="${n(mark[1])}" r="${MARK.r}" fill="none" stroke="${GOLD}" stroke-width="1.4"/><path d="M${n(markA[0])} ${n(markA[1])}L${n(markB[0])} ${n(markB[1])}" stroke="${GOLD}" stroke-width="1.1"/>`,
    med:
      `<circle cx="${MED.x}" cy="${MED.y}" r="${MED.r}" fill="${PAPER}"/><g clip-path="url(#m)"><g transform="translate(${MED.x} ${MED.y})">${medScalp()}${med}</g></g>` +
      `<circle cx="${MED.x}" cy="${MED.y}" r="${MED.ri}" fill="none" stroke="${INK}" stroke-width=".8"/><circle cx="${MED.x}" cy="${MED.y}" r="${MED.r}" fill="none" stroke="${GOLD}" stroke-width="2.2"/>`,
    nums:
      `<path d="${nI.stems}${nII.stems}${nIII.stems}" stroke="${NUM}" stroke-width="1.8"/><path d="${nI.serifs}${nII.serifs}${nIII.serifs}" stroke="${NUM}" stroke-width="1"/>` +
      leader(NUMS.I.from, NUMS.I.to) +
      leader([iiX, iiTo[1] - 10.5], iiTo) +
      leader(NUMS.III.from, iii),
    tail: `</svg>`,
  };
  if (process.env.TAFEL_DEBUG) console.log(id, Object.entries(parts).map(([k, v]) => `${k} ${v.length}`).join(" · "));
  return Object.values(parts).join("");
}

/* ---------- Siegel (140 × 140): vereinfachte Zeichnung, lesbar von 44 bis 160 px ---------- */
const sScalp = (x) => -34 + 4 * (x / 58) ** 2;
const sStrand = (ctrl, w, open = false) => engrave(curve(ctrl), (t, p, s) => w * smoothstep(0, 0.06, t) * (open ? 1 : smoothstep(1, 0.7, t)) * (s < 2 ? s / 2 : 1), { res: 28 });
const sOwn = (x0, yEnd, w = 2.7, via = null) => sStrand([[x0, sScalp(x0) + 0.8], ...(via ?? [[x0, lerp(sScalp(x0), yEnd, 0.5)]]), [via ? via[via.length - 1][0] : x0, yEnd]], w);
const sGold = (x0, y0, x1, w) => sStrand([[x0, y0], [lerp(x0, x1, 0.3), lerp(y0, 66, 0.4)], [x1, 66]], w, true);
const sRing = (x, y) => rect(x - 7, y - 9, 14, 18, 6, `fill="${PAPER}" stroke="${INK}" stroke-width="2.6"`);
const SW = 'stroke-width="2.6"';
const SEAL_FIX = {
  clip: () => ({
    back: fillGroup(INK, [-40, -24, -8, 8, 24, 40].flatMap((x, i) => sOwn(x, 20 + (i % 3) * 5, 2.4 + (i / 5) * 0.6))),
    front:
      fillGroup(GOLD, [-44, -32, -19, -6, 7, 20, 33, 46].flatMap((x, i) => sGold(x, 7.5, x + ((i % 3) - 1) * 2, 2.6 + (i / 7) * 0.6))) +
      `<path d="${[-18, -6, 6, 18].map((x) => dash([x, -14.6], [x, -29], 2.8, 0.05, 0.7)).join("")}" fill="${INK}"/>` +
      rect(-30, -16, 60, 22, 8, `fill="${PAPER}" stroke="${INK}" ${SW}`) +
      L("M-13 -5h26", INK, 2.6),
  }),
  thin: () => ({
    back: fillGroup(INK, [...[-20, 20].flatMap((x) => [-1, 1].flatMap((k) => sOwn(x + k * 8, 26, 2.5 + (x > 0 ? 0.4 : 0), [[x + k * 3, -16], [x + k * 3, 4]]))), ...sOwn(0, 24, 2.7), ...sOwn(44, 22, 3)]),
    front: L("M-64 11H64", PAPER, 7) + L("M-64 11H64", INK, 3) + fillGroup(GOLD, [-44, -32, -19, -6, 7, 20, 33, 46].flatMap((x, i) => sGold(x, 13, x + ((i % 3) - 1) * 2, 2.6 + (i / 7) * 0.6))) + sRing(-20, -6) + sRing(20, -6),
  }),
  genius: () => {
    let zig = "M-64 13.4";
    for (let i = 1; i <= 26; i++) zig += `l5 ${i % 2 ? -4.8 : 4.8}`;
    return {
      back: fillGroup(INK, [...[-20, 20].flatMap((x) => [-1, 1].flatMap((k) => sOwn(x + k * 8, 26, 2.5 + (x > 0 ? 0.4 : 0), [[x + k * 3, -18], [x + k * 3, 0]]))), ...sOwn(0, 24, 2.7), ...sOwn(44, 22, 3)]),
      front: rect(-64, 4, 128, 14, 0, `fill="${PAPER}"`) + L("M-64 5H64M-64 17H64", INK, 2.6) + L(zig, GOLD, 2.2) + fillGroup(GOLD, [-44, -32, -19, -6, 7, 20, 33, 46].flatMap((x, i) => sGold(x, 19, x + ((i % 3) - 1) * 2, 2.6 + (i / 7) * 0.6))) + sRing(-20, -9) + sRing(20, -9),
    };
  },
  butterfly: () => {
    let lat = "";
    for (let x = -84; x < 64; x += 10) lat += `M${x} -6l20 20M${x} 14l20-20`;
    return {
      back: fillGroup(INK, [-40, -24, -8, 8, 24, 40].flatMap((x, i) => sOwn(x, -4, 2.4 + (i / 5) * 0.6))),
      front: rect(-64, -7, 128, 22, 0, `fill="${PAPER}"`) + L(lat, INK, 2.6) + L("M-64 -6H64M-64 14H64", INK, 2.6) + fillGroup(GOLD, [-44, -32, -19, -6, 7, 20, 33, 46].flatMap((x, i) => sGold(x, 15.6, x + ((i % 3) - 1) * 2, 2.6 + (i / 7) * 0.6))),
    };
  },
  invisible: () => ({
    back: fillGroup(INK, [-40, -24, -8, 8, 24, 40].flatMap((x, i) => sOwn(x, 22 + (i % 3) * 5, 2.4 + (i / 5) * 0.6))),
    front:
      rect(-48, -10, 96, 16, 4, `fill="${PAPER}" stroke="${INK}" ${SW}`) +
      fillGroup(GOLD, [[-32, 1.4], [-16, 1.4], [0, 1.4], [16, 1.4], [32, 1.4], [-41, 6.4], [-8, 6.4], [24, 6.4]].flatMap(([x, y], i) => sGold(x, y, x + ((i % 3) - 1) * 2.4, 2.7 + (i % 4) * 0.15))) +
      [-32, -16, 0, 16, 32].map((x) => `<circle cx="${x}" cy="1.4" r="2.4" fill="${INK}"/>`).join(""),
  }),
  tape: () => ({
    back: rect(-42, -17, 92, 14, 2, `fill="none" stroke="${INK}" ${SW} stroke-dasharray="5 4"`) + fillGroup(INK, [-40, -24, -8, 8, 24, 40].flatMap((x, i) => sOwn(x, 0, 2.4 + (i / 5) * 0.6))),
    front: rect(-48, -9, 92, 20, 2, `fill="${PAPER}" stroke="${INK}" ${SW}`) + L("M-42 -3.5H38M-42 1H38M-42 5.5H38", INK, 2.2) + fillGroup(GOLD, [-42, -30, -18, -6, 6, 18, 30, 40].flatMap((x, i) => sGold(x, 12.6, x + ((i % 3) - 1) * 2, 2.6 + (i / 7) * 0.6))),
  }),
  keratin: () => {
    const drop = (x) => `M${x} -26c2.6 8 9 23 9 41a9 9 0 0 1-18 0c0-18 6.4-33 9-41z`; // Tropfen 18 × 50
    return {
      back: fillGroup(INK, [-20, 20].flatMap((x) => [-1, 0, 1].flatMap((k) => sStrand([[x + k * 11, sScalp(x + k * 11) + 0.8], [x + k * 4, -31], [x + k * 0.6, -24]], 2.5 + (x > 0 ? 0.4 : 0))))),
      front: [-20, 20].map((x) => P(drop(x), `fill="${PAPER}" stroke="${INK}" ${SW}`)).join("") + fillGroup(GOLD, [-20, 20].flatMap((x) => [-1.5, -0.5, 0.5, 1.5].flatMap((k, i) => sGold(x + k * 3.6, 24.4 - Math.abs(k) * 0.8, x + k * 7, 2.6 + i * 0.2)))),
    };
  },
};

function detail(id) {
  const m = { x: 70, y: 70 };
  const fix = SEAL_FIX[id]();
  const scalp = L(smooth(Array.from({ length: 9 }, (_, k) => -62 + (124 * k) / 8).map((x) => [x, sScalp(x)])), INK, 2.2);
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 140" width="280" height="280">`,
    `<defs><clipPath id="m"><circle cx="0" cy="0" r="58"/></clipPath></defs>`,
    `<circle cx="${m.x}" cy="${m.y}" r="64" fill="${PAPER}"/>`,
    // kein innerer Tuschering: bei 2.2 (Mindeststärke im Siegel) wirkt der Rand zu schwer; Papierrand statt Linie
    `<g transform="translate(${m.x} ${m.y})"><g clip-path="url(#m)">${scalp}${fix.back}${fix.front}</g></g>`,
    `<circle cx="${m.x}" cy="${m.y}" r="64" fill="none" stroke="${GOLD}" stroke-width="3.2"/>`,
    `</svg>`,
  ].join("");
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  mkdirSync(OUT, { recursive: true });
  for (const id of METHODS) {
    writeFileSync(join(OUT, `technik-${id}.svg`), plate(id));
    writeFileSync(join(OUT, `technik-${id}-detail.svg`), detail(id));
  }
  console.log(`${METHODS.length * 2} Tafeln nach ${OUT}`);
}
