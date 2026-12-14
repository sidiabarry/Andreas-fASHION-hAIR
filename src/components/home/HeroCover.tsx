import Image, { getImageProps } from "next/image";

import { Arrow } from "@/components/Arrow";
import { company } from "@/config/company";
import type { CategoryId } from "@/data/catalog";
import { Link } from "@/i18n/navigation";

import "./cover.css";
import { COVER_PORTRAIT } from "./coverMedia";
import { emphasis } from "./emphasis";
import { Masthead } from "./Masthead";

export type CoverTexts = {
  kicker: string;
  live: string;
  title: string;
  lead: string;
  ctaExtensions: string;
  ctaCustom: string;
  needsLabel: string;
  /** image: Bildkarte am Handy (dekorativ, der Linktext trägt die Bedeutung); am Desktop nicht geladen */
  needs: { id: CategoryId; image?: string | null; label: string; need: string; staged?: boolean }[];
  aiNote: string;
  /** Kleiner Hinweis im Kartenbild, wenn das Bild inszeniert ist */
  thumbNote: string;
  /** Ruhiger Frageweg am Handy statt „Maßanfertigung anfragen“ (eine Hauptaktion, ein Nebenweg) */
  ask?: { href: string; label: string; note: string } | null;
};

/**
 * Titelseite im Stil eines Modemagazins: randloses Bild im Fensterlicht, links der Schriftzug „ANDRÉIA’S / FASHION HAIR“
 * (H1, als Pfad gesetzt), darunter die Titelzeile „Wie neu geboren.“, Versprechen und Hauptknopf; unten die Bedarfe als
 * nummerierte Titelzeilen auf hellem Glas. Am Handy steht der Schriftzug über dem Kopf, Text und Knopf folgen darunter.
 * Kein Film, kein Client-JavaScript: das Bild ist sofort fertig (LCP), die Bewegung ist ein einmaliges ruhiges Ankommen.
 */
export function HeroCover({ t }: { t: CoverTexts }) {
  // Art Direction: Quer- und Hochformat haben je einen eigenen Ausschnitt, geladen wird nur einer
  const common = { alt: "", priority: true, quality: 80, sizes: "100vw" } as const;
  const wide = getImageProps({ ...common, height: 1125, src: "/assets/world/hero-cover.jpg", width: 2000 }).props;
  const tall = getImageProps({ ...common, height: 1790, src: "/assets/world/hero-cover-mobile.jpg", width: 1080 }).props;

  return (
    <section aria-labelledby="hero-title" className="af-cover" data-fx="dust" data-fx-a="0.14" data-fx-ma="0.08" data-fx-s="1">
      <div className="af-cover__stage">
        <picture>
          <source height={1790} media={COVER_PORTRAIT} sizes={tall.sizes} srcSet={tall.srcSet} width={1080} />
          {/* eslint-disable-next-line jsx-a11y/alt-text -- optimiert über getImageProps, alt="" (Stimmungsbild, der Hinweis steht daneben) */}
          <img className="af-cover__img" {...wide} />
        </picture>
        <span aria-hidden="true" className="af-cover__scrim" />
      </div>
      {/* KI-Hinweis: nur kleiner Text unten links im Bild, ohne eigenen Hintergrund */}
      <p className="af-cover__note">{t.aiNote}</p>

      <div className="af-cover__copy">
        {/* Am Handy: Kopf oben auf dem Bild, Titelzeile und Knopf unten auf dem Bild, Versprechen darunter auf Elfenbein.
            Am Desktop sind beide Gruppen display: contents und alles steht in einer Spalte (Reihenfolge per order). */}
        <div className="af-cover__top">
          <p className="af-cover__kicker">{t.kicker}</p>
          <h1 className="af-cover__mast" id="hero-title">
            <span className="af-sr">{company.brandName}</span>
            <Masthead />
          </h1>
        </div>
        <div className="af-cover__head">
          <p className="af-cover__title">{emphasis(t.title)}</p>
          <div className="af-cover__actions">
            <Link className="h-btn af-cover__primary" data-magnetic="" href="/extensions">
              <span>{t.ctaExtensions}</span> <Arrow />
            </Link>
            <Link className="h-link af-cover__custom" data-has-ask={t.ask ? "" : undefined} href="/massanfertigung">
              {t.ctaCustom}
            </Link>
            {t.ask ? (
              <a className="h-link af-cover__ask" href={t.ask.href} rel="noopener noreferrer" target="_blank">
                {t.ask.label}
                <span className="af-sr"> ({t.ask.note})</span>
              </a>
            ) : null}
          </div>
        </div>
        <p className="af-cover__lead">{t.lead}</p>
      </div>

      <nav aria-labelledby="cover-lines" className="af-cover__lines">
        <p className="af-cover__live">
          <span aria-hidden="true" className="af-cover__dot" />
          {t.live}
        </p>
        <p className="af-cover__lineslabel" id="cover-lines">
          {t.needsLabel}
        </p>
        <ul>
          {t.needs.map((need, i) => (
            <li key={need.id}>
              <Link href={need.id === "extensions" ? "/extensions" : { pathname: "/kollektion", query: { kategorie: need.id } }}>
                {need.image ? (
                  <span aria-hidden="true" className="af-cover__thumb">
                    <Image alt="" fill loading="lazy" quality={70} sizes="(max-width: 759px) 64vw, (max-aspect-ratio: 9/10) 34vw, 1px" src={need.image} />
                    {need.staged ? <span className="af-cover__thumbnote">{t.thumbNote}</span> : null}
                  </span>
                ) : null}
                <span aria-hidden="true" className="af-cover__no">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="af-cover__cat">{need.label}</span>
                <span className="af-cover__need">
                  {need.need}
                  <Arrow />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </section>
  );
}
