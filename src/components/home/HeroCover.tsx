import Image, { getImageProps } from "next/image";
import type { ReactNode } from "react";
import { preload } from "react-dom";

import { Arrow } from "@/components/Arrow";
import { company } from "@/config/company";
import type { CategoryId } from "@/data/catalog";
import { Link } from "@/i18n/navigation";

import "./cover.css";
import { COVER_LANDSCAPE, COVER_PORTRAIT } from "./coverMedia";
import { emphasis } from "./emphasis";
import { Masthead } from "./Masthead";

export type CoverTexts = {
  h1: string;
  kicker: string;
  live: string;
  title: string;
  lead: string;
  ctaExtensions: string;
  ctaCustom: string;
  needsLabel: string;
  /** Bildkarten nur am Handy/Tablet hochkant; image ist dekorativ, der Linktext trägt die Bedeutung */
  needs: { id: CategoryId; image?: string | null; label: string; need: string; staged?: boolean }[];
  aiNote: string;
  /** Kleiner Hinweis im Kartenbild, wenn das Bild inszeniert ist; thumbNoteShort ist das Kürzel für die kleinen Bildchen der Leiste am Desktop */
  thumbNote: string;
  thumbNoteShort: string;
  /** Ruhiger Frageweg am Handy statt „Maßanfertigung anfragen“ (eine Hauptaktion, ein Nebenweg) */
  ask?: { href: string; label: string; note: string } | null;
  /**
   * Preiszeile im ersten Bildschirm (PAngV): „Extensions aus Echthaar ab …“, `base` = Packungsgröße und Grundpreis der
   * günstigsten Packung, `note` = USt-Hinweis und „zzgl. Versandkosten“ (PriceNote). Desktop unter dem Hauptknopf,
   * Handy als erste Zeile unter dem Bild über dem Versprechen. null, wenn keine Packung lieferbar ist.
   */
  price?: { line: string; base: string | null; note: ReactNode } | null;
};

/**
 * Titelseite im Stil eines Modemagazins: randloses Studiobild vor heller Leinenwand, links der Schriftzug „ANDREA’S / FASHION HAIR“
 * (H1, als Pfad gesetzt) als ruhige Signatur, darunter groß die Titelzeile „Wie neu geboren.“, Versprechen und Hauptknopf.
 * Danach „Wonach suchen Sie?“ mit allen Bereichen: im Querformat als Leiste unter dem Bild noch im ersten Bildschirm,
 * am Handy und Tablet hochkant als Bildkarten zum Wischen. Am Handy steht das ganze Bild wie ein Kampagnenmotiv: der
 * Schriftzug oben auf der freien Wand, Titelzeile, Knopf und Frageweg unten im Bild im Abendlicht; am Tablet hochkant
 * läuft das Bild unten ins Papier aus.
 * Kein Film, kein Client-JavaScript: das Bild ist sofort fertig (LCP), die Bewegung ist ein einmaliges ruhiges Ankommen.
 */
export function HeroCover({ t }: { t: CoverTexts }) {
  // Art Direction: Quer- und Hochformat haben je einen eigenen Ausschnitt, geladen wird nur einer
  // getImageProps setzt weder fetchpriority noch Preload (das tut nur <Image priority>): beides hier von Hand,
  // sonst entdeckt der Browser das Bild erst spät und es konkurriert mit CSS und Skripten (LCP-Verzögerung)
  const common = { alt: "", fetchPriority: "high", loading: "eager", quality: 80, sizes: "100vw" } as const;
  const wide = getImageProps({ ...common, height: 1712, src: "/assets/world/hero-wand.jpg", width: 3676 }).props;
  const tall = getImageProps({ ...common, height: 3644, src: "/assets/world/hero-wand-mobile.jpg", width: 2244 }).props;

  // Preload je Quelle mit genau der Abfrage der <source> (das genaue Gegenteil für das Querformat), damit nur ein Bild
  // geladen wird. preload() legt den Link in den <head>; ein <link> im JSX bliebe mitten im <body> stehen.
  const hint = (img: typeof wide, media: string) =>
    preload(img.src, { as: "image", fetchPriority: "high", imageSizes: img.sizes, imageSrcSet: img.srcSet, media } as Parameters<typeof preload>[1]);
  hint(tall, COVER_PORTRAIT);
  hint(wide, COVER_LANDSCAPE);

  return (
    <section aria-labelledby="hero-title" className="af-cover">
      <div className="af-cover__stage">
        <picture>
          <source height={3644} media={COVER_PORTRAIT} sizes={tall.sizes} srcSet={tall.srcSet} width={2244} />
          {/* eslint-disable-next-line jsx-a11y/alt-text -- optimiert über getImageProps, alt="" (Stimmungsbild, der Hinweis steht daneben) */}
          <img className="af-cover__img" {...wide} />
        </picture>
        <span aria-hidden="true" className="af-cover__scrim" />
      </div>
      {/* KI-Hinweis: nur kleiner Text unten links im Bild, ohne eigenen Hintergrund */}
      <p className="af-cover__note">{t.aiNote}</p>

      <div className="af-cover__copy">
        {/* Am Handy: Kopf oben auf der Wand, Titelzeile, Knopf und Frageweg unten im Bild, Versprechen unter dem Bild.
            Am Desktop sind beide Gruppen display: contents und alles steht in einer Spalte (Reihenfolge per order). */}
        <div className="af-cover__top">
          <p className="af-cover__kicker">{t.kicker}</p>
          <h1 className="af-cover__mast" id="hero-title">
            <span className="af-sr">{t.h1 || company.brandName}</span>
            <Masthead />
          </h1>
        </div>
        <div className="af-cover__head">
          <p className="af-cover__title">{emphasis(t.title)}</p>
          <div className="af-cover__actions">
            <Link className="h-btn af-cover__primary" href="/extensions">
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
        {t.price ? (
          <div className="af-cover__price">
            <p>
              {t.price.line}
              {t.price.base ? <span className="af-cover__base">{` (${t.price.base})`}</span> : null}
            </p>
            {t.price.note}
          </div>
        ) : null}
        <p className="af-cover__lead">{t.lead}</p>
      </div>

      <nav aria-labelledby="cover-lines" className="af-cover__lines">
        <p className="af-cover__live">{t.live}</p>
        <p className="af-cover__lineslabel" id="cover-lines">
          {t.needsLabel}
        </p>
        <ul>
          {t.needs.map((need, i) => (
            <li key={need.id}>
              <Link href={need.id === "extensions" ? "/extensions" : { pathname: "/kollektion", query: { kategorie: need.id } }}>
                {need.image ? (
                  <span aria-hidden="true" className="af-cover__thumb">
                    <Image alt="" fill loading="lazy" quality={70} sizes="(max-width: 759px) 64vw, (max-aspect-ratio: 9/10) 34vw, 64px" src={need.image} />
                    {need.staged ? (
                      <span className="af-cover__thumbnote">
                        <span className="af-cover__thumbnote-long">{t.thumbNote}</span>
                        <span className="af-cover__thumbnote-short">{t.thumbNoteShort}</span>
                      </span>
                    ) : null}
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
