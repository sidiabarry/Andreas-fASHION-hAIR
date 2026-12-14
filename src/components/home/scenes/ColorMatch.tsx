import { Arrow } from "@/components/Arrow";
import { Link } from "@/i18n/navigation";

import { Words } from "../Words";

type ColorTexts = {
  kicker: string;
  title: string;
  lead: string;
  stepsLabel: string;
  steps: { title: string; text: string }[];
  customTitle: string;
  customText: string;
  cta: string;
  ctaForm: string;
};

/**
 * „Farbe und Menge bestimmen“ als Sandband über die ganze Breite: Farbabgleich in drei Schritten nebeneinander,
 * getrennt durch Haarlinien, und genau ein Hauptknopf (Foto per WhatsApp). Das Formular nimmt keine Fotos an: Der
 * Textlink startet die Anfrage deshalb ausdrücklich ohne Foto. Kein Client-Code.
 */
export function ColorMatch({ t, whatsapp, whatsappNote }: { t: ColorTexts; whatsapp: string | null; whatsappNote: string }) {
  return (
    <section aria-labelledby="color-title" className="cm">
      <div className="af-wrap cm__in">
        <header className="cm__head">
          <div className="cm__title">
            <p className="h-eyebrow h-in">{t.kicker}</p>
            <h2 className="h-title h-in" id="color-title">
              <Words text={t.title} />
            </h2>
          </div>
          <p className="h-lead h-in">{t.lead}</p>
        </header>
        <ol aria-label={t.stepsLabel} className="cm__steps">
          {t.steps.map((step, i) => (
            <li className="h-in" key={step.title} style={{ transitionDelay: `${i * 90}ms` }}>
              <span aria-hidden="true" className="cm__no">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="h-subtitle">{step.title}</h3>
              <p className="h-text">{step.text}</p>
            </li>
          ))}
        </ol>
        <div className="cm__foot h-in">
          <div className="h-actions">
            {whatsapp ? (
              <a className="h-btn h-btn--gold" data-consult="" href={whatsapp} rel="noopener noreferrer" target="_blank">
                <span>{t.cta}</span> <Arrow />
                <span className="af-sr"> ({whatsappNote})</span>
              </a>
            ) : null}
            <Link className={whatsapp ? "h-link" : "h-btn h-btn--gold"} href={{ pathname: "/anfrage", query: { thema: "extensions" } }}>
              {whatsapp ? t.ctaForm : <span>{t.ctaForm}</span>}
            </Link>
          </div>
          <p className="h-note cm__own">
            <em>{t.customTitle}</em> {t.customText}
          </p>
        </div>
      </div>
    </section>
  );
}
