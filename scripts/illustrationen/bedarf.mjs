/**
 * Zeichnungen für die Startseite, Abschnitt „Wonach suchen Sie?“ (HairZoneCompass): vier Büsten im Profil,
 * Blick nach rechts, in derselben Strichsprache wie die Technik-Tafeln (Federregeln in
 * docs/arbeitsnotizen/design-2026-11-30/00-leitlinie.md).
 *
 * Tusche = Kopf und eigenes Haar, Gold = das Stück. Jede Linie ist ein gefülltes Band, das anschwillt und spitz
 * ausläuft; Tiefe nur durch Strichstärke und Schraffur, Licht von links oben (Lichtlücke auf der Kuppel).
 * Keine Verläufe, keine Masken, keine Deckkraft, keine Flächen außer Papier, keine Schrift.
 *
 * Ausgabe: public/assets/illustrations/bedarf-<id>.svg (viewBox 360 × 360, Hintergrund durchsichtig).
 * Fester Zufalls-Startwert: jeder Lauf erzeugt dieselben Dateien.
 *
 * Aufruf: node scripts/illustrationen/bedarf.mjs
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const OUT = join(dirname(fileURLToPath(import.meta.url)), "../../public/assets/illustrations");
export const NEEDS = ["topper", "peruecken", "pony", "maenner"];

/* ---------- Werkzeuge: rng, smooth, sample, line, swell kopiert aus technik.mjs (Stand 88b3ac0, Z. 23–105) ---------- */

/** Mulberry32: kleiner Zufallsgenerator mit Startwert */
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const seedOf = (text) => [...text].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) | 0, 7);
const q = (v) => Math.round(v * 10) / 10;
const n = (v) => String(q(v));
const num = (v) => String(q(v)).replace(/^0\./, ".").replace(/^-0\./, "-.");
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const smoothstep = (a, b, v) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/** Zahlen knapp aneinanderreihen: vor „-“ und vor „.5“ nach einer Dezimalzahl braucht es kein Leerzeichen */
const nums = (list) => list.reduce((s, v, i) => s + (i === 0 || v[0] === "-" || (v[0] === "." && list[i - 1].includes(".")) ? "" : " ") + v, "");

/**
 * Glatter Pfad durch Punkte (Catmull-Rom → kubische Bézier), relativ notiert, ohne aufsummierte Rundungsfehler.
 * Ergänzt gegenüber technik.mjs: Ab dem zweiten Abschnitt „s“, denn bei Catmull-Rom ist der erste Kontrollpunkt
 * immer das Spiegelbild des vorigen (gleiche Form, ein Drittel weniger Zahlen).
 */
function smooth(points, move = true) {
  let cur = [q(points[0][0]), q(points[0][1])];
  let d = `${move ? "M" : ""}${nums([num(cur[0]), num(cur[1])])}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] ?? p2;
    const abs = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]].map(q);
    const rel = abs.map((v, j) => num(v - cur[j % 2]));
    d += i === 0 ? `c${nums(rel)}` : `${i === 1 ? "s" : rel[2][0] === "-" ? "" : " "}${nums(rel.slice(2))}`;
    cur = [abs[4], abs[5]];
  }
  return d;
}

/** Catmull-Rom-Kurve abtasten */
function sample(pts, per = 3) {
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

/** Anschwellen und spitz Auslaufen (Kupferstich-Taille) */
const swell = (t, a = 0.1, b = 0.22) => smoothstep(0, a, t) * smoothstep(1, 1 - b, t);

/* ---------- Ergänzungen für die Büsten ---------- */

/** Punktfolge in gleichmäßigen Bogenlängen-Schritten abtasten (für die Breite entlang der Länge) */
function dense(pts, step = 0.8) {
  const c = sample(pts, 12);
  const out = [c[0]];
  let acc = 0;
  for (let i = 1; i < c.length; i++) {
    const d = Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1]);
    acc += d;
    if (acc >= step || i === c.length - 1) {
      out.push(c[i]);
      acc = 0;
    }
  }
  return out;
}
/** Douglas-Peucker: gerade Stücke brauchen keine Stützpunkte (kleinere Dateien, gleiche Form) */
function simplify(pts, eps = 0.1) {
  if (pts.length < 3) return pts;
  const [a, b] = [pts[0], pts[pts.length - 1]];
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const len = Math.hypot(dx, dy) || 1;
  let best = 0;
  let at = 0;
  for (let i = 1; i < pts.length - 1; i++) {
    const d = Math.abs((pts[i][0] - a[0]) * dy - (pts[i][1] - a[1]) * dx) / len;
    if (d > best) {
      best = d;
      at = i;
    }
  }
  if (best <= eps) return [a, b];
  return [...simplify(pts.slice(0, at + 1), eps).slice(0, -1), ...simplify(pts.slice(at), eps)];
}
/** Douglas-Peucker als Liste der behaltenen Stellen */
function keepIdx(pts, eps, from = 0, to = pts.length - 1, out = new Set([from, to])) {
  const [a, b] = [pts[from], pts[to]];
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const len = Math.hypot(dx, dy) || 1;
  let best = 0;
  let at = -1;
  for (let i = from + 1; i < to; i++) {
    const d = Math.abs((pts[i][0] - a[0]) * dy - (pts[i][1] - a[1]) * dx) / len;
    if (d > best) {
      best = d;
      at = i;
    }
  }
  if (best > eps) {
    out.add(at);
    keepIdx(pts, eps, from, at, out);
    keepIdx(pts, eps, at, to, out);
  }
  return out;
}

/**
 * Federstrich (ersetzt `line` aus technik.mjs): Breite max, schwillt auf den ersten `a` der Länge an und läuft auf
 * den letzten `b` spitz aus (Federregeln: a 6–12 %, b 20–30 %). Breite nach Bogenlänge. Stützpunkte nur dort, wo
 * die Mittellinie sich biegt oder die Breite sich ändert; beide Ränder liegen exakt im Abstand der halben Breite.
 * Gibt einen Teilpfad zurück (immer im Uhrzeigersinn, damit sich gekreuzte Striche im selben Pfad nicht auslöschen).
 */
function pen(pts, max, a0 = 0.09, b0 = 0.25) {
  const a = clamp(a0, 0.06, 0.12);
  const b = clamp(b0, 0.2, 0.3);
  const c = dense(pts, 0.6);
  const s = [0];
  for (let i = 1; i < c.length; i++) s.push(s[i - 1] + Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1]));
  const total = s[s.length - 1] || 1;
  const at = (len) => {
    let i = 0;
    while (i < s.length - 1 && s[i] < len) i++;
    return i;
  };
  const fr = total < 14 ? [0, 0.35, 0.7, 1] : [0, a * 0.5, a, 1 - b, 1 - b * 0.55, 1 - b * 0.2, 1];
  const set = keepIdx(c, 0.75);
  for (const f of fr) set.add(at(f * total));
  const sorted = [...set].sort((x, y) => x - y);
  const idx = [sorted[0]];
  for (const i of sorted.slice(1)) {
    const prev = idx[idx.length - 1];
    const k = Math.ceil((s[i] - s[prev]) / 28);
    for (let j = 1; j < k; j++) idx.push(at(s[prev] + ((s[i] - s[prev]) * j) / k));
    if (s[i] - s[idx[idx.length - 1]] > 1.1 || i === c.length - 1) idx.push(i);
  }
  const L = [];
  const R = [];
  for (const i of idx) {
    const p = c[Math.max(0, i - 2)];
    const r = c[Math.min(c.length - 1, i + 2)];
    let dx = r[0] - p[0];
    let dy = r[1] - p[1];
    const len = Math.hypot(dx, dy) || 1;
    dx /= len;
    dy /= len;
    const w = (max * swell(s[i] / total, a, b) + 0.06) / 2;
    L.push([c[i][0] - dy * w, c[i][1] + dx * w]);
    R.push([c[i][0] + dy * w, c[i][1] - dx * w]);
  }
  const ring = [...L, ...[...R].reverse()];
  const area = ring.reduce((sum, p, i) => sum + p[0] * ring[(i + 1) % ring.length][1] - ring[(i + 1) % ring.length][0] * p[1], 0);
  const [A, B] = area >= 0 ? [L, R] : [R, L];
  return `${smooth(A)}L${smooth([...B].reverse(), false)}Z`;
}

/** Kurzer Strich (3–6 Einheiten): Linse aus zwei Bögen, dick nahe dem Anfang, spitz an beiden Enden */
function dash(p0, p1, w, bend = 0) {
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const len = Math.hypot(dx, dy) || 1;
  const [nx, ny] = [dy / len, -dx / len];
  const k = [p0[0] + dx * 0.4, p0[1] + dy * 0.4];
  const c1 = [k[0] + nx * (w + bend), k[1] + ny * (w + bend)];
  const c2 = [k[0] - nx * (w - bend), k[1] - ny * (w - bend)];
  const s = [q(p0[0]), q(p0[1])];
  const e = [q(p1[0]), q(p1[1])];
  const rel = (p, o) => [num(q(p[0]) - o[0]), num(q(p[1]) - o[1])];
  return `M${nums([num(s[0]), num(s[1])])}q${nums([...rel(c1, s), ...rel(e, s)])}q${nums([...rel(c2, e), ...rel(s, e)])}Z`;
}

/* ---------- Farben und Maße ---------- */
const INK = "#2b2119";
const GOLD = "#94701f";
const PAPER = "#fffdf8";
const rad = (deg) => (deg * Math.PI) / 180;

/** Schädel im Profil: Ellipse, Mitte C */
const C = [150, 120];
const SK = { rx: 76, ry: 70 };
const ell = (phi, dr = 0, sx = 0, sy = 0) => [C[0] + sx + (SK.rx + dr) * Math.cos(rad(phi)), C[1] + sy - (SK.ry + dr) * Math.sin(rad(phi))];

/* ---------- Gesicht ---------- */

/** Dame: Stirn, Nase, Lippen, Kinn (Profil rechts, Schattenseite) */
const LADY = {
  brow: [
    [217, 85],
    [225, 96],
    [229.5, 111],
    [231.5, 124],
    [231.5, 133],
    [228.8, 141.5],
    [232.6, 152],
    [238.6, 162.5],
    [245, 172],
    [249.6, 178.6],
    [249.4, 184.2],
    [245, 187.4],
    [239, 188.6],
    [234.5, 190],
  ],
  lips: [
    [235.2, 192.5],
    [236.2, 198],
    [240.4, 203.2],
    [238.4, 206.6],
    [234, 207.8],
  ],
  chin: [
    [235.8, 209.4],
    [238.8, 214.2],
    [236, 219.4],
    [230.6, 223],
    [230.6, 228.6],
    [233, 235],
    [230.6, 241.2],
    [224, 245.2],
    [213, 247.4],
    [205, 249.4],
  ],
  mouth: [
    [235.4, 207.4],
    [231.5, 208.3],
    [228.6, 208.2],
  ],
  eyebrow: [
    [210, 136.5],
    [216, 133],
    [222.5, 132.2],
    [227.4, 133.8],
  ],
  lid: [
    [217.8, 147.4],
    [221.8, 149.6],
    [225.6, 149.4],
    [227.8, 147.6],
  ],
  jaw: [
    [160.6, 203],
    [162.4, 216],
    [168, 227.5],
    [180, 236.5],
    [196, 242.6],
    [210, 246.4],
  ],
  neckFront: [
    [208, 248.8],
    [199.6, 253.2],
    [194.6, 264],
    [191.6, 280],
    [190.4, 295],
    [192.6, 308],
    [199, 320],
    [207, 332],
  ],
  neckBack: [
    [118, 228],
    [116.6, 250],
    [113.4, 270],
    [106, 286],
    [90, 299],
    [66, 312],
    [44, 324],
    [33, 332],
  ],
  ear: {
    helix: [
      [161.5, 150.5],
      [156.5, 144.2],
      [148.5, 142.6],
      [141.6, 147.2],
      [138.6, 157],
      [139.2, 169],
      [142.4, 180],
      [147, 189],
      [152.6, 195],
      [158, 195.4],
    ],
    inner: [
      [155.6, 153],
      [149.6, 154.6],
      [146.6, 162],
      [148, 172.6],
      [153.4, 178.4],
    ],
  },
};

/** Herr: kräftigere Braue, gerade Nase, kantiger Kiefer, kräftigerer Hals */
const SIR = {
  brow: [
    [219, 80],
    [226, 92],
    [230.4, 107],
    [233.8, 121],
    [235.6, 131],
    [232.4, 140.6],
    [235.8, 151.6],
    [242, 163.4],
    [248.6, 174],
    [252.6, 180.6],
    [251.8, 186.4],
    [246.4, 189.6],
    [240, 190.6],
    [235.6, 192],
  ],
  lips: [
    [236.4, 194.6],
    [237.4, 200.4],
    [239.4, 205.4],
    [236.4, 208],
    [233.6, 208.6],
  ],
  chin: [
    [235.4, 210.6],
    [237.2, 215.6],
    [234.6, 220.6],
    [230.4, 224.4],
    [232.4, 231],
    [236, 238.6],
    [234.6, 245],
    [227, 249.4],
    [214, 250.6],
    [207, 252],
  ],
  mouth: [
    [234.6, 208.2],
    [230.4, 209.4],
    [227.2, 209.2],
  ],
  eyebrow: [
    [208.6, 135.6],
    [215.6, 131],
    [223, 130],
    [229.6, 131.6],
  ],
  lid: [
    [218.6, 147.6],
    [222.8, 149.6],
    [226.6, 149.2],
    [228.6, 147.4],
  ],
  jaw: [
    [160, 196],
    [161, 210],
    [163.6, 223],
    [170, 231.6],
    [186, 239.6],
    [204, 245.6],
    [216, 248.6],
  ],
  neckFront: [
    [210, 251.2],
    [202.4, 256.4],
    [200.2, 266],
    [200.8, 274],
    [198.8, 286],
    [197.4, 300],
    [200.4, 316],
    [208, 332],
  ],
  neckBack: [
    [114, 222],
    [113, 246],
    [110, 268],
    [100, 284],
    [80, 297],
    [56, 310],
    [36, 322],
    [26, 332],
  ],
  ear: {
    helix: [
      [161, 148],
      [155.6, 141.6],
      [147.4, 140.6],
      [140.6, 145.6],
      [137.6, 156],
      [138.2, 168],
      [141.4, 180],
      [146, 189],
      [151.6, 194.6],
      [157, 194.8],
    ],
    inner: [
      [154.6, 151],
      [148.6, 152.6],
      [145.6, 160],
      [147, 171],
      [152.4, 177],
    ],
  },
};

/** Abschluss der Rückenlinie: vier kurze Schraffurstriche innen an der Linie (45°, nach rechts fallend, Abstand ≈ 2.7) */
function closing(line) {
  const c = dense(line, 0.5);
  const s = [0];
  for (let i = 1; i < c.length; i++) s.push(s[i - 1] + Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1]));
  const total = s[s.length - 1];
  return [0, 1, 2, 3].map((k) => {
    const i = s.findIndex((v) => v >= total - 26 + k * 2.75);
    const [x, y] = c[i];
    return pen([[x + 2.5, y + 0.5], [x + 5.5, y + 3.5], [x + 8.5, y + 6.5]], 0.55, 0.15, 0.3);
  });
}

/** Kopf: Profil in Tusche, Gesichtsseite kräftig (Schattenseite), Brauenbogen, Lid, Ohr, Hals, Abschluss der Büste */
function face(F, { heavy = 2.6, ear = true, back = null, browFrom = 0, man = false } = {}) {
  const out = [];
  out.push(pen(F.brow.filter(([, y]) => y >= browFrom), heavy, 0.1, 0.22));
  out.push(pen(F.lips, heavy * 0.86, 0.15, 0.3));
  out.push(pen(F.chin, heavy, 0.08, 0.28));
  out.push(pen(F.mouth, 1.0, 0.12, 0.6));
  out.push(pen(F.eyebrow, man ? 1.5 : 1.05, 0.25, 0.45));
  out.push(pen(F.lid, 1.1, 0.2, 0.3));
  out.push(pen(F.jaw, man ? 1.9 : 1.6, 0.25, 0.3));
  out.push(pen(F.neckFront, man ? 2.6 : 2.4, 0.08, 0.3));
  // Rücken: beim Herrn der ganze Nacken; bei der Dame setzt die Linie unter den Haarspitzen an und läuft zur Schulter aus
  out.push(pen(back ?? F.neckBack, 1.8, 0.1, 0.3));
  if (back) out.push(...closing(back));
  if (ear) {
    out.push(pen(F.ear.helix, 1.1, 0.1, 0.25));
    out.push(pen(F.ear.inner, 0.95, 0.2, 0.3));
  }
  // Schatten unter dem Kiefer: kurze Schraffur, 45° nach rechts fallend, Abstand ≈ 2.6
  for (let k = 0; k < 5; k++) {
    const x = 175 + k * 5.6;
    const y = 238.6 + k * 2.3 + (man ? 2 : 0);
    out.push(pen([[x, y + 3], [x + 3, y + 6], [x + 6.4 - k * 0.5, y + 9.4 - k * 0.5]], 0.5, 0.15, 0.3));
  }
  // Abschluss der Büste: vier kurze Schraffurstriche an der Brustlinie (45°, nach rechts fallend)
  const end = F.neckFront[F.neckFront.length - 3];
  for (let k = 0; k < 4; k++) {
    const x = end[0] - 11 + k;
    const y = end[1] - 6 + k * 5;
    out.push(pen([[x, y], [x + 3, y + 3], [x + 6, y + 6]], 0.55, 0.15, 0.3));
  }
  return out.join("");
}

/** Gepunktete Tuschelinie (Punkte Radius 0.8, Abstand 3.2); Punkte, die unter dem Stück lägen, entfallen (`keep`) */
function dots(pts, keep = () => true) {
  const c = dense(pts, 0.4);
  const out = [c[0]];
  let acc = 0;
  for (let i = 1; i < c.length; i++) {
    acc += Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1]);
    if (acc >= 3.2) {
      out.push(c[i]);
      acc = 0;
    }
  }
  const d = out.filter(keep).map(([x, y]) => `M${nums([num(x), num(y)])}h0`).join("");
  return `<path d="${d}" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>`;
}

/** Hinweislinie in Gold von der Mitte des Stücks zum rechten Rand, Endpunkt bei x = 322 */
function leader(from, toY) {
  const to = [322, toY];
  return `<path d="M${n(from[0])} ${n(from[1])}L${n(to[0])} ${n(to[1])}" stroke="${PAPER}" stroke-width="3.4"/><path d="M${n(from[0])} ${n(from[1])}L${n(to[0])} ${n(to[1])}" stroke="${GOLD}" stroke-width="1.1"/><circle cx="${n(from[0])}" cy="${n(from[1])}" r="2.3" fill="${PAPER}" stroke="${GOLD}" stroke-width="1.1"/><circle cx="${n(to[0])}" cy="${n(to[1])}" r="2.3" fill="${GOLD}"/>`;
}

const svg = (body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 360" width="720" height="720">${body}</svg>`;
/** Alle Striche einer Farbe als ein Pfad (gleicher Drehsinn, keine Löcher an Kreuzungen) */
const group = (color, parts) => `<path fill="${color}" d="${parts.join("")}"/>`;

/* ---------- Haar: Strähnenfamilien aus Leitlinien ---------- */

/** Punktfolge auf `count` Punkte gleicher Bogenlänge bringen */
function resample(pts, count = 26) {
  const c = dense(pts, 0.6);
  const s = [0];
  for (let i = 1; i < c.length; i++) s.push(s[i - 1] + Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1]));
  const total = s[s.length - 1];
  const out = [];
  let j = 0;
  for (let k = 0; k < count; k++) {
    const target = (total * k) / (count - 1);
    while (j < s.length - 2 && s[j + 1] < target) j++;
    const f = (target - s[j]) / (s[j + 1] - s[j] || 1);
    out.push([lerp(c[j][0], c[j + 1][0], f), lerp(c[j][1], c[j + 1][1], f)]);
  }
  return out;
}

/** Strähnenfamilie: Strähne u (0 … Zahl der Leitlinien − 1) liegt zwischen zwei benachbarten Leitlinien */
function family(guides) {
  const G = guides.map((g) => resample(g));
  return (u) => {
    const k = Math.min(G.length - 2, Math.max(0, Math.floor(u)));
    const f = clamp(u - k);
    return G[k].map((p, i) => [lerp(p[0], G[k + 1][i][0], f), lerp(p[1], G[k + 1][i][1], f)]);
  };
}

/** Teil einer Strähne bis zum Anteil `f` ihrer Länge */
function upto(pts, f) {
  const c = dense(pts, 1.2);
  const s = [0];
  for (let i = 1; i < c.length; i++) s.push(s[i - 1] + Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1]));
  const end = f * s[s.length - 1];
  return simplify(c.filter((_, i) => s[i] <= end), 0.15);
}

/**
 * Längen ordnen: Alle Strähnen einer Zeichnung bekommen dieselbe Verformung, damit sie nebeneinander fließen und
 * sich nie kreuzen. (1) Locken: Zur Spitze hin läuft jede Strähne auf die Mittellinie ihrer Locke zu (Gewicht < 1,
 * die Reihenfolge bleibt erhalten); außen kürzer, in der Mitte am längsten, so endet jede Locke in einer Spitze.
 * (2) Ein ruhiger Schwung nach hinten, abhängig nur von der Höhe, also für alle Strähnen gleich.
 * Gibt zu u die Punkte und den Anteil der Länge zurück, bei dem die Strähne endet.
 */
function locks(fam, centers, { bow = 3, from = 170, to = 300, pull = 0.45, taper = 0.18 } = {}) {
  const spread = centers.map((c, i) => Math.min(c - (centers[i - 1] ?? c - 1.2), (centers[i + 1] ?? c + 1.2) - c) / 2);
  const shift = ([x, y]) => [x - bow * Math.sin(Math.PI * smoothstep(from, to, y)), y];
  const strand = (u) => {
    const k = centers.reduce((best, c, i) => (Math.abs(c - u) < Math.abs(centers[best] - u) ? i : best), 0);
    const own = fam(u);
    const core = fam(centers[k]);
    const pts = own.map((p, i) => {
      const w = pull * smoothstep(0.5, 1, i / (own.length - 1));
      return shift([lerp(p[0], core[i][0], w), lerp(p[1], core[i][1], w)]);
    });
    return { len: 1 - taper * Math.min(1, Math.abs(u - centers[k]) / spread[k]) ** 1.3, pts };
  };
  // Konturen (Außenkante, Kante hinter dem Ohr) schwingen mit, laufen aber nicht in eine Locke
  strand.edge = (u) => ({ len: 1, pts: fam(u).map(shift) });
  return strand;
}

/** Lichtlücke auf der Kuppel (links oben) */
const lit = ([x, y]) => {
  const dx = (x - C[0]) / (SK.rx + 6);
  const dy = (C[1] - y) / (SK.ry + 6);
  const r = Math.hypot(dx, dy);
  const ang = (Math.atan2(dy, dx) * 180) / Math.PI;
  return ang > 116 && ang < 146 && r > 0.62 && r < 0.86;
};

/**
 * Strich in Läufe teilen: gezeichnet wird nur, wo `keep` gilt und keine Lichtlücke ist; jeder Lauf schwillt an und
 * läuft spitz aus. Der Lauf oberhalb der Lichtlücke wird feiner.
 */
function runs(pts, keep, max, a = 0.08, b = 0.26) {
  if (!pts || pts.length < 2) return "";
  const parts = [];
  let run = [];
  let litBreak = false;
  for (const p of dense(pts, 1.2)) {
    if (keep(p) && !lit(p)) run.push(p);
    else {
      if (run.length > 6) parts.push({ litBreak: lit(p), run });
      run = [];
      litBreak ||= lit(p);
    }
  }
  if (run.length > 6) parts.push({ litBreak: false, run });
  return parts.map((r, i) => pen(simplify(r.run, 0.2), i === 0 && r.litBreak && parts.length > 1 ? max * 0.7 : max, a, b)).join("");
}

/**
 * Aussparen: Abstandsprüfung zu Strichen, die obenauf liegen (Gold über Tusche, Ohr vor dem Haar).
 * lines: [{ pts, r }], r höchstens 4. Gibt eine Prüfung zurück, die für freie Punkte wahr ist.
 */
function clear(lines) {
  const cell = 4;
  const grid = new Map();
  for (const { pts, r } of lines) {
    for (const p of dense(pts, 0.8)) {
      const key = `${Math.floor(p[0] / cell)},${Math.floor(p[1] / cell)}`;
      if (!grid.has(key)) grid.set(key, []);
      grid.get(key).push([p[0], p[1], r]);
    }
  }
  return ([x, y]) => {
    const cx = Math.floor(x / cell);
    const cy = Math.floor(y / cell);
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const [gx, gy, r] of grid.get(`${cx + i},${cy + j}`) ?? []) if (Math.hypot(x - gx, y - gy) < r) return false;
    return true;
  };
}

/** Das Ohr liegt vor dem Haar: Haar innerhalb der Ohrmuschel und dicht an ihrem Rand wird ausgespart */
function earClear(F) {
  const shell = [...F.ear.helix, [162.5, 194], [163, 152]];
  const rim = clear([{ pts: F.ear.helix, r: 2.4 }]);
  return (p) => !inside(p, shell) && rim(p);
}

/** Kurve als Funktion y(x) (für Basisränder) */
function curveY(pts) {
  const c = dense(pts, 1);
  return (x) => {
    for (let i = 1; i < c.length; i++) {
      const [a, b] = [c[i - 1], c[i]];
      if ((x - a[0]) * (x - b[0]) <= 0 && a[0] !== b[0]) return lerp(a[1], b[1], (x - a[0]) / (b[0] - a[0]));
    }
    return null;
  };
}

/** Punkt in Vieleck */
function inside([x, y], poly) {
  let hit = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
}

/** Leitlinien für langes Haar, das hinter dem Ohr fällt (Spitzen bei `tip`, Volumen `vol` über dem Schädel) */
function longGuides(tip = 294, vol = 6) {
  const stretch = (pts) => pts.map(([x, y]) => [x, y > 232 ? 232 + ((y - 232) * (tip - 232)) / 62 : y]);
  return [
    // vor dem Ohr an der Schläfe, über das Ohr nach hinten
    [[188, 134], [174, 137], [160, 139], [146, 145], [137, 158], [133, 182], [133, 214], [136, 248], [140, 276], [144, 294]],
    // Stirnansatz
    [[219, 84], [205, 89], [186, 99], [166, 111], [149, 124], [135, 143], [127, 172], [125, 207], [127, 243], [131, 273], [135, 295]],
    // vorderer Oberkopf
    [ell(64, vol), [166, 57], [144, 66], [124, 85], [110, 113], [104, 148], [103, 185], [105, 222], [109, 255], [114, 280], [118, 297]],
    // Wirbel
    [ell(112, vol), [104, 57], [89, 73], [79, 97], [75, 127], [75, 160], [77, 196], [81, 231], [87, 261], [94, 284], [101, 296]],
    // Hinterkopf
    [ell(158, vol), [70, 106], [68, 128], [67, 152], [68, 177], [70, 203], [73, 229], [78, 254], [84, 274], [90, 288], [96, 296]],
  ].map(stretch);
}

/* ---------- Die vier Zeichnungen ---------- */

/** Anfang einer Strähne, solange `ok` gilt */
function prefix(pts, ok) {
  const c = dense(pts, 1.2);
  const i = c.findIndex((p) => !ok(p));
  return simplify(i < 0 ? c : c.slice(0, i), 0.15);
}
/** Ende einer Strähne ab dem ersten Punkt, für den `ok` gilt */
function suffix(pts, ok) {
  const c = dense(pts, 1.2);
  const i = c.findIndex(ok);
  return i < 0 ? null : simplify(c.slice(i), 0.15);
}
const tipOf = ({ len, pts }) => upto(pts, len);

/** Dame mit Topper: eigenes Haar schulterlang hinter dem Ohr, das Stück vom vorderen Oberkopf bis zum Wirbel */
function topper(rand) {
  const ink = [];
  const gold = [];
  const hair = locks(family(longGuides(300)), [0.45, 1.5, 2.55, 3.55], { taper: 0.12, to: 306 });
  const rimPts = [ell(44, -2), [190, 84], [165, 91], [138, 90], [116, 82], ell(132, -3)];
  const rimY = curveY(rimPts);
  const underPiece = ([x, y]) => x > 101 && x < 206 && y < (rimY(x) ?? -1);
  const ear = earClear(LADY);

  // Das Stück (Gold) liegt obenauf: Kontur über den Scheitel, 13 Strähnen fallen in die Längen bis Kinnhöhe
  const lines = [{ max: 1.9, pts: [ell(48, 8.5), ell(68, 9.5), ell(90, 9.5), ell(110, 9), ell(127, 8)] }];
  const pieceU = Array.from({ length: 13 }, (_, j) => lerp(1.32, 3.25, (j + 0.5) / 13));
  const endY = pieceU.map(() => 238 + rand() * 12);
  pieceU.forEach((u, j) => lines.push({ max: 1.25 + rand() * 0.6, pts: prefix(hair(u).pts, ([, y]) => y < endY[j]) }));
  for (const l of lines) gold.push(pen(l.pts, l.max, 0.06, 0.28));
  const free = clear(lines.map((l) => ({ pts: l.pts, r: l.max / 2 + 1.4 })));
  const near = clear(lines.map((l) => ({ pts: l.pts, r: l.max / 2 + 0.85 })));

  // Konturen des eigenen Haars: Stirnansatz, Hinterkopf (Licht), hinter dem Ohr (Schatten)
  ink.push(runs([[217.4, 87], [215, 77], [209.5, 68], [202, 61.5]], free, 2, 0.1, 0.3));
  ink.push(runs([ell(126, 7), ell(144, 6.5), ...hair.edge(4).pts], free, 1.8, 0.06, 0.25));
  ink.push(runs(suffix(hair.edge(0).pts, ([, y]) => y > 152), ear, 2.4, 0.1, 0.25));

  // eigene Strähnen (17): vor dem Stück und dahinter ganz; unter dem Stück verdeckt, sie treten erst unter seinen
  // Spitzen hervor und fallen bis zur Schulter (das Stück liegt obenauf, darunter wird ausgespart)
  const front = [0.2, 0.5, 0.8, 1.1];
  const behind = [3.35, 3.5, 3.65, 3.8];
  for (const u of [...front, ...behind]) ink.push(runs(tipOf(hair(u)), (p) => !underPiece(p) && free(p) && ear(p), 0.95 + 0.45 * (u / 4) + rand() * 0.1));
  for (let i = 0; i < 9; i++) {
    const u = lerp(pieceU[0], pieceU[12], (i + 0.5) / 9);
    const j = Math.min(11, pieceU.findIndex((v) => v > u) - 1);
    const emerge = Math.min(endY[j], endY[j + 1]) - 16;
    ink.push(runs(tipOf(hair(u)), (p) => p[1] > emerge && near(p), 0.95 + 0.4 * (u / 4) + rand() * 0.08));
  }

  const rim = dots(rimPts, free);
  const bust = face(LADY, { back: [[100, 297], [89, 303], [77, 310.4], [65, 318.6], [55, 326.6], [49, 332]] });
  return svg(`${group(INK, [bust])}${group(INK, ink)}${rim}${group(GOLD, gold)}${leader([158, 69], 54)}`);
}

/** Dame mit Perücke: kein eigenes Haar sichtbar, das Stück deckt den ganzen Kopf bis über die Schulter */
function peruecken(rand) {
  const gold = [];
  const squeeze = (pts) => pts.map(([x, y]) => [x, y > 232 ? 232 + (y - 232) * 0.87 : y]);
  const guides = [
    [[190, 128], [176, 134], [160, 138], [146, 146], [137, 162], [134, 190], [136, 225], [142, 260], [150, 292], [160, 318], [167, 332]],
    [[219, 84], [204, 88], [184, 98], [164, 110], [146, 124], [132, 144], [124, 175], [122, 210], [126, 250], [134, 285], [142, 312], [148, 330]],
    [ell(64, 10), [166, 51], [142, 60], [120, 80], [104, 108], [96, 144], [94, 185], [96, 225], [100, 262], [106, 296], [112, 324]],
    [ell(112, 11), [100, 53], [84, 71], [72, 98], [66, 130], [64, 165], [65, 205], [68, 245], [74, 282], [82, 310], [90, 330]],
    [ell(158, 11), [64, 106], [60, 128], [58, 155], [58, 185], [60, 220], [63, 255], [68, 288], [76, 314], [84, 332]],
  ].map(squeeze);
  const centers = [0.4, 1.2, 2.0, 2.85, 3.65];
  const hair = locks(family(guides), centers, { bow: 3.5, to: 320 });
  const ear = earClear(LADY);
  // hintere Außenkontur der Frisur in Gold 2.2 (folgt der äußersten Strähne), vorn hinter dem Ohr ebenso
  gold.push(runs([[217, 85], [215, 72], [207, 60], ell(64, 11), ell(90, 12), ell(112, 12), ell(135, 12), ...hair.edge(4).pts], () => true, 2.2, 0.05, 0.22));
  gold.push(runs(suffix(hair.edge(0).pts, ([, y]) => y > 152), ear, 2.2, 0.1, 0.25));
  // 25 Strähnen in fünf Locken, nebeneinander, jede Locke endet in einer Spitze
  const lines = [];
  for (const c of centers) {
    for (let j = 0; j < 5; j++) {
      const u = c + (j - 2) * 0.16;
      const pts = tipOf(hair(u));
      lines.push({ pts, r: 2.2 });
      gold.push(runs(pts, ear, 1.25 + rand() * 0.55 + (u > 2.5 ? 0.1 : 0), 0.06, 0.26));
    }
  }
  const free = clear(lines);
  const hairline = dots([[218.6, 87], [212, 98], [205, 108], [198, 118], [191.5, 127]], free);
  const nape = dots([[146, 200], [137, 208], [128, 214], [120, 219]], free);
  const bust = face(LADY, { back: [[77, 305.6], [68, 312], [58, 319.4], [49, 326.4], [42, 332]] });
  return svg(`${group(INK, [bust])}${hairline}${nape}${group(GOLD, gold)}${leader([172, 64], 54)}`);
}

/** Dame mit Pony: eigenes Haar lang nach hinten, das Stück als Pony vom kleinen Basisoval bis zur Braue */
function pony(rand) {
  const ink = [];
  const gold = [];
  const hair = locks(family(longGuides(306, 7)), [0.45, 1.5, 2.55, 3.55], { to: 312 });
  const ear = earClear(LADY);
  // wo der Pony vor Stirn und Schläfe hängt, ist eigenes Haar verdeckt
  const fringeZone = ([x, y]) => (x > 203 && y > 70 && y < 140) || (x > 190 && y > 96 && y < 168);
  // Das Stück: Pony vom Basisoval nach vorn bis Brauenhöhe, seitlich als Vorhang bis zum Wangenknochen
  const fringe = family([
    [[200, 57], [215, 63], [227, 75], [233.6, 91], [236, 107], [235, 120], [231, 130]],
    [[196, 61], [209, 68], [219, 81], [225, 97], [227, 112], [226, 123], [223, 131]],
    [[192, 65], [203, 74], [212, 89], [216.4, 106], [217.4, 121], [216, 135], [212.6, 149]],
    [[187, 69], [197, 80], [205, 97], [208.6, 116], [209.4, 134], [208, 151], [204.6, 165]],
  ]);
  const lines = [{ max: 2, pts: [[197, 55.6], [214, 61.4], [228, 74], [236, 91], [238.6, 108], [237.4, 121], [233.4, 131]] }];
  const mainU = Array.from({ length: 10 }, (_, i) => lerp(0.05, 3, (i + 0.5) / 10));
  for (const u of mainU) lines.push({ max: 1.4 + rand() * 0.45, pts: upto(fringe(u), 0.93 + rand() * 0.07) });
  // drei feine Linien genau zwischen den Hauptsträhnen
  for (const i of [1, 4, 7]) lines.push({ max: 1.2, pts: fringe((mainU[i] + mainU[i + 1]) / 2).slice(3, -3) });
  for (const l of lines) gold.push(pen(l.pts, l.max, 0.07, 0.3));
  const free = clear(lines.map((l) => ({ pts: l.pts, r: l.max / 2 + 1.4 })));
  const keep = (p) => !fringeZone(p) && free(p) && ear(p);

  // eigene Konturen: Oberkopf und Hinterkopf (Licht), hinter dem Ohr (Schatten)
  ink.push(runs([[190, 53], ell(78, 7.5), ell(96, 7.5), ell(118, 7), ell(140, 7), ...hair.edge(4).pts], free, 1.8, 0.05, 0.25));
  ink.push(runs(suffix(hair.edge(0).pts, ([, y]) => y > 152), keep, 2.4, 0.1, 0.25));
  // 19 eigene Strähnen, nebeneinander in vier Locken
  for (let i = 0; i < 19; i++) {
    const u = lerp(0.3, 3.86, (i + 0.5) / 19);
    ink.push(runs(tipOf(hair(u)), keep, 0.95 + 0.45 * (u / 4) + rand() * 0.1));
  }
  const base = dots([ell(37, -3), [201, 80.6], [191, 79.4], [181.6, 73.6], ell(68, -3)], free);
  const bust = face(LADY, { back: [[99, 304], [87, 310.6], [74, 318], [62, 325.6], [53, 332]], browFrom: 127 });
  return svg(`${group(INK, [bust])}${group(INK, ink)}${base}${group(GOLD, gold)}${leader([216, 96], 96)}`);
}

/** Herr mit Haarsystem: kurzes eigenes Haar an Seiten und Hinterkopf, das Stück auf dem Oberkopf */
function maenner(rand) {
  const ink = [];
  const gold = [];
  const rimPts = [[216, 84], [204, 91], [186, 97], [164, 100], [142, 98], [122, 91], [107, 80], ell(133, -2)];
  // kurzes Haar: Fläche zwischen Basisrand, Hinterkopf, Nacken, Ohr und Koteletten
  const region = [
    ...rimPts,
    ell(145, 3),
    ell(162, 3),
    ell(178, 3),
    ell(192, 2),
    [77, 152],
    [82, 176],
    [93, 196],
    [106, 209],
    [113, 215],
    [119, 207],
    [126, 193],
    [131, 177],
    [134, 160],
    [137, 146],
    [144, 138.5],
    [153, 136.5],
    [161, 139],
    [165, 146],
    [168, 161],
    [178, 161],
    [182, 146],
    [186, 132],
    [192, 118],
    [200, 104],
    [208, 92],
  ];
  // Hinterkopf (Licht): Kontur des kurzen Haars bis in den Nacken
  ink.push(pen([ell(126, 4), ell(146, 3.5), ell(166, 3), ell(184, 2.5), [74.6, 140], [77, 156], [82, 176], [93, 196], [106, 209], [114, 216]], 1.8, 0.06, 0.25));
  // kurze Formstriche entlang von Kämmlinien: vom Basisrand und Hinterkopf zum Nacken hin, der Schädelform folgend
  const toward = [130, 246];
  const seeds = [];
  const rimDense = resample(rimPts, 21);
  seeds.push(...rimDense.slice(0, -1).map(([x, y]) => [x - 0.5, y + 2.5]));
  for (const phi of [140, 150, 160, 170, 180, 190]) seeds.push(ell(phi, -1.5));
  const placed = [];
  for (const seed of seeds) {
    let p = seed;
    let since = rand() * 6;
    for (let k = 0; k < 120 && inside(p, region); k++) {
      const v = [toward[0] - p[0], toward[1] - p[1]];
      const vl = Math.hypot(...v);
      const d = [v[0] / vl, v[1] / vl];
      const len = 4.4 + rand() * 1.6;
      since += 1.5;
      const next = [p[0] + d[0] * 1.5, p[1] + d[1] * 1.5];
      if (since > 7.2) {
        const a = p;
        const b = [p[0] + d[0] * len, p[1] + d[1] * len];
        const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
        const dx = (mid[0] - C[0]) / SK.rx;
        const dy = (C[1] - mid[1]) / SK.ry;
        const ang = (Math.atan2(dy, dx) * 180) / Math.PI;
        const lit = ang > 120 && ang < 150 && Math.hypot(dx, dy) > 0.72; // Lichtlücke
        const crowded = placed.some((m) => Math.hypot(m[0] - mid[0], m[1] - mid[1]) < 4.2);
        if (!lit && !crowded && inside(b, region)) {
          placed.push(mid);
          const shade = clamp((mid[1] - 96) / 110) * 0.3 + clamp((mid[0] - 110) / 80) * 0.1;
          ink.push(dash(a, b, 0.92 + shade + rand() * 0.08, (rand() - 0.5) * 0.6));
          since = -rand() * 2.5;
        }
      }
      p = next;
    }
  }
  // Das Stück: Kontur vom Stirnansatz über den Oberkopf bis zum Wirbel, 13 Strähnen nach hinten oben gelegt
  gold.push(pen([[218.6, 82], [220.4, 71], [215.6, 60.6], [205, 53], ell(68, 10), ell(86, 9.5), ell(106, 8), ell(124, 6), ell(134, 4.5)], 2, 0.05, 0.22));
  // versetzt wie Ziegel in fünf Lagen parallel zur Kontur; jede Strähne hebt sich zur Spitze leicht (nach hinten oben)
  const layers = [
    { d: 5, at: [40, 66, 92] },
    { d: -3, at: [52, 78, 104] },
    { d: -11, at: [38, 64, 90] },
    { d: -19, at: [50, 76] },
    { d: -27, at: [62, 88] },
  ];
  for (const l of layers) {
    for (const phi0 of l.at) {
      const phi = phi0 + (rand() - 0.5) * 3;
      const len = 27 + rand() * 7;
      const span = (len / ((SK.rx + SK.ry) / 2 + l.d)) * (180 / Math.PI);
      const pts = [0, 0.35, 0.7, 1].map((t) => ell(phi + span * t, l.d + 0.6 * Math.sin(t * Math.PI) + 3 * smoothstep(0.45, 1, t)));
      gold.push(pen(pts, 1.35 + rand() * 0.4, 0.08, 0.32));
    }
  }
  const rim = dots(rimPts);
  return svg(`${group(INK, [face(SIR, { man: true })])}${group(INK, ink)}${rim}${group(GOLD, gold)}${leader([160, 68], 54)}`);
}

const DRAW = { maenner, peruecken, pony, topper };

export function drawing(id) {
  return DRAW[id](rng(seedOf(id) + 11));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  mkdirSync(OUT, { recursive: true });
  for (const id of NEEDS) writeFileSync(join(OUT, `bedarf-${id}.svg`), drawing(id));
  console.log(`${NEEDS.length} Zeichnungen nach ${OUT}`);
}
