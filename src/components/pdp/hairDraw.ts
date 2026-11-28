/**
 * Zeichen-Bausteine für die Haar-Illustrationen der Produktseite (Länge, Scheitel). Reine Funktionen ohne Zufall
 * aus Math.random: gleicher Startwert = gleiche Zeichnung auf Server und Gerät (keine Hydration-Abweichung).
 * Gleiche Bildsprache wie die Technik-Illustrationen (scripts/illustrationen/technik.mjs): Silhouette mit
 * Lichtverlauf, Fließlinien, Glanzstreifen.
 */

export type Pt = [number, number];

/** Mulberry32: kleiner Zufallsgenerator mit Startwert */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const r1 = (v: number) => Math.round(v * 10) / 10;
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Glatter Pfad durch Punkte (Catmull-Rom als kubische Bézierkurven); move=false ohne Startbefehl */
export function smooth(points: Pt[], move = true): string {
  let d = `${move ? "M" : ""}${r1(points[0][0])} ${r1(points[0][1])}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] ?? p2;
    d += `C${r1(p1[0] + (p2[0] - p0[0]) / 6)} ${r1(p1[1] + (p2[1] - p0[1]) / 6)} ${r1(p2[0] - (p3[0] - p1[0]) / 6)} ${r1(p2[1] - (p3[1] - p1[1]) / 6)} ${r1(p2[0])} ${r1(p2[1])}`;
  }
  return d;
}

/** Geschlossener glatter Pfad (Catmull-Rom ringsum, ohne Knick am Startpunkt) */
export function smoothClosed(points: Pt[]): string {
  const m = points.length;
  let d = `M${r1(points[0][0])} ${r1(points[0][1])}`;
  for (let i = 0; i < m; i++) {
    const p0 = points[(i - 1 + m) % m];
    const p1 = points[i];
    const p2 = points[(i + 1) % m];
    const p3 = points[(i + 2) % m];
    d += `C${r1(p1[0] + (p2[0] - p0[0]) / 6)} ${r1(p1[1] + (p2[1] - p0[1]) / 6)} ${r1(p2[0] - (p3[0] - p1[0]) / 6)} ${r1(p2[1] - (p3[1] - p1[1]) / 6)} ${r1(p2[0])} ${r1(p2[1])}`;
  }
  return `${d}Z`;
}

/** Polylinie nach Bogenlänge gleichmäßig neu abtasten (für Fließlinien zwischen zwei Kanten) */
export function resample(line: Pt[], count: number): Pt[] {
  const seg: number[] = [0];
  for (let i = 1; i < line.length; i++) seg.push(seg[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
  const total = seg[seg.length - 1] || 1;
  const out: Pt[] = [];
  let j = 1;
  for (let k = 0; k < count; k++) {
    const at = (total * k) / (count - 1);
    while (j < line.length - 1 && seg[j] < at) j++;
    const t = (at - seg[j - 1]) / (seg[j] - seg[j - 1] || 1);
    out.push([lerp(line[j - 1][0], line[j][0], t), lerp(line[j - 1][1], line[j][1], t)]);
  }
  return out;
}

/** Farbe aufhellen/abdunkeln (amount −1…1) für Glanz- und Schattenlinien aus der Produktfarbe */
export function shade(hex: string, amount: number): string {
  const v = hex.replace("#", "");
  const c = [0, 2, 4].map((i) => parseInt(v.slice(i, i + 2), 16));
  const out = c.map((x) => Math.round(amount >= 0 ? x + (255 - x) * amount : x * (1 + amount)));
  return `#${out.map((x) => Math.max(0, Math.min(255, x)).toString(16).padStart(2, "0")).join("")}`;
}

/** Haarfarben eines Stücks: gemessene Echtfarbe (dunkel → hell) oder ein neutrales Mittelbraun */
export function hairColors(swatch: string[] | null | undefined): [string, string, string] {
  if (swatch && swatch.length >= 3) return [swatch[0], swatch[1], swatch[2]];
  if (swatch && swatch.length === 2) return [swatch[0], swatch[1], swatch[1]];
  if (swatch && swatch.length === 1) return [swatch[0], swatch[0], swatch[0]];
  return ["#3b2a1e", "#5a4130", "#7a5a43"];
}

const smoothstep = (a: number, b: number, v: number) => {
  const t = Math.max(0, Math.min(1, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
/** Anschwellen und spitz Auslaufen eines Federstrichs */
export const swell = (t: number, a = 0.12, b = 0.25) => smoothstep(0, a, t) * smoothstep(1, 1 - b, t);

/** Catmull-Rom-Kurve abtasten */
function sampleCurve(pts: Pt[], per = 3): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    for (let k = 0; k < per; k++) {
      const t = k / per;
      const t2 = t * t;
      const t3 = t2 * t;
      const at = (j: 0 | 1) => 0.5 * (2 * p1[j] + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3);
      out.push([at(0), at(1)]);
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
}

/** Federstrich: gefülltes Band entlang einer Mittellinie, Breite aus width(t); schwillt an und läuft spitz aus */
export function penStroke(pts: Pt[], width: (t: number) => number, per = 3): string {
  const c = sampleCurve(pts, per);
  const L: Pt[] = [];
  const R: Pt[] = [];
  for (let i = 0; i < c.length; i++) {
    const a = c[Math.max(0, i - 1)];
    const b = c[Math.min(c.length - 1, i + 1)];
    let dx = b[0] - a[0];
    let dy = b[1] - a[1];
    const len = Math.hypot(dx, dy) || 1;
    dx /= len;
    dy /= len;
    const w = Math.max(0.04, width(i / (c.length - 1))) / 2;
    L.push([c[i][0] - dy * w, c[i][1] + dx * w]);
    R.push([c[i][0] + dy * w, c[i][1] - dx * w]);
  }
  return `${smooth(L)}L${smooth([...R].reverse(), false)}Z`;
}

/**
 * Strähnenbahn als Federzeichnung: Fläche (für Papiergrund und Farbhauch), Außenkontur und Fließlinien als
 * Federstriche, die an der Spitze zusammenlaufen.
 */
export function curtainPen(inner: Pt[], outer: Pt[], tip: Pt, rand: () => number, lines = 10, weight = 1) {
  const mass = `${smooth([...outer, tip])}L${smooth([...inner].reverse(), false)}Z`;
  const N = 9;
  const a = resample([...inner, tip], N);
  const b = resample([...outer, tip], N);
  const strokes: string[] = [];
  for (let i = 0; i < lines; i++) {
    const u = (i + 0.25 + rand() * 0.5) / lines;
    const pts: Pt[] = a.map((p, k) => [lerp(p[0], b[k][0], u) + (rand() - 0.5) * 1.1, lerp(p[1], b[k][1], u)]);
    const start = Math.floor(rand() * 2);
    const end = Math.max(start + 3, N - 1 - Math.floor(rand() * 2));
    const max = (0.45 + 0.65 * u + rand() * 0.2) * weight;
    strokes.push(penStroke(pts.slice(start, end + 1), (t) => max * swell(t, 0.15, 0.3) + 0.05));
  }
  const contour = penStroke([...outer, tip], (t) => 1.5 * weight * swell(t, 0.05, 0.2) + 0.1);
  return { contour, mass, strokes };
}
