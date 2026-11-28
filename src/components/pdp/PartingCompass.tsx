"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { useId, useMemo, useState } from "react";

import { hairColors, lerp, rng, shade, smooth, smoothClosed } from "./hairDraw";
import type { Pt } from "./hairDraw";

/**
 * Modul 14: Der Scheitel gehört der Trägerin. Drei Positionen, Zeichnung von oben auf den Kopf
 * (Nase und Ohren zur Orientierung). Vom Scheitel fällt das Haar in Fließlinien zu beiden Seiten,
 * hinter dem Wirbel strahlenförmig nach hinten. Haar in der gemessenen Farbe des Stücks.
 */
const POSITIONS = [
  { id: "left", x: 98 },
  { id: "center", x: 120 },
  { id: "right", x: 142 },
] as const;

const C = { x: 120, y: 116 }; // Kopfmitte von oben
const RX = 68;
const RY = 84;
const rim = (deg: number, grow = 0): Pt => {
  const a = (deg * Math.PI) / 180;
  return [C.x + (RX + grow) * Math.cos(a), C.y + (RY + grow) * Math.sin(a)];
};

/**
 * Fließlinien und Scheitelstreifen für eine Scheitelposition: Strähnen starten dicht am Scheitel, laufen erst
 * seitlich und schwingen dann nach hinten aus (wie gekämmtes Haar), am Ende des Scheitels gerade nach hinten.
 */
function partingState(px: number, seed: number) {
  const rand = rng(seed);
  const end: Pt = [lerp(px, C.x, 0.7), C.y + 22];
  const part: Pt[] = [
    [px, 42],
    [lerp(px, end[0], 0.3), 70],
    [lerp(px, end[0], 0.65), 102],
    end,
  ];
  const along = (t: number): Pt => {
    const i = Math.min(part.length - 2, Math.floor(t * (part.length - 1)));
    const u = t * (part.length - 1) - i;
    return [lerp(part[i][0], part[i + 1][0], u), lerp(part[i][1], part[i + 1][1], u)];
  };
  const lines: { d: string; light: boolean; w: number; o: number }[] = [];
  const stream = (side: 1 | -1, t: number) => {
    const p = along(t);
    const start: Pt = [p[0] + side * 1.6, p[1]];
    // Endpunkt auf dem Haarrand: vorn seitlich, hinten zum Hinterkopf
    const deg = side === 1 ? lerp(-30, 89, t ** 1.05) : lerp(210, 91, t ** 1.05);
    const e = rim(deg + (rand() - 0.5) * 5, 2);
    const reach = Math.abs(e[0] - start[0]);
    const c1: Pt = [start[0] + side * reach * 0.45, start[1] + 4 + t * 10];
    const c2: Pt = [e[0] - side * reach * 0.12, e[1] - (e[1] - start[1]) * 0.35];
    const light = side === -1 ? rand() < 0.42 : rand() < 0.2;
    lines.push({
      d: `M${start[0].toFixed(1)} ${start[1].toFixed(1)}C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${e[0].toFixed(1)} ${e[1].toFixed(1)}`,
      light,
      o: light ? 0.18 + rand() * 0.3 : 0.2 + rand() * 0.3,
      w: light ? 0.45 + rand() * 0.5 : 0.55 + rand() * 0.6,
    });
  };
  const count = 34;
  for (let i = 0; i < count; i++) {
    const t = (i + 0.2 + rand() * 0.6) / count;
    stream(1, t);
    stream(-1, t);
  }
  return { lines, part: smooth(part) };
}

export function PartingCompass({ extraImage, extraAlt, colors }: { extraImage: string | null; extraAlt: string; colors?: string[] | null }) {
  const t = useTranslations("pdp");
  const [pos, setPos] = useState<(typeof POSITIONS)[number]["id"]>("center");
  const gid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const hair = hairColors(colors);
  const states = useMemo(() => POSITIONS.map((p, i) => ({ id: p.id, ...partingState(p.x, 17 + i * 31) })), []);

  const head = smoothClosed(Array.from({ length: 16 }, (_, i) => rim(-90 + (360 * i) / 16, 0)));
  // Haaransatz vorn als weicher Bogen: die Stirn zeigt sich als schmale Sichel
  const hairMass = smoothClosed([
    [C.x, 39],
    [C.x + 22, 41],
    [C.x + 42, 49],
    ...Array.from({ length: 11 }, (_, i) => rim(-40 + (260 * (i + 1)) / 12, 3)),
    [C.x - 42, 49],
    [C.x - 22, 41],
  ]);

  return (
    <section aria-labelledby="parting-title" className="af-parting">
      <div>
        <h2 className="af-h3" id="parting-title">
          {t("partingTitle")}
        </h2>
        <p className="af-text">{t("partingText")}</p>
        <div aria-label={t("partingLabel")} className="af-parting__tabs" role="group">
          {POSITIONS.map((p) => (
            <button aria-pressed={pos === p.id} className="af-pill" key={p.id} onClick={() => setPos(p.id)} type="button">
              {t(`parting${p.id[0].toUpperCase()}${p.id.slice(1)}`)}
            </button>
          ))}
        </div>
      </div>
      <svg aria-hidden="true" className="af-parting__head" viewBox="0 0 240 220">
        <defs>
          <linearGradient id={`${gid}-skin`} x1="0" x2="0.6" y1="0" y2="1">
            <stop offset="0" stopColor="#f8f0e6" />
            <stop offset="1" stopColor="#e7d5c0" />
          </linearGradient>
          <radialGradient cx="0.38" cy="0.3" id={`${gid}-hair`} r="0.85">
            <stop offset="0" stopColor={shade(hair[1], 0.12)} />
            <stop offset="0.5" stopColor={hair[0]} />
            <stop offset="1" stopColor={shade(hair[0], -0.35)} />
          </radialGradient>
          <radialGradient cx="0.5" cy="0.55" id={`${gid}-shadow`} r="0.5">
            <stop offset="0.6" stopColor="#4a341c" stopOpacity="0.16" />
            <stop offset="1" stopColor="#4a341c" stopOpacity="0" />
          </radialGradient>
        </defs>
        {/* Bodenschatten, Nase und Ohren zur Orientierung (vorn = oben) */}
        <ellipse cx={C.x} cy={C.y + 10} fill={`url(#${gid}-shadow)`} rx="104" ry="104" />
        <path d={`M${C.x - 8} 36C${C.x - 7} 28 ${C.x - 5} 23 ${C.x} 22C${C.x + 5} 23 ${C.x + 7} 28 ${C.x + 8} 36Z`} fill={`url(#${gid}-skin)`} stroke="#d7c3aa" strokeWidth="0.9" />
        <ellipse cx={C.x - RX - 1} cy={C.y - 4} fill={`url(#${gid}-skin)`} rx="7" ry="14" stroke="#d7c3aa" strokeWidth="0.9" />
        <ellipse cx={C.x + RX + 1} cy={C.y - 4} fill={`url(#${gid}-skin)`} rx="7" ry="14" stroke="#d7c3aa" strokeWidth="0.9" />
        <path d={head} fill={`url(#${gid}-skin)`} stroke="#d7c3aa" strokeWidth="0.9" />
        <path d={hairMass} fill={`url(#${gid}-hair)`} />
        {states.map((s) => (
          <g className="af-parting__state" data-on={s.id === pos || undefined} key={s.id}>
            <g fill="none" strokeLinecap="round">
              {s.lines.map((l, i) => (
                <path d={l.d} key={i} opacity={l.o} stroke={l.light ? shade(hair[2], 0.5) : shade(hair[0], -0.5)} strokeWidth={l.w} />
              ))}
            </g>
            {/* Scheitel: schmaler Streifen Kopfhaut mit dunkler Haarkante */}
            <path d={s.part} fill="none" stroke={shade(hair[0], -0.45)} strokeLinecap="round" strokeOpacity="0.6" strokeWidth="3.6" />
            <path d={s.part} fill="none" stroke="#f1e4d4" strokeLinecap="round" strokeWidth="1.8" />
          </g>
        ))}
      </svg>
      {extraImage ? (
        <figure className="af-parting__photo">
          <Image alt={extraAlt} height={400} sizes="200px" src={extraImage} width={300} />
          <figcaption className="af-note">{t("partingMore")}</figcaption>
        </figure>
      ) : null}
    </section>
  );
}
