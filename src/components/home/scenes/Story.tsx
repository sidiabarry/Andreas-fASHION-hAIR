import Image from "next/image";

import { Arrow } from "@/components/Arrow";
import { HairStage } from "@/components/fx/HairStage";
import { Logo } from "@/components/Logo";
import { company } from "@/config/company";
import { Link } from "@/i18n/navigation";

import { Words } from "../Words";

type HandTexts = { kicker: string; title: string; lead: string; quote: string; by: string; cta: string; visitTitle: string; visitCta: string; imageAlt: string };

/**
 * Die Hand dahinter: Andréias echtes Porträt (unbearbeitet, wie auf „Über Andréia“), daneben ihre Erfahrung, ihr Satz
 * und der Weg zu ihrer Geschichte; darunter, durch eine Haarlinie getrennt, der Besuch im Atelier.
 */
export function Hand({ t, hours, whatsapp, whatsappNote }: { t: HandTexts; hours: string; whatsapp: string | null; whatsappNote: string }) {
  const a = company.address;
  return (
    <section aria-labelledby="hand-title" className="hand">
      <div className="af-wrap hand__grid">
        <figure className="hand__media h-in">
          <Image alt={t.imageAlt} fill quality={80} sizes="(max-width: 900px) 100vw, 40vw" src="/assets/content/andreia.jpg" />
        </figure>
        <div className="hand__copy">
          <p className="h-eyebrow h-in">{t.kicker}</p>
          <h2 className="h-title h-in" id="hand-title">
            <Words text={t.title} />
          </h2>
          <p className="h-lead h-in">{t.lead}</p>
          <figure className="hand__quote h-in">
            <Logo size={30} variant="mark" />
            <blockquote>{t.quote}</blockquote>
            <figcaption>{t.by}</figcaption>
          </figure>
          <div className="h-actions h-in">
            <Link className="h-btn h-btn--gold" href="/ueber-andrea">
              <span>{t.cta}</span> <Arrow />
            </Link>
          </div>
          <div className="hand__visit h-in">
            <h3 className="h-subtitle">{t.visitTitle}</h3>
            <address>
              {a.street}, {a.postalCode} {a.city}
              <br />
              {hours}
            </address>
            {whatsapp ? (
              <a className="h-link" href={whatsapp} rel="noopener noreferrer" target="_blank">
                {t.visitCta} <Arrow />
                <span className="af-sr"> ({whatsappNote})</span>
              </a>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}

type ConcernTexts = { title: string; lead: string; items: { q: string; a: string }[]; returnsLink: string; cta: string };

/**
 * Alle Bedenken offen sichtbar (kein Akkordeon) auf einem Sandband: links mitlaufend Überschrift und ein Hauptknopf,
 * rechts die Fragen als Register mit Haarlinien.
 */
export function Concerns({ t, whatsapp, whatsappNote }: { t: ConcernTexts; whatsapp: string | null; whatsappNote: string }) {
  return (
    <section aria-labelledby="concerns-title" className="concerns" id="fragen">
      <div className="af-wrap concerns__grid">
        <header className="concerns__head">
          <h2 className="h-title h-in" id="concerns-title">
            <Words text={t.title} />
          </h2>
          <p className="h-lead h-in">{t.lead}</p>
          <div className="h-actions h-in">
            {whatsapp ? (
              <a className="h-btn h-btn--gold" href={whatsapp} rel="noopener noreferrer" target="_blank">
                <span>{t.cta}</span> <Arrow />
                <span className="af-sr"> ({whatsappNote})</span>
              </a>
            ) : (
              <Link className="h-btn h-btn--gold" href="/anfrage">
                <span>{t.cta}</span> <Arrow />
              </Link>
            )}
            <Link className="h-link" href="/widerruf">
              {t.returnsLink}
            </Link>
          </div>
        </header>
        <dl className="concerns__list">
          {t.items.map((item) => (
            <div className="concerns__item h-in" key={item.q}>
              <dt>{item.q}</dt>
              <dd>{item.a}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

/**
 * Abschluss „Wie neu geboren“ als dunkles Band über die ganze Breite: Haar fällt als Vorhang und ordnet sich zum Phönix
 * (WebGL, nur im Bild und bei erlaubter Bewegung). Ohne WebGL oder bei reduzierter Bewegung: Phönix aus Haar als Bild.
 */
export function Close({ t, ctaExtensions, ctaCustom, symbolImage }: { t: { title: string; lead: string; imageAlt: string }; ctaExtensions: string; ctaCustom: string; symbolImage: string }) {
  return (
    <section aria-labelledby="close-title" className="close">
      <HairStage my={0.3} mscale={0.95} scale={0.7} x={0.7} y={0.56} />
      <div className="close__media">
        <Image alt={t.imageAlt} fill sizes="100vw" src="/assets/content/phoenix.jpg" />
        <span className="close__note">{symbolImage}</span>
      </div>
      <div className="af-wrap close__in">
        <Logo size={48} variant="mark" />
        <h2 className="h-title h-title--xl h-in" id="close-title">
          <Words text={t.title} />
        </h2>
        <p className="h-lead h-in">{t.lead}</p>
        <div className="h-actions h-in">
          <Link className="h-btn h-btn--light" href="/extensions">
            <span>{ctaExtensions}</span> <Arrow />
          </Link>
          <Link className="h-link" href="/massanfertigung">
            {ctaCustom}
          </Link>
        </div>
      </div>
    </section>
  );
}
