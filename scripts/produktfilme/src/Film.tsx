import { useEffect, useState } from "react";
import {
  AbsoluteFill,
  continueRender,
  delayRender,
  Easing,
  interpolate,
  OffthreadVideo,
  Sequence,
  staticFile,
  useCurrentFrame,
} from "remotion";

import { FADE, INTRO, OUTRO_FADE, OUTRO_HOLD, timing, type Plan, type Scene } from "./cuts";

/*
 * Gestaltung „königliches Atelier“: eine Tafel wie aus einem Atelierhandbuch. Elfenbein, feine Goldlinien,
 * römische Ziffern. Alles Ornament liegt AUSSERHALB des Bildes; das Material wird nur skaliert, nie überdeckt,
 * nie eingefärbt (kein Filter, keine Vignette): Die Haarfarbe bleibt 1:1.
 *
 * Die Seiten zeigen den Film beschnitten (Galerie 3:4, Technik-Tafeln 4:5, jeweils object-fit: cover).
 * Deshalb liegt die ganze Tafel im 4:5-Fenster der Mitte (y 152–872); darüber und darunter nur Elfenbein.
 */

// Farben aus src/app/globals.css (docs/DESIGN-TOKENS.md)
const BG = "#fbf7f1"; // --af-bg
const PAPER = "#f5ede3"; // --af-surface
const GOLD = "#8c5e06"; // --af-gold (Linien, Schrift)
const GOLD_DEEP = "#6e4a05"; // --af-gold-deep
const GOLD_FILL = "#e8ae23"; // --af-gold-fill (Phönix, wie im Markenzeichen)
const GOLD_GLOW = "#f4cf72"; // --af-gold-glow (Schimmer)

// Tafel (Leinwand 576 × 1024)
const OUTER = { h: 696, r: 16, w: 552, x: 12, y: 164 };
const INNER = { h: 636, r: 10, w: 528, x: 24, y: 176 };
const BAND_Y = (INNER.y + INNER.h + OUTER.y + OUTER.h) / 2; // Mitte des Ziffernbands unter dem Bild
const CX = 576 / 2;

const ease = Easing.bezier(0.45, 0, 0.55, 1);
const soft = Easing.bezier(0.22, 1, 0.36, 1);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ramp = (f: number, a: number, b: number, e = ease) => interpolate(f, [a, b], [0, 1], { ...clamp, easing: e });

const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];

/* ---------- Schriften (lokal, aus dem Next-Build kopiert) und Phönix ---------- */

function useAssets() {
  const [phoenix, setPhoenix] = useState<{ body: string[]; marks: string[] } | null>(null);
  const [handle] = useState(() => delayRender("Schriften und Phönix"));
  useEffect(() => {
    const faces = [
      new FontFace("AF Cormorant", `url(${staticFile("fonts/cormorant.woff2")})`, { weight: "500 600" }),
      new FontFace("AF Pinyon", `url(${staticFile("fonts/pinyon.woff2")})`),
    ];
    Promise.all([
      ...faces.map((face) => face.load().then((f) => document.fonts.add(f))),
      fetch(staticFile("phoenix.svg"))
        .then((r) => r.text())
        .then((svg) => {
          const doc = new DOMParser().parseFromString(svg, "image/svg+xml");
          const marks = [...doc.querySelectorAll("mask path")].map((p) => p.getAttribute("d") ?? "");
          const main = doc.querySelector("svg > path")?.getAttribute("d") ?? "";
          // Jeder Teilpfad zeichnet sich einzeln (gleichzeitig, je mit eigener Länge)
          const body = main.split(/(?=M)/).map((d) => d.trim()).filter(Boolean);
          setPhoenix({ body, marks });
        }),
    ]).then(() => continueRender(handle));
  }, [handle]);
  return phoenix;
}

/* ---------- Material ---------- */

/** Eine Szene: farbtreu, nur eine sehr langsame Kamerafahrt (abwechselnd hinein und heraus). */
function Shot({ scene, index }: { scene: Scene; index: number }) {
  const frame = useCurrentFrame();
  const opacity = index === 0 ? 1 : ramp(frame, 0, FADE - 1);
  const t = interpolate(frame, [0, scene.frames], [0, 1], clamp);
  const scale = index % 2 === 0 ? 1 + 0.03 * t : 1.03 - 0.03 * t;
  return (
    <AbsoluteFill style={{ opacity }}>
      <OffthreadVideo
        muted
        src={staticFile(scene.clip)}
        style={{
          height: "100%",
          objectFit: "cover",
          objectPosition: `50% ${scene.focus * 100}%`,
          transform: `scale(${scale})`,
          width: "100%",
        }}
      />
    </AbsoluteFill>
  );
}

/* ---------- Karte mit Marke ---------- */

function Card({ frame, end, phoenix }: { frame: number; end: number; phoenix: { body: string[]; marks: string[] } }) {
  // Auftakt: Linie zeichnet sich, dann füllt sich der Phönix, Haarlinie wächst, Namenszug erscheint
  const draw = ramp(frame, 4, 44, Easing.bezier(0.4, 0, 0.2, 1));
  const fill = ramp(frame, 30, 54);
  const line = ramp(frame, 24, 52, soft);
  const name = ramp(frame, 32, 54);
  const claim = ramp(frame, 40, 60);
  // Schluss: alles verblasst gemeinsam zur leeren Karte (= erstes Bild)
  const out = frame > INTRO ? 1 - ramp(frame, end + OUTRO_HOLD, end + OUTRO_HOLD + OUTRO_FADE) : 1;
  const intro = frame <= INTRO;
  const k = (v: number) => (intro ? v : 1) * out;
  const strokeOpacity = intro ? 1 - ramp(frame, 46, 62) : 0;

  const size = 176;
  const top = 350;
  return (
    <AbsoluteFill style={{ backgroundColor: PAPER }}>
      <svg height={size} style={{ left: CX - size / 2 - INNER.x, position: "absolute", top: top - INNER.y }} viewBox="0 0 1254 1254" width={size}>
        <defs>
          <mask height="1254" id="holes" maskUnits="userSpaceOnUse" width="1254" x="0" y="0">
            <rect fill="#fff" height="1254" width="1254" />
            {phoenix.marks.map((d, i) => (
              <path d={d} fill="#000" key={i} />
            ))}
          </mask>
        </defs>
        <g mask="url(#holes)" opacity={k(fill)}>
          {phoenix.body.map((d, i) => (
            <path d={d} fill={GOLD_FILL} key={i} />
          ))}
        </g>
        <g fill="none" opacity={strokeOpacity * out} stroke={GOLD} strokeLinecap="round" strokeLinejoin="round" strokeWidth={6}>
          {[...phoenix.body, ...phoenix.marks].map((d, i) => (
            <path d={d} key={i} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - draw} />
          ))}
        </g>
      </svg>
      <div
        style={{
          color: GOLD,
          fontFamily: "AF Cormorant",
          fontSize: 17,
          fontWeight: 500,
          left: 0,
          letterSpacing: "0.22em",
          opacity: k(name),
          paddingLeft: "0.22em",
          position: "absolute",
          right: 0,
          textAlign: "center",
          textTransform: "uppercase",
          top: top + size + 22 - INNER.y,
        }}
      >
        Andréia&apos;s Fashion Hair
      </div>
      <div
        style={{
          color: GOLD,
          fontFamily: "AF Pinyon",
          fontSize: 30,
          left: 0,
          opacity: k(claim),
          position: "absolute",
          right: 0,
          textAlign: "center",
          top: top + size + 50 - INNER.y,
        }}
      >
        HaarManufaktur
      </div>
      <svg height={14} style={{ left: 0, position: "absolute", top: top + size + 100 - INNER.y }} width={INNER.w}>
        <g opacity={k(1)}>
          <line stroke={GOLD} strokeOpacity={0.75} strokeWidth={1} x1={INNER.w / 2 - 74 * line} x2={INNER.w / 2 + 74 * line} y1={7} y2={7} />
          <rect fill={GOLD} height={5} opacity={line} transform={`rotate(45 ${INNER.w / 2} 7)`} width={5} x={INNER.w / 2 - 2.5} y={4.5} />
        </g>
      </svg>
    </AbsoluteFill>
  );
}

/* ---------- Tafel: Rahmen, Ecken, Ziffernband, Schimmer ---------- */

function roundRect({ x, y, w, h, r }: typeof OUTER) {
  return `M${x + r} ${y}H${x + w - r}A${r} ${r} 0 0 1 ${x + w} ${y + r}V${y + h - r}A${r} ${r} 0 0 1 ${x + w - r} ${y + h}H${x + r}A${r} ${r} 0 0 1 ${x} ${y + h - r}V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}Z`;
}

/** Punkt auf der Diagonalen zwischen äußerer und innerer Ecke (für die kleinen Rauten). */
function corners() {
  const at = (o: number, ro: number, i: number, ri: number) => ((o + ro - ro * Math.SQRT1_2) + (i + ri - ri * Math.SQRT1_2)) / 2;
  const x = at(OUTER.x, OUTER.r, INNER.x, INNER.r);
  const y = at(OUTER.y, OUTER.r, INNER.y, INNER.r);
  const xr = 576 - x;
  // unten sitzt die Raute an der inneren Bildecke im Band
  const yb = INNER.y + INNER.h + 6;
  return [
    [x, y],
    [xr, y],
    [x, yb],
    [xr, yb],
  ];
}

function Lines() {
  return (
    <>
      <path d={roundRect(OUTER)} fill="none" stroke={GOLD} strokeOpacity={0.45} strokeWidth={1} />
      <path d={roundRect(INNER)} fill="none" stroke={GOLD} strokeOpacity={0.85} strokeWidth={1} />
      {corners().map(([x, y], i) => (
        <rect fill={GOLD} height={4} key={i} opacity={0.8} transform={`rotate(45 ${x} ${y})`} width={4} x={x - 2} y={y - 2} />
      ))}
    </>
  );
}

function Plate({ frame, t, chapterOpacity }: { frame: number; t: ReturnType<typeof timing>; chapterOpacity: number }) {
  // Fortschritt über die Szenen; die Linien wachsen vom Ziffernfeld nach außen
  const progress = interpolate(frame, [t.starts[0], t.end], [0, 1], clamp);
  const half = 22; // Abstand der Linien vom Ziffernfeld
  const reach = CX - INNER.x - half - 14;
  // Einmaliger, sehr leiser Lichtschimmer über die Goldlinien (nicht über das Bild)
  const sheenStart = t.starts[0] + 36;
  const c = interpolate(frame, [sheenStart, sheenStart + 75], [-120, 760], { ...clamp, easing: ease });
  const sheenOn = frame > sheenStart && frame < sheenStart + 75;
  return (
    <svg height={1024} style={{ left: 0, position: "absolute", top: 0 }} width={576}>
      <defs>
        <linearGradient gradientUnits="userSpaceOnUse" id="sheen" x1={c - 110} x2={c + 110} y1={OUTER.y + c - 110} y2={OUTER.y + c + 110}>
          <stop offset="0" stopColor={GOLD_GLOW} stopOpacity={0} />
          <stop offset="0.5" stopColor={GOLD_GLOW} stopOpacity={0.95} />
          <stop offset="1" stopColor={GOLD_GLOW} stopOpacity={0} />
        </linearGradient>
        <mask height="1024" id="lines" maskUnits="userSpaceOnUse" width="576" x="0" y="0">
          {/* nur die äußere Haarlinie und die Rauten: Der Schimmer bleibt 12 px vom Bild entfernt */}
          <path d={roundRect(OUTER)} fill="none" stroke="#fff" strokeWidth={3} />
          {corners().map(([x, y], i) => (
            <rect fill="#fff" height={7} key={i} transform={`rotate(45 ${x} ${y})`} width={7} x={x - 3.5} y={y - 3.5} />
          ))}
        </mask>
      </defs>
      <Lines />
      {/* Ziffernband: feine Spur, darauf die goldene Fortschrittslinie, in der Mitte die römische Ziffer */}
      <g opacity={0.22}>
        <line stroke={GOLD} strokeWidth={1} x1={CX - half - reach} x2={CX - half} y1={BAND_Y} y2={BAND_Y} />
        <line stroke={GOLD} strokeWidth={1} x1={CX + half} x2={CX + half + reach} y1={BAND_Y} y2={BAND_Y} />
      </g>
      <g opacity={chapterOpacity}>
        <line stroke={GOLD} strokeWidth={1} x1={CX - half - reach * progress} x2={CX - half} y1={BAND_Y} y2={BAND_Y} />
        <line stroke={GOLD} strokeWidth={1} x1={CX + half} x2={CX + half + reach * progress} y1={BAND_Y} y2={BAND_Y} />
      </g>
      {sheenOn ? <rect fill="url(#sheen)" height={1024} mask="url(#lines)" width={576} x={0} y={0} /> : null}
    </svg>
  );
}

function Numerals({ frame, t, count }: { frame: number; t: ReturnType<typeof timing>; count: number }) {
  return (
    <>
      {Array.from({ length: count }, (_, i) => {
        const a = t.starts[i];
        const b = i + 1 < count ? t.starts[i + 1] : t.end - FADE;
        const opacity = ramp(frame, a, a + FADE) * (1 - ramp(frame, b, b + FADE));
        if (opacity <= 0) return null;
        return (
          <div
            key={i}
            style={{
              color: GOLD_DEEP,
              fontFamily: "AF Cormorant",
              fontSize: 19,
              fontWeight: 600,
              left: 0,
              letterSpacing: "0.12em",
              lineHeight: "20px",
              opacity,
              paddingLeft: "0.12em",
              position: "absolute",
              right: 0,
              textAlign: "center",
              top: BAND_Y - 11,
            }}
          >
            {ROMAN[i]}
          </div>
        );
      })}
    </>
  );
}

/* ---------- Film ---------- */

export function Film({ plan }: { plan: Plan }) {
  const frame = useCurrentFrame();
  const phoenix = useAssets();
  const t = timing(plan);
  const cardOpacity = 1 - ramp(frame, t.starts[0], t.starts[0] + FADE) + ramp(frame, t.end - FADE, t.end);
  const bandOpacity = ramp(frame, t.starts[0], t.starts[0] + FADE) * (1 - ramp(frame, t.end - FADE, t.end));
  return (
    <AbsoluteFill style={{ backgroundColor: BG }}>
      <div
        style={{
          borderRadius: INNER.r,
          height: INNER.h,
          left: INNER.x,
          overflow: "hidden",
          position: "absolute",
          top: INNER.y,
          width: INNER.w,
        }}
      >
        {plan.scenes.map((scene, i) => (
          <Sequence durationInFrames={scene.frames} from={t.starts[i]} key={scene.clip}>
            <Shot index={i} scene={scene} />
          </Sequence>
        ))}
        {phoenix && cardOpacity > 0 ? (
          <AbsoluteFill style={{ opacity: Math.min(1, cardOpacity) }}>
            <Card end={t.end} frame={frame} phoenix={phoenix} />
          </AbsoluteFill>
        ) : null}
      </div>
      <Plate chapterOpacity={bandOpacity} frame={frame} t={t} />
      <Numerals count={plan.scenes.length} frame={frame} t={t} />
    </AbsoluteFill>
  );
}
