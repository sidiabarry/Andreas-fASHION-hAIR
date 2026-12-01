import { buildShape, rng } from "./shapes";

/**
 * Figuren der Goldnaht (Extensions-Seite). Jede Figur liefert für n Punkte (x, y, z, w):
 *   x, y  Formraum, y nach oben. Kanten und Faden: x von −1 bis 1 über die Inhaltsbreite, y in derselben Einheit,
 *         Kante bei y = 0, Saum nach unten. Haarfall und Phönix: eigener Rahmen (−1 … 1).
 *   z     Tiefe −1 … 1 (|z| > 0.55 wird unscharf)
 *   w     Lebensart: 0 ruhig (Kante), 1 + t Strähne (t = 0 Ansatz … 1 Spitze), −1 freier Staub
 *
 * Verteilung Kante 45 %, Saum 40 %, Staub 15 %. Jeder Teil zieht seine Lage aus einer Rd-Folge (Roberts): Jeder Anfang
 * der Liste zeigt die ganze Figur, nur dünner. Darauf beruht die Selbstregelung (sie zeichnet nur die ersten Punkte).
 * Alle Figuren teilen dieselbe Teilzuordnung je Punkt: Beim Wechsel zwischen Kanten fließt Punkt i von Kante zu Kante
 * an fast derselben Stelle (der Strom bleibt geordnet statt zu wirbeln).
 */
export const KANTEN = ["clip", "thin", "genius", "butterfly", "invisible", "tape", "keratin"] as const;
export type Kante = (typeof KANTEN)[number];
export type Figure = "strands" | "thread" | "phoenix" | `kante-${Kante}`;

const FIGURES: string[] = ["strands", "thread", "phoenix", ...KANTEN.map((k) => `kante-${k}`)];
export const isFigure = (v: string | null): v is Figure => v !== null && FIGURES.includes(v);

export type FigureOptions = {
  /** Handy-Fassung: Saum über die ganze Breite (Länge 0.16), Zeichen doppelt so groß */
  narrow: boolean;
  /** Pixel je Formeinheit (halbe Inhaltsbreite); nur für feste Pixelmaße (Wellenhöhe, Staubband) */
  unitPx: number;
  phoenix: Float32Array | null;
};

const TAU = Math.PI * 2;

/** Rd-Folge (Roberts 2018): Koordinate j des k-ten Punkts, gleichmäßig in [0, 1). */
function rd(dims: number) {
  let g = 2;
  for (let i = 0; i < 30; i++) g = Math.pow(1 + g, 1 / (dims + 1));
  const a = Array.from({ length: dims }, (_, j) => 1 / Math.pow(g, j + 1));
  return (k: number, j: number) => (0.5 + a[j] * k) % 1;
}
const q2 = rd(2);

const gauss = (r: () => number) => Math.sqrt(-2 * Math.log(Math.max(1e-6, r()))) * Math.cos(TAU * r());

/** Wählt nach Gewichten; gibt Index und den Rest (wieder gleichmäßig in [0, 1)) zurück. */
function pick(s: number, weights: number[]): [number, number] {
  let acc = 0;
  for (let i = 0; i < weights.length; i++) {
    if (s < acc + weights[i] || i === weights.length - 1) return [i, Math.min(0.999999, (s - acc) / weights[i])];
    acc += weights[i];
  }
  return [0, s];
}

type P2 = [number, number];

/** Punkt auf dem Umfang eines abgerundeten Rechtecks (Mitte cx, cy), s in [0, 1). */
function rrect(cx: number, cy: number, w: number, h: number, rad: number, s: number): P2 {
  const r = Math.min(rad, w / 2, h / 2);
  const sw = w - 2 * r;
  const sh = h - 2 * r;
  const arc = (Math.PI / 2) * r;
  let u = s * (2 * sw + 2 * sh + 4 * arc);
  const x0 = cx - w / 2;
  const y0 = cy + h / 2;
  // oben links → rechts, Ecke, rechts hinab, Ecke, unten zurück, Ecke, links hinauf, Ecke
  const parts: [number, (t: number) => P2][] = [
    [sw, (t) => [x0 + r + t * sw, y0]],
    [arc, (t) => [x0 + w - r + Math.sin((t * Math.PI) / 2) * r, y0 - r + Math.cos((t * Math.PI) / 2) * r]],
    [sh, (t) => [x0 + w, y0 - r - t * sh]],
    [arc, (t) => [x0 + w - r + Math.cos((t * Math.PI) / 2) * r, y0 - h + r - Math.sin((t * Math.PI) / 2) * r]],
    [sw, (t) => [x0 + w - r - t * sw, y0 - h]],
    [arc, (t) => [x0 + r - Math.sin((t * Math.PI) / 2) * r, y0 - h + r - Math.cos((t * Math.PI) / 2) * r]],
    [sh, (t) => [x0, y0 - h + r + t * sh]],
    [arc, (t) => [x0 + r - Math.cos((t * Math.PI) / 2) * r, y0 - r + Math.sin((t * Math.PI) / 2) * r]],
  ];
  for (let p = 0; p < parts.length; p++) {
    const [len, f] = parts[p];
    if (u <= len || p === parts.length - 1) return f(len > 0 ? Math.min(1, u / len) : 0);
    u -= len;
  }
  return [x0, y0];
}

/** Strichelung: bildet s auf die sichtbaren Striche ab (m Striche, Anteil f sichtbar). */
const dash = (s: number, m: number, f = 0.62) => (Math.floor(s * m) + ((s * m) % 1) * f) / m;

const ring = (cx: number, cy: number, r: number, s: number): P2 => [cx + Math.cos(s * TAU) * r, cy + Math.sin(s * TAU) * r];

/** Sechs gleich verteilte Stellen über die Breite (Ringe), drei für Clips, Streifen, Tapes; neun Tropfen. */
const SIX = (j: number) => -1 + (2 * j + 1) / 6;
const THREE = [-0.62, 0, 0.62];
const NINE = (j: number) => -1 + (2 * j + 1) / 9;

type EdgeSpec = {
  /** Punkt der Kante aus drei gleichmäßigen Zahlen */
  edge: (s0: number, s1: number, s2: number, d: number) => P2;
  /** Ansatzhöhe des Saums */
  root: (d: number) => number;
  /** Ansätze nur innerhalb der drei Streifen (Tape, Invisible) */
  strips?: boolean;
  /** Ansätze nur außerhalb der Clips (die Zähne bleiben sichtbar) */
  gaps?: number;
};

const EDGES: Record<Exclude<Kante, "keratin">, EdgeSpec> = {
  // Doppelte Linie, drei Clips (abgerundeter Umriss), darunter je sechs Zähne
  clip: {
    edge: (s0, s1, _s2, d) => {
      const [part, rest] = pick(s0, [0.48, 0.3, 0.22]);
      if (part === 0) return [-1 + 2 * s1, rest < 0.5 ? 0.003 * d : -0.003 * d];
      const c = THREE[Math.floor(rest * 3)];
      const cw = 0.11 * d;
      if (part === 1) return rrect(c, -0.0095 * d, cw, 0.035 * d, 0.008 * d, s1);
      const tooth = Math.floor(((rest * 3) % 1) * 6);
      return [c - cw / 2 + ((tooth + 0.5) * cw) / 6, -0.027 * d - 0.03 * d * s1];
    },
    root: (d) => -0.003 * d,
    gaps: 0.11,
  },
  // Eine einzige Punktreihe, sechs kleine Ringe auf der Linie
  thin: {
    edge: (s0, s1, _s2, d) => {
      const [part, rest] = pick(s0, [0.62, 0.38]);
      if (part === 0) return [-1 + 2 * s1, 0];
      return ring(SIX(Math.floor(rest * 6)), 0, 0.011 * d, s1);
    },
    root: () => 0,
  },
  // Zwei Linien, dazwischen Zickzack (Naht), sechs Ringe darüber
  genius: {
    edge: (s0, s1, _s2, d) => {
      const [part, rest] = pick(s0, [0.4, 0.36, 0.24]);
      if (part === 0) return [-1 + 2 * s1, rest < 0.5 ? 0.01 * d : -0.01 * d];
      if (part === 1) {
        const x = -1 + 2 * s1;
        const ph = (((x + 1) / (0.03 * d)) % 1 + 1) % 1;
        return [x, 0.0088 * d * (4 * Math.abs(ph - 0.5) - 1)];
      }
      return ring(SIX(Math.floor(rest * 6)), 0.026 * d, 0.011 * d, s1);
    },
    root: (d) => -0.01 * d,
  },
  // Band als Rautengitter zwischen zwei Randlinien, Ringe am oberen Rand; Haar fällt vom oberen Rand über das Band
  butterfly: {
    edge: (s0, s1, s2, d) => {
      const [part, rest] = pick(s0, [0.46, 0.32, 0.22]);
      const hgt = 0.045 * d;
      if (part === 0) {
        const m = 0.02 * d;
        if (rest < 0.58) {
          // Knoten des Rautengitters: versetzte Reihen im halben Maschenabstand (liest sich als Netz)
          const rows = Math.floor(hgt / (m / 2)) + 1;
          const cols = Math.floor(2 / m);
          const idx = Math.floor(s1 * rows * cols);
          const row = Math.floor(idx / cols);
          const x = -1 + ((idx % cols) + 0.5 + (row % 2) * 0.5) * m;
          return [Math.min(1, x), -row * (m / 2)];
        }
        const y = -hgt * s2;
        const fam = rest < 0.79 ? 1 : -1;
        const k = Math.round((-1 + 2 * s1) / m);
        const x = k * m + fam * (y + hgt / 2);
        return [Math.max(-1, Math.min(1, x)), y];
      }
      if (part === 1) return [-1 + 2 * s1, rest < 0.5 ? 0 : -hgt];
      return ring(SIX(Math.floor(rest * 6)), 0.011 * d, 0.011 * d, s1);
    },
    root: () => 0,
  },
  // Drei Streifen mit gestricheltem Umriss, darin locker verteilte Haarwurzeln; das Haar tritt aus den Streifen
  invisible: {
    edge: (s0, s1, s2, d) => {
      const [part, rest] = pick(s0, [0.6, 0.4]);
      const c = THREE[Math.floor(rest * 3)];
      const h = 0.03 * d;
      if (part === 0) return rrect(c, -h / 2, 0.5, h, 0.004 * d, dash(s1, 46));
      return [c - 0.235 + 0.47 * s1, -h / 2 + (s2 - 0.5) * h * 0.62];
    },
    root: (d) => -0.015 * d,
    strips: true,
  },
  // Drei Paare: vorderer Streifen durchgezogen, hinterer 0.015 höher und gestrichelt (Sandwich)
  tape: {
    edge: (s0, s1, _s2, d) => {
      const [part, rest] = pick(s0, [0.56, 0.44]);
      const c = THREE[Math.floor(rest * 3)];
      const h = 0.035 * d;
      if (part === 0) return rrect(c, -h / 2, 0.5, h, 0.003 * d, s1);
      return rrect(c, -h / 2 + 0.015 * d, 0.5, h, 0.003 * d, dash(s1, 50));
    },
    root: (d) => -0.035 * d,
    strips: true,
  },
};

type Writer = (x: number, y: number, z: number, w: number) => void;

/** Saum: Strähnen, die von der Kante herabfallen und sich leicht wellen. */
function fringe(put: Writer, k: number, o: FigureOptions, spec: EdgeSpec, r: () => number) {
  const d = o.narrow ? 2 : 1;
  const root = spec.root(d);
  const lo = o.narrow ? -1 : 0.42;
  const len = o.narrow ? 0.16 : 0.36;
  const K = o.narrow ? 56 : 46;
  const s0 = q2(k, 0);
  const t = Math.pow(q2(k, 1), 0.85);
  const strand = Math.floor(s0 * K);
  const kr = rng(5000 + strand);
  let x0 = lo + ((strand + 0.5 + (kr() - 0.5) * 0.7) / K) * (1 - lo);
  // Ansätze auf erlaubte Spannen abbilden: in den Streifen (Tape, Invisible) oder zwischen den Clips
  let spans: number[][] | null = null;
  if (spec.strips) spans = THREE.map((c) => [Math.max(lo, c - 0.235), c + 0.235]).filter(([a, b]) => b > a);
  if (spec.gaps) {
    const g = spec.gaps * d * 0.62;
    spans = [[lo, 1]];
    for (const c of THREE) {
      spans = spans.flatMap(([a, b]) => (c + g <= a || c - g >= b ? [[a, b]] : [[a, c - g], [c + g, b]].filter(([x, y]) => y > x)));
    }
  }
  if (spans) {
    const total = spans.reduce((sum, [a, b]) => sum + (b - a), 0);
    let u = ((strand + 0.5 + (kr() - 0.5) * 0.7) / K) * total;
    for (const [a, b] of spans) {
      if (u <= b - a) {
        x0 = a + u;
        break;
      }
      u -= b - a;
    }
  }
  const L = len * (0.72 + kr() * 0.28);
  const phase = kr() * TAU;
  const lean = (kr() - 0.5) * 0.03 * (len / 0.36);
  const wave = 0.012 * (len / 0.36);
  const x = x0 + Math.sin(t * Math.PI * 1.3 + phase) * wave * t + lean * t + gauss(r) * 0.0008;
  put(x, root - t * L, (kr() - 0.5) * 0.3, 1 + t);
}

/** Keratin: neun Tropfen, aus jedem ein schmales Strähnenbündel (am Desktop links kurz, im Saumbereich lang). */
function keratin(put: Writer, part: "edge" | "fringe", k: number, o: FigureOptions, r: () => number) {
  const d = o.narrow ? 2 : 1;
  const len = 0.06 * d;
  if (part === "edge") {
    const s0 = q2(k, 0);
    const j = Math.floor(s0 * 9);
    const s = q2(k, 1);
    const hw = 0.01 * d * Math.sqrt(Math.max(0, 1 - Math.pow(2 * Math.pow(s, 0.7) - 1, 2)));
    const outline = (s0 * 9) % 1 < 0.7;
    const x = outline ? ((s0 * 9 * 10) % 1 < 0.5 ? -hw : hw) : (2 * r() - 1) * hw;
    put(NINE(j) + x, -len * s, gauss(r) * 0.04, 0);
    return;
  }
  const s0 = q2(k, 0);
  const j = Math.floor(s0 * 9);
  const cx = NINE(j);
  const long = o.narrow || cx > 0.42;
  const L = long ? (o.narrow ? 0.16 : 0.36) : 0.075;
  const hair = Math.floor(((s0 * 9) % 1) * 7);
  const kr = rng(7000 + j * 7 + hair);
  const t = Math.pow(q2(k, 1), 0.85);
  const spread = (hair / 6 - 0.5) * (0.008 * d + 0.016 * d * t);
  const x = cx + spread + Math.sin(t * Math.PI * 1.2 + kr() * TAU) * 0.008 * t * (L / 0.36) + gauss(r) * 0.0007;
  put(x, -len - t * L * (0.82 + kr() * 0.18), (kr() - 0.5) * 0.24, 1 + t);
}

/** Faden: drei verdrillte Fäden über die Inhaltsbreite, Wellenhöhe 14 px. */
function thread(put: Writer, k: number, fringePart: boolean, o: FigureOptions, r: () => number) {
  // Kantenpunkte liegen bei derselben x wie die Linien der Kanten (geordneter Strom beim Wechsel)
  const x = -1 + 2 * (fringePart ? r() : q2(k, 1));
  const j = Math.floor(q2(k, 0) * 3);
  const amp = 7 / o.unitPx;
  const twist = (x * o.unitPx) / 9 + (j * TAU) / 3;
  const y = amp * Math.sin(x * Math.PI * 0.9 + 0.4) + (1.6 / o.unitPx) * Math.sin(twist) + gauss(r) * (0.25 / o.unitPx);
  put(x, y, 0.16 * Math.cos(twist), 0);
}

/**
 * Haarfall um den Film-Bogen (Kopf). Rahmen: Breite 1,5 × Bogen (x −1 … 1), von 8 % über dem Scheitel bis 20 % unter
 * den Bogen (y 1 … −1). Der Bogen ist deckend; darum liegen alle Strähnen außerhalb seines Umrisses: Sie beginnen am
 * Wirbel über dem Scheitel, legen sich über die Rundung und fallen links und rechts herab, die Spitzen öffnen sich.
 */
const ARCH = { a: 2 / 3, b: 0.558, top: 0.875, bottom: -0.6875, ky: 0.837 };
function archHair(put: Writer, k: number, r: () => number) {
  const K = 52;
  const s0 = q2(k, 0);
  const strand = Math.floor(s0 * K);
  const side = strand % 2 ? 1 : -1;
  const kr = rng(9000 + strand);
  const d = 0.012 + 0.27 * Math.pow(kr(), 1.35);
  const yc = ARCH.top - ARCH.b;
  const end = ARCH.bottom - 0.04 - kr() * 0.27;
  const flare = (kr() - 0.35) * 0.16;
  const phase = kr() * TAU;
  // Anteil des Bogens an der Strähnenlänge (grob in Pixeln: x-Einheit = ky · y-Einheit)
  const arc = (Math.PI / 2) * Math.sqrt(((ARCH.a + d) * ARCH.ky) ** 2 / 2 + (ARCH.b + d) ** 2 / 2);
  const straight = yc - end;
  const t1 = arc / (arc + straight);
  const t = q2(k, 1);
  let x: number;
  let y: number;
  if (t < t1) {
    const th = (Math.PI / 2) * (1 - t / t1);
    const dd = d * (0.45 + 0.55 * (1 - Math.sin(th)));
    x = (ARCH.a + dd) * Math.cos(th);
    y = yc + (ARCH.b + dd * ARCH.ky) * Math.sin(th);
  } else {
    const u = (t - t1) / (1 - t1);
    x = ARCH.a + d + flare * u * u + 0.018 * Math.sin(u * Math.PI * 2.2 + phase) * u;
    y = yc - u * straight;
  }
  put(side * x + gauss(r) * 0.002, y + gauss(r) * 0.002, (kr() - 0.5) * 0.5, 1 + t);
}

function archDust(put: Writer, r: () => number) {
  const th = r() * Math.PI;
  const off = 0.03 + Math.pow(r(), 0.7) * 0.42;
  const yc = ARCH.top - ARCH.b;
  if (th < Math.PI * 0.62) {
    const a = Math.PI / 2 - th * 0.8 * (r() < 0.5 ? 1 : -1);
    put(Math.cos(a) * (ARCH.a + off), yc + Math.sin(a) * (ARCH.b + off * ARCH.ky), r() * 2 - 1, -1);
  } else put((r() < 0.5 ? -1 : 1) * (ARCH.a + off), yc - r() * (yc + 1), r() * 2 - 1, -1);
}

/** Staubband um eine Kante oder einen Faden. */
function edgeDust(put: Writer, o: FigureOptions, r: () => number) {
  const band = (o.narrow ? 30 : 48) / o.unitPx;
  const y = (r() * 2 - 1) * band * (0.35 + 0.65 * r());
  put(-1 + 2 * r(), y, r() * 2 - 1, -1);
}

/** Normiert Punkte (x, y) auf den Rahmen −1 … 1 (uniform: Höhe −1 … 1, gleiches Maß für x). */
function normalize(out: Float32Array, n: number, uniform: boolean, skip: Uint8Array) {
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (let i = 0; i < n; i++) {
    if (skip[i]) continue;
    const x = out[i * 4], y = out[i * 4 + 1];
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  const sx = uniform ? 2 / (y1 - y0) : 2 / (x1 - x0);
  const sy = 2 / (y1 - y0);
  for (let i = 0; i < n; i++) {
    if (skip[i]) continue;
    out[i * 4] = (out[i * 4] - cx) * sx;
    out[i * 4 + 1] = (out[i * 4 + 1] - cy) * sy;
  }
}

export function buildFigure(fig: Figure, n: number, o: FigureOptions): Float32Array {
  const out = new Float32Array(n * 4);
  const r = rng(97); // Teilzuordnung: für alle Figuren gleich
  const jr = rng(131); // feines Rauschen
  let i = 0;
  const put: Writer = (x, y, z, w) => {
    out[i * 4] = x;
    out[i * 4 + 1] = y;
    out[i * 4 + 2] = z;
    out[i * 4 + 3] = w;
  };
  const counters = [0, 0, 0];
  const parts = new Uint8Array(n); // 0 Kante, 1 Saum, 2 Staub
  const ks = new Uint32Array(n);
  for (let j = 0; j < n; j++) {
    const u = r();
    const p = u < 0.15 ? 2 : u < 0.55 ? 1 : 0;
    parts[j] = p;
    ks[j] = counters[p]++;
  }

  if (fig === "strands") {
    for (i = 0; i < n; i++) {
      if (parts[i] === 2) archDust(put, jr);
      else archHair(put, ks[i] + (parts[i] === 1 ? 1e5 : 0), jr);
    }
    return out;
  }

  if (fig === "phoenix") {
    const base = buildShape(fig, n, o.phoenix);
    out.set(base);
    const dust = new Uint8Array(n);
    for (let j = 0; j < n; j++) dust[j] = parts[j] === 2 ? 1 : 0;
    normalize(out, n, true, dust);
    for (i = 0; i < n; i++) if (dust[i]) put(-2.6 + 5.2 * jr(), -1.35 + 2.7 * jr(), jr() * 2 - 1, -1);
    return out;
  }

  const d = o.narrow ? 2 : 1;
  for (i = 0; i < n; i++) {
    const p = parts[i];
    const k = ks[i];
    if (p === 2) {
      edgeDust(put, o, jr);
      continue;
    }
    if (fig === "thread") {
      thread(put, k, p === 1, o, jr);
      continue;
    }
    if (fig === "kante-keratin") {
      keratin(put, p === 0 ? "edge" : "fringe", k, o, jr);
      continue;
    }
    const spec = EDGES[fig.slice(6) as Exclude<Kante, "keratin">];
    if (p === 1) {
      fringe(put, k, o, spec, jr);
      continue;
    }
    const [x, y] = spec.edge(q2(k, 0), q2(k, 1), jr(), d);
    put(x + gauss(jr) * 0.0007, y + gauss(jr) * 0.0007, gauss(jr) * 0.05, 0);
  }
  return out;
}
