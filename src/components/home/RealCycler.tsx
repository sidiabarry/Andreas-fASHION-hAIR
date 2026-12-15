"use client";

import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";

import { MotionSwitch } from "@/components/fx/MotionSwitch";

import { useCycle } from "./useCycle";

export type Shot = { src: string; alt: string; label: string; text: string; focus: string };

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Langsame Kamerafahrten über die Tafeln der Methoden (Kupferstich-SVG, im Passepartout auf Papier). Rechts das
 * Register: Methode als Wort, darunter eine Haarlinie, die sich als Fortschritt füllt, und der Satz zur gewählten
 * Methode. Jede Zeile ist zugleich Sprungmarke. `head`, `more` und `legend` (Schlüssel I–III unter der Tafel) kommen
 * vom Server und stehen in der rechten Spalte bzw. im Passepartout. `pause`: Pause-Schalter in der Ecke der Tafel
 * (WCAG 2.2.2), hält Kamerafahrt und Wechsel an.
 */
export function RealCycler({ shots, progress, head, more, legend, pause }: { shots: Shot[]; progress: string[]; head?: ReactNode; more?: ReactNode; legend?: ReactNode; pause?: string }) {
  const { index, ref, running, select } = useCycle<HTMLDivElement>(shots.length, 6200);
  return (
    <div className="real__stage" data-running={running || undefined} ref={ref}>
      <figure className="real__frame h-in">
        <div className="real__plates">
          {shots.map((shot, i) => (
            <div className="real__shot" data-on={i === index || undefined} key={shot.src} style={{ "--focus": shot.focus } as CSSProperties}>
              {/* SVG-Tafeln ohne Bildoptimierung (wie MethodDiagram); als Datei gecacht, nicht inline */}
              <Image alt={i === index ? shot.alt : ""} aria-hidden={i !== index || undefined} fill sizes="(max-width: 900px) 100vw, 42vw" src={shot.src} unoptimized={shot.src.endsWith(".svg")} />
            </div>
          ))}
          {pause ? <MotionSwitch className="af-motion--corner" label={pause} /> : null}
        </div>
        {legend ? <figcaption className="real__legend">{legend}</figcaption> : null}
      </figure>
      <div className="real__side">
        {head}
        <ol className="real__captions h-in">
          {shots.map((shot, i) => (
            <li data-on={i === index || undefined} key={shot.label}>
              <button aria-current={i === index || undefined} onClick={() => select(i)} type="button">
                <span aria-hidden="true" className="real__no">
                  {pad(i + 1)}
                </span>
                <span className="real__label">
                  {shot.label}
                  <span className="af-sr">. {progress[i]}</span>
                </span>
                <span aria-hidden="true" className="methods__bar">
                  <span key={`${index}-${running}`} />
                </span>
              </button>
              <p className="real__text">{shot.text}</p>
            </li>
          ))}
        </ol>
        {more}
      </div>
    </div>
  );
}
