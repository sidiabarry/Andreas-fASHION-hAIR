"use client";

import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";

import { useCycle } from "./useCycle";

export type Shot = { src: string; alt: string; label: string; text: string; focus: string };

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * „Sieht man das?“ – langsame Kamerafahrten über echte Detailaufnahmen (Ken Burns). Rechts das Register: Methode als
 * Wort, darunter eine Haarlinie, die sich als Fortschritt füllt, und der Satz zur gewählten Methode. Jede Zeile ist
 * zugleich Sprungmarke. `head` und `more` kommen vom Server (Überschrift, Textlink) und stehen in der rechten Spalte.
 */
export function RealCycler({ shots, progress, head, more }: { shots: Shot[]; progress: string[]; head?: ReactNode; more?: ReactNode }) {
  const { index, ref, running, select } = useCycle<HTMLDivElement>(shots.length, 6200);
  return (
    <div className="real__stage" data-running={running || undefined} ref={ref}>
      <div className="real__frame h-in">
        {shots.map((shot, i) => (
          <div className="real__shot" data-on={i === index || undefined} key={shot.src} style={{ "--focus": shot.focus } as CSSProperties}>
            <Image alt={i === index ? shot.alt : ""} aria-hidden={i !== index || undefined} fill sizes="(max-width: 900px) 100vw, 42vw" src={shot.src} />
          </div>
        ))}
      </div>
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
