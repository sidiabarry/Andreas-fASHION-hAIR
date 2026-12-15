import Image from "next/image";

import { Arrow } from "@/components/Arrow";
import { AmbientVideo } from "@/components/fx/AmbientVideo";
import { MotionSwitch } from "@/components/fx/MotionSwitch";
import { Link } from "@/i18n/navigation";

import { Chapter } from "../Chapter";
import { Words } from "../Words";

type BespokeTexts = {
  chapter: string;
  kicker: string;
  title: string;
  lead: string;
  stepsLabel: string;
  steps: { title: string; text: string }[];
  time: string;
  cta: string;
  imageAlt: string;
  pause: string;
};

/**
 * Kapitel II – Maßanfertigung und Handwerk: der Atelierfilm im Passepartout über die ganze Breite (Standbild sofort,
 * Film erst im Bild, angehalten bei reduzierter Bewegung), darunter links Auftakt und ein Hauptknopf, rechts die sechs
 * Schritte genau in der Reihenfolge des Formulars (System, Länge, Farbe, Struktur, Menge, Kontakt).
 */
export function Bespoke({ t, symbolImage }: { t: BespokeTexts; symbolImage: string }) {
  return (
    <section aria-labelledby="bespoke-title" className="bs" id="massanfertigung">
      <div className="af-wrap">
        <figure className="bs__film h-in">
          <div className="bs__frame">
            <Image alt={t.imageAlt} fill sizes="(max-width: 900px) 100vw, 1240px" src="/assets/world/craft-poster.jpg" />
            <AmbientVideo desktop="/assets/world/craft.mp4" mobile="/assets/world/craft-mobile.mp4" />
            <MotionSwitch className="af-motion--corner" label={t.pause} />
          </div>
          <figcaption>{symbolImage}</figcaption>
        </figure>
        <div className="bs__grid">
          <div className="bs__copy">
            <Chapter chapter={t.chapter} label={t.kicker} numeral="II" />
            <h2 className="h-title h-in" id="bespoke-title">
              <Words text={t.title} />
            </h2>
            <p className="h-lead h-in">{t.lead}</p>
            <div className="h-actions h-in">
              <Link className="h-btn h-btn--gold" href="/massanfertigung">
                <span>{t.cta}</span> <Arrow />
              </Link>
            </div>
            <p className="h-note h-in">{t.time}</p>
          </div>
          <ol aria-label={t.stepsLabel} className="bs__steps">
            {t.steps.map((s, i) => (
              <li className="h-in" key={s.title} style={{ transitionDelay: `${i * 60}ms` }}>
                <span aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
