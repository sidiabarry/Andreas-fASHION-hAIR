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

/**
 * Strähnenbahn zwischen zwei Kanten (innen, außen), die an einer Spitze zusammenlaufen.
 * Liefert die Fläche und Fließlinien (Anteil u quer über die Bahn).
 */
export function curtain(inner: Pt[], outer: Pt[], tip: Pt, rand: () => number, lines = 14) {
  const mass = `${smooth([...outer, tip])}L${smooth([...inner].reverse(), false)}Z`;
  const N = 9;
  const a = resample([...inner, tip], N);
  const b = resample([...outer, tip], N);
  const flow: { d: string; dark: boolean; w: number; o: number }[] = [];
  for (let i = 0; i < lines; i++) {
    const u = (i + 0.2 + rand() * 0.6) / lines;
    const pts: Pt[] = a.map((p, k) => [lerp(p[0], b[k][0], u) + (rand() - 0.5) * 1.2, lerp(p[1], b[k][1], u)]);
    // Fließlinien enden vor der Spitze, unterschiedlich lang
    const cut = Math.max(4, N - 1 - Math.floor(rand() * 3));
    const dark = rand() < 0.5;
    flow.push({ d: smooth(pts.slice(0, cut + 1)), dark, o: dark ? 0.25 + rand() * 0.35 : 0.2 + rand() * 0.35, w: dark ? 0.5 + rand() * 0.6 : 0.4 + rand() * 0.5 });
  }
  return { flow, mass };
}
