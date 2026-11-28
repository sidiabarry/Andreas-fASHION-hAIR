"use client";

import { useTranslations } from "next-intl";
import { useId, useMemo } from "react";

import { useShopPrefs } from "@/components/site/ShopPreferences";

import { curtainPen, hairColors, lerp, penStroke, rng, shade, smoothClosed, swell } from "./hairDraw";
import type { Pt } from "./hairDraw";

/**
 * Modul 10: Wie fällt das Haar bei mir? Körpergröße einstellen, die Figur zeigt, wo die Spitzen liegen.
 * Orientierung nach Körperproportionen (Anteile der Körpergröße); das Haar fällt über die Kopfform,
 * deshalb werden 5 cm von der gemessenen Länge abgezogen.
 * Gezeichnet als lavierte Federzeichnung (Croquis): Tuschestriche, die an- und abschwellen, und ein zarter
 * Farbhauch in der gemessenen Haarfarbe des Stücks.
 */
const ZONES = [
  { key: "zoneChin", max: 0.13, ruler: "rulerChin" },
  { key: "zoneShoulder", max: 0.178, ruler: "rulerShoulder" },
  { key: "zoneCollar", max: 0.215, ruler: "rulerCollar" },
  { key: "zoneChest", max: 0.285, ruler: "rulerChest" },
] as const;

export function zoneKey(lengthCm: number, heightCm: number): string {
  const drop = Math.max(0, lengthCm - 5) / heightCm;
  return ZONES.find((zone) => drop <= zone.max)?.key ?? "zoneWaist";
}

// Zeichnung: 1 cm = 3,6 Einheiten; Scheitelpunkt bei y = 14; Figur bei x = 116, Skala rechts
const K = 3.6;
const TOP = 14;
const CX = 116;
const RULER_X = 226;
const INK = "#2b2119";

function figure(height: number, lengthCm: number) {
  const y = (cm: number) => TOP + cm * K;
  const H = height;
  const headW = H * 0.094 * K;
  const headH = H * 0.13 * K;
  const chinY = TOP + headH;
  const neckW = H * 0.06 * K;
  const shoulderY = y(H * 0.182);
  const shoulderW = H * 0.25 * K;
  const armpitY = y(H * 0.235);
  const chestW = H * 0.19 * K;
  const waistY = y(H * 0.385);
  const waistW = H * 0.152 * K;
  const hipY = y(H * 0.5);
  const hipW = H * 0.21 * K;
  const tipY = y(Math.max(0, lengthCm - 5));

  const mirror = (pts: Pt[]): Pt[] => pts.map(([x, yy]) => [2 * CX - x, yy]);

  // Kopf (Frisierpuppe, ohne Gesichtszüge): Fläche für den Papiergrund, Kontur als zwei Federstriche
  const headRight: Pt[] = [
    [CX, TOP],
    [CX + headW * 0.36, TOP + headH * 0.06],
    [CX + headW / 2, TOP + headH * 0.32],
    [CX + headW * 0.48, TOP + headH * 0.6],
    [CX + headW * 0.36, TOP + headH * 0.86],
  ];
  const head = smoothClosed([...headRight, [CX, chinY], ...mirror(headRight.slice(1)).reverse()]);
  const jaw = (dir: 1 | -1, w: number) =>
    penStroke(
      [
        [CX + dir * headW * 0.48, TOP + headH * 0.5],
        [CX + dir * headW * 0.46, TOP + headH * 0.68],
        [CX + dir * headW * 0.33, TOP + headH * 0.88],
        [CX, chinY],
      ],
      (t) => w * swell(t, 0.2, 0.3) + 0.1,
    );

  // Hals, Schultern, Arme, Oberkörper als offene Federstriche (rechts kräftiger: Licht von links)
  const side = (dir: 1 | -1) => {
    const x = (dx: number) => CX + dir * dx;
    const heavy = dir === 1 ? 1 : 0.68;
    const pen = (pts: Pt[], w: number, a = 0.12, b = 0.3) => penStroke(pts, (t) => w * heavy * swell(t, a, b) + 0.12);
    return [
      pen(
        [
          [x(neckW / 2), chinY - headH * 0.1],
          [x(neckW / 2 + 1), shoulderY - 14],
          [x(shoulderW / 2 - 20), shoulderY - 3],
          [x(shoulderW / 2 - 4), shoulderY + 6],
          [x(shoulderW / 2 + 2), shoulderY + 18],
          [x(shoulderW / 2 + 3), armpitY + 30],
          [x(shoulderW / 2 + 2), waistY],
          [x(shoulderW / 2 + 5), 312],
        ],
        1.8,
        0.06,
        0.12,
      ),
      pen(
        [
          [x(chestW / 2 - 1), armpitY + 14],
          [x(shoulderW / 2 - 11), waistY],
          [x(shoulderW / 2 - 12), 312],
        ],
        1.05,
      ),
      pen(
        [
          [x(chestW / 2 + 1), armpitY + 6],
          [x(chestW / 2 - 1), (armpitY + waistY) / 2],
          [x(waistW / 2), waistY],
          [x(hipW / 2), hipY],
          [x(hipW / 2 + 2), 312],
        ],
        1.15,
      ),
    ];
  };
  const body = [...side(1), ...side(-1)];
  // Schattenschraffur rechts an Hals und Taille
  const hatch: string[] = [];
  for (let k = 0; k < 6; k++) {
    const x0 = CX + neckW / 2 - 3 - k * 1.1;
    const y0 = chinY + 3 + k * 3.4;
    hatch.push(penStroke([[x0, y0], [x0 + 2.5, y0 + 5]], (t) => 0.7 * swell(t, 0.3, 0.3)));
  }
  for (let k = 0; k < 9; k++) {
    const x0 = CX + waistW / 2 - 3 - k * 0.3;
    const y0 = waistY - 26 + k * 5.2;
    hatch.push(penStroke([[x0, y0], [x0 - 5, y0 + 7]], (t) => 0.62 * swell(t, 0.3, 0.3)));
  }

  // Haar: zwei Bahnen vom Mittelscheitel über den Kopf, um das Gesicht, über die Schultern nach vorn
  const rand = rng(Math.round(height * 7 + lengthCm * 13));
  const below = (yy: number) => yy < tipY - 6;
  const innerR: Pt[] = [
    [CX + 1.2, TOP + headH * 0.17],
    [CX + headW * 0.26, TOP + headH * 0.2],
    [CX + headW / 2 - 5, TOP + headH * 0.4],
    [CX + headW / 2 - 7, TOP + headH * 0.68],
    ...(below(chinY + 6) ? ([[CX + neckW / 2 + 3, chinY + 6]] as Pt[]) : []),
    ...(below(shoulderY + 12) ? ([[CX + neckW / 2 + 7, shoulderY + 12]] as Pt[]) : []),
    ...(below(armpitY + 6) ? ([[CX + neckW / 2 + 9, armpitY + 6]] as Pt[]) : []),
  ];
  const outerR: Pt[] = [
    [CX + 1.2, TOP - 2.5],
    [CX + headW * 0.4, TOP + headH * 0.04],
    [CX + headW / 2 + 5, TOP + headH * 0.34],
    [CX + headW / 2 + 7, TOP + headH * 0.72],
    ...(below(shoulderY - 2) ? ([[CX + headW / 2 + 16, shoulderY - 2]] as Pt[]) : []),
    ...(below(shoulderY + 22) ? ([[CX + headW / 2 + 27, shoulderY + 22]] as Pt[]) : []),
    ...(below(armpitY + 16) ? ([[CX + headW / 2 + 27, armpitY + 16]] as Pt[]) : []),
  ];
  const lastIn = innerR[innerR.length - 1];
  const lastOut = outerR[outerR.length - 1];
  const tipR: Pt = [lerp(lastIn[0], lastOut[0], 0.5) + 2, Math.max(tipY, lastOut[1] + 6)];
  // Haar zwischen letzter Stützstelle und Spitze ergänzen, damit lange Längen weich auslaufen
  if (tipR[1] - lastOut[1] > 40) {
    outerR.push([lastOut[0] - 1, lerp(lastOut[1], tipR[1], 0.6)]);
    innerR.push([lastIn[0] + 1, lerp(lastIn[1], tipR[1], 0.55)]);
  }
  const right = curtainPen(innerR, outerR, tipR, rand, 11, 1.1);
  const left = curtainPen(mirror(innerR), mirror(outerR), mirror([tipR])[0], rand, 11, 0.8);

  return { body, chinY, hatch, head, headH, jaw, left, right, tipY, y };
}

export function HeightSimulator({ lengthCm, colors }: { lengthCm: number; colors?: string[] | null }) {
  const t = useTranslations("pdp");
  const prefs = useShopPrefs();
  const id = useId();
  const height = prefs.heightCm ?? 165;
  const zone = zoneKey(lengthCm, height);
  const hair = hairColors(colors);
  const f = useMemo(() => figure(height, lengthCm), [height, lengthCm]);
  const gid = id.replace(/[^a-zA-Z0-9]/g, "");
  const marks = [...ZONES.map((z) => ({ at: z.max, key: z.key, ruler: z.ruler })), { at: 0.385, key: "zoneWaist", ruler: "rulerWaist" }];
  const hairInk = shade(hair[0], -0.55);

  return (
    <div className="af-pdp__helper-body">
      <label className="af-pdp__slider" htmlFor={id}>
        <span>{t("heightLabel")}</span>
        <output htmlFor={id}>{prefs.length(height)}</output>
      </label>
      <input id={id} max={185} min={150} onChange={(event) => prefs.setHeightCm(Number(event.target.value))} step={1} type="range" value={height} />
      <svg aria-hidden="true" className="af-pdp__figure" viewBox="0 0 340 300">
        <defs>
          <linearGradient gradientUnits="userSpaceOnUse" id={`${gid}-wash`} x1="0" x2="0" y1={TOP} y2={Math.max(f.tipY, TOP + 60)}>
            <stop offset="0" stopColor={hair[0]} />
            <stop offset="0.5" stopColor={hair[1]} />
            <stop offset="1" stopColor={hair[2]} />
          </linearGradient>
          <linearGradient gradientUnits="userSpaceOnUse" id={`${gid}-fade`} x1="0" x2="0" y1="236" y2="300">
            <stop offset="0" stopColor="#fff" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          <mask height="300" id={`${gid}-bodyfade`} maskUnits="userSpaceOnUse" width="340" x="0" y="0">
            <rect fill={`url(#${gid}-fade)`} height="300" width="340" />
          </mask>
        </defs>

        <g mask={`url(#${gid}-bodyfade)`}>
          <g fill={INK}>
            {f.body.map((d, i) => (
              <path d={d} key={i} />
            ))}
            <g opacity="0.55">
              {f.hatch.map((d, i) => (
                <path d={d} key={i} />
              ))}
            </g>
          </g>
          <path d={f.head} fill="#fffdf8" />
          <g fill={INK}>
            <path d={f.jaw(1, 1.3)} />
            <path d={f.jaw(-1, 0.8)} />
          </g>
          {[f.right, f.left].map((c, i) => (
            <g key={i}>
              <path d={c.mass} fill="#fffdf8" />
              <path d={c.mass} fill={`url(#${gid}-wash)`} opacity="0.42" />
              <g fill={hairInk}>
                {c.strokes.map((d, j) => (
                  <path d={d} key={j} />
                ))}
                <path d={c.contour} />
              </g>
            </g>
          ))}
        </g>

        {/* Skala rechts: Zonen nach Körperproportionen, aktuelle Zone in Gold */}
        <path d={`M${RULER_X} ${TOP}V288`} stroke="var(--af-gold)" strokeOpacity="0.45" strokeWidth="0.8" />
        {marks.map((mk) => {
          const yy = f.y(height * mk.at);
          if (yy > 292) return null;
          const on = mk.key === zone;
          return (
            <g key={mk.key}>
              <path d={`M${RULER_X - 5} ${yy}h10`} stroke={on ? "var(--af-gold)" : "var(--af-field-line)"} strokeWidth={on ? 1.6 : 0.9} />
              <text className="af-pdp__ruler" data-on={on || undefined} dominantBaseline="middle" x={RULER_X + 10} y={yy}>
                {t(mk.ruler)}
              </text>
            </g>
          );
        })}

        {/* Spitzen: goldene Linie quer über die Figur bis zur Skala */}
        <path d={`M18 ${f.tipY}H${RULER_X}`} stroke="var(--af-gold)" strokeDasharray="3 4" strokeWidth="1.1" />
        <circle cx={RULER_X} cy={f.tipY} fill="var(--af-gold)" r="3" />
        <text className="af-pdp__ruler af-pdp__ruler--len" x="18" y={f.tipY - 7}>
          {prefs.length(lengthCm)}
        </text>
      </svg>
      <p aria-live="polite" className="af-pdp__result">
        {t("heightResult", { height: prefs.length(height), length: prefs.length(lengthCm), zone: t(zone) })}
      </p>
      <p className="af-note">{t("heightNote")}</p>
    </div>
  );
}
