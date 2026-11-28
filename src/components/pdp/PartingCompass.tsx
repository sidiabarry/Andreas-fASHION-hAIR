"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { useId, useMemo, useState } from "react";

import { hairColors, lerp, penStroke, rng, shade, smooth, smoothClosed, swell } from "./hairDraw";
import type { Pt } from "./hairDraw";

/**
 * Modul 14: Der Scheitel gehört der Trägerin. Drei Positionen, Zeichnung von oben auf den Kopf
 * (Nase und Ohren zur Orientierung). Lavierte Federzeichnung: vom Scheitel fallen Tuschestriche zu beiden Seiten
 * und schwingen nach hinten aus, darunter ein zarter Farbhauch in der gemessenen Haarfarbe des Stücks.
 */
const POSITIONS = [
  { id: "left", x: 98 },
  { id: "center", x: 120 },
  { id: "right", x: 142 },
] as const;

const C = { x: 120, y: 116 }; // Kopfmitte von oben
const RX = 68;
const RY = 84;
const INK = "#2b2119";
const rim = (deg: number, grow = 0): Pt => {
  const a = (deg * Math.PI) / 180;
  return [C.x + (RX + grow) * Math.cos(a), C.y + (RY + grow) * Math.sin(a)];
};
const bez = (p0: Pt, p1: Pt, p2: Pt, p3: Pt, t: number): Pt => {
  const u = 1 - t;
  return [0, 1].map((j) => u * u * u * p0[j] + 3 * u * u * t * p1[j] + 3 * u * t * t * p2[j] + t * t * t * p3[j]) as Pt;
};

/** Federstriche und Scheitel für eine Position: Strähnen laufen erst seitlich und schwingen dann nach hinten aus */
function partingState(px: number, seed: number) {
  const rand = rng(seed);
  const end: Pt = [lerp(px, C.x, 0.7), C.y + 22];
  const part: Pt[] = [[px, 42], [lerp(px, end[0], 0.3), 70], [lerp(px, end[0], 0.65), 102], end];
  const along = (t: number): Pt => {
    const i = Math.min(part.length - 2, Math.floor(t * (part.length - 1)));
    const u = t * (part.length - 1) - i;
    return [lerp(part[i][0], part[i + 1][0], u), lerp(part[i][1], part[i + 1][1], u)];
  };
  const strokes: string[] = [];
  const count = 34;
  for (let i = 0; i < count; i++) {
    for (const side of [1, -1] as const) {
      const t = Math.min(0.99, (i + 0.1 + rand() * 0.8) / count);
      const p = along(t);
      // Strich beginnt versetzt neben dem Scheitel (wie gekämmtes Haar, keine Mittelrippe)
      const start: Pt = [p[0] + side * (1.6 + rand() * 4.5), p[1] + (rand() - 0.5) * 4];
      const e = rim((side === 1 ? lerp(-30, 89, t ** 1.05) : lerp(210, 91, t ** 1.05)) + (rand() - 0.5) * 9, 1);
      const reach = Math.abs(e[0] - start[0]);
      const c1: Pt = [start[0] + side * reach * (0.35 + rand() * 0.2), start[1] + 3 + t * 12 + rand() * 4];
      const c2: Pt = [e[0] - side * reach * (0.08 + rand() * 0.1), e[1] - (e[1] - start[1]) * (0.3 + rand() * 0.12)];
      const pts = [0, 0.25, 0.5, 0.75, 1].map((k) => bez(start, c1, c2, e, k));
      // Lichtseite links leichter, Schattenseite rechts kräftiger
      const max = (side === 1 ? 0.55 : 0.38) + rand() * 0.32;
      const from = rand() * 0.2;
      strokes.push(penStroke(pts.slice(from > 0.12 ? 1 : 0), (k) => max * swell(k, 0.22, 0.3) + 0.04));
    }
  }
  return { part: smooth(part), strokes };
}

export function PartingCompass({ extraImage, extraAlt, colors }: { extraImage: string | null; extraAlt: string; colors?: string[] | null }) {
  const t = useTranslations("pdp");
  const [pos, setPos] = useState<(typeof POSITIONS)[number]["id"]>("center");
  const gid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const hair = hairColors(colors);
  const hairInk = shade(hair[0], -0.55);
  const states = useMemo(() => POSITIONS.map((p, i) => ({ id: p.id, ...partingState(p.x, 17 + i * 31) })), []);

  const head = smoothClosed(Array.from({ length: 16 }, (_, i) => rim(-90 + (360 * i) / 16, 0)));
  // Schattenseite der Kopfkontur (rechts hinten) als kräftiger Federstrich
  const shadowRim = penStroke(
    Array.from({ length: 9 }, (_, i) => rim(-30 + (150 * i) / 8, 0.5)),
    (k) => 1.6 * swell(k, 0.2, 0.25) + 0.1,
  );
  // Haaransatz vorn als weicher Bogen: die Stirn zeigt sich als schmale Sichel
  const hairMass = smoothClosed([
    [C.x, 39],
    [C.x + 22, 41],
    [C.x + 42, 49],
    ...Array.from({ length: 11 }, (_, i) => rim(-40 + (260 * (i + 1)) / 12, 3)),
    [C.x - 42, 49],
    [C.x - 22, 41],
  ]);
  const nose = penStroke(
    [
      [C.x - 8, 36],
      [C.x - 6, 27],
      [C.x, 22],
      [C.x + 6, 27],
      [C.x + 8, 36],
    ],
    (k) => 1.1 * swell(k, 0.25, 0.25) + 0.1,
  );
  const ear = (dir: 1 | -1) =>
    penStroke(
      [
        [C.x + dir * (RX - 1), C.y - 18],
        [C.x + dir * (RX + 7), C.y - 13],
        [C.x + dir * (RX + 8), C.y + 2],
        [C.x + dir * (RX + 1), C.y + 9],
      ],
      (k) => 1 * swell(k, 0.2, 0.3) + 0.1,
    );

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
          <linearGradient id={`${gid}-wash`} x1="0.2" x2="0.8" y1="0" y2="1">
            <stop offset="0" stopColor={hair[2]} />
            <stop offset="0.5" stopColor={hair[1]} />
            <stop offset="1" stopColor={hair[0]} />
          </linearGradient>
        </defs>
        <g fill={INK}>
          <path d={nose} />
          <path d={ear(1)} />
          <path d={ear(-1)} />
        </g>
        <path d={head} fill="#fffdf8" stroke={INK} strokeOpacity="0.8" strokeWidth="0.8" />
        <path d={hairMass} fill={`url(#${gid}-wash)`} opacity="0.4" />
        {states.map((s) => (
          <g className="af-parting__state" data-on={s.id === pos || undefined} key={s.id}>
            <g fill={hairInk}>
              {s.strokes.map((d, i) => (
                <path d={d} key={i} />
              ))}
            </g>
            {/* Scheitel: feine Linie Kopfhaut */}
            <path d={s.part} fill="none" stroke="#ecdcc8" strokeLinecap="round" strokeWidth="1.5" />
          </g>
        ))}
        <path d={shadowRim} fill={INK} />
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
