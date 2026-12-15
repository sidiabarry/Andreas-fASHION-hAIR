import Image from "next/image";

import { Arrow } from "@/components/Arrow";
import { HairStage } from "@/components/fx/HairStage";
import { Logo } from "@/components/Logo";
import { company } from "@/config/company";
import { Link } from "@/i18n/navigation";

import { Words } from "../Words";

type BridgeTexts = { kicker: string; title: string; quote: string; by: string; phoenix: string; cta: string; imageAlt: string };

/**
 * Die Frau hinter der Manufaktur: redaktionelle Doppelseite direkt nach der Auswahl. Links das echte Porträt
 * (unbearbeitet, wie auf „Über Andrea“) über die volle Höhe des Bandes, rechts Titel, ihr Satz groß in der
 * Display-Antiqua (wie das Phönix-Zitat auf der Über-Seite) und der Phönix als Zeichen für Vorher und Nachher.
 * Am Handy steht das Porträt fast randlos vor dem Text. Die lange Geschichte bleibt auf der Über-Seite.
 * Sprungmarke #geschichte für ältere Links.
 */
export function Bridge({ t }: { t: BridgeTexts }) {
  return (
    <section aria-labelledby="bridge-title" className="ab" id="geschichte">
      <div className="af-wrap ab__grid">
        <figure className="ab__media">
          <Image alt={t.imageAlt} fill quality={80} sizes="(max-width: 760px) 100vw, (max-width: 1080px) 40vw, 540px" src="/assets/content/andreia.jpg" />
        </figure>
        <div className="ab__copy">
          <header className="ab__head">
            <p className="h-eyebrow h-in">{t.kicker}</p>
            <h2 className="ab__title h-in" id="bridge-title">
              {t.title}
            </h2>
          </header>
          <figure className="ab__quote h-in">
            <blockquote>{t.quote}</blockquote>
            <figcaption>{t.by}</figcaption>
          </figure>
          <div className="ab__foot h-in">
            <p className="ab__phoenix">
              <Logo size={28} variant="mark" />
              <span>{t.phoenix}</span>
            </p>
            <Link className="h-link" href="/ueber-andrea">
              {t.cta} <Arrow />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

type ConcernTexts = { title: string; lead: string; items: { q: string; a: string }[]; all: string };

/**
 * Drei häufige Fragen (Lieferung, Passform, Zahlung) als Akkordeon auf einem Sandband, ohne Client-Code
 * (`<details>`). Alle weiteren Fragen auf /fragen; die persönliche Beratung lädt der Abschluss ein.
 */
export function Concerns({ t }: { t: ConcernTexts }) {
  return (
    <section aria-labelledby="concerns-title" className="concerns" id="fragen">
      <div className="af-wrap concerns__grid">
        <header className="concerns__head">
          <h2 className="h-title h-in" id="concerns-title">
            <Words text={t.title} />
          </h2>
          <p className="h-lead h-in">{t.lead}</p>
          <Link className="h-link h-in" href="/fragen">
            {t.all} <Arrow />
          </Link>
        </header>
        <div className="concerns__list h-in">
          {t.items.map((item) => (
            <details className="concerns__item" key={item.q} name="home-faq">
              <summary>
                <h3>{item.q}</h3>
                <span aria-hidden="true" className="concerns__plus" />
              </summary>
              <p>{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

type CloseTexts = { title: string; lead: string; imageAlt: string; cta: string; form: string; visitTitle: string; pause: string };

/**
 * Abschluss „Wie neu geboren“ als dunkles Band: Haar fällt als Vorhang und ordnet sich zum Phönix (WebGL, nur im Bild
 * und bei erlaubter Bewegung; sonst Phönix aus Haar als Bild). Statt der zwei Wege aus dem Titelbild eine Einladung
 * zur persönlichen Beratung, per WhatsApp oder im Atelier.
 */
export function Close({ t, symbolImage, hours, whatsapp, whatsappNote }: { t: CloseTexts; symbolImage: string; hours: string; whatsapp: string | null; whatsappNote: string }) {
  const a = company.address;
  return (
    <section aria-labelledby="close-title" className="close">
      <HairStage my={0.3} mscale={0.95} pause={t.pause} scale={0.7} x={0.7} y={0.56} />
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
          {whatsapp ? (
            <a className="h-btn h-btn--light" data-consult="" href={whatsapp} rel="noopener noreferrer" target="_blank">
              <span>{t.cta}</span> <Arrow />
              <span className="af-sr"> ({whatsappNote})</span>
            </a>
          ) : null}
          <Link className={whatsapp ? "h-link" : "h-btn h-btn--light"} data-consult="" href="/anfrage">
            {whatsapp ? t.form : <span>{t.form}</span>}
          </Link>
        </div>
        <p className="close__visit h-in">
          <span className="close__visit-title">{t.visitTitle}</span>
          <span>
            {a.street}, {a.postalCode} {a.city}
          </span>
          <span>{hours}</span>
        </p>
      </div>
    </section>
  );
}
