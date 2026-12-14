import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";

import { Arrow } from "@/components/Arrow";
import { Link } from "@/i18n/navigation";

import { Chapter } from "../Chapter";
import { Words } from "../Words";

export type ExtPiece = { slug: string; image: string; name: string; color: string; price: string; unit: string | null };

export type ExtTexts = {
  chapter: string;
  kicker: string;
  title: string;
  lead: string;
  methodsLabel: string;
  methods: string[];
  methodsNote: string;
  cta: string;
  salon: string;
  imageNote: string;
  galleryLabel: string;
};

/**
 * Kapitel I – Extensions (Hauptverkauf). Links eine ruhige, mitlaufende Textspalte mit genau einem Hauptknopf, rechts
 * die Studioaufnahmen als Vitrine im Wechselschritt: randlos auf Sand, darunter Name, Farbe, Preis und Grundpreis
 * (PAngV). Die sieben Methoden stehen einmal als schlichte Textzeile; erklärt werden sie im nächsten Abschnitt.
 * Am Handy wird die Vitrine zur Wischreihe.
 */
export function ExtensionsChapter({ t, pieces, priceNote }: { t: ExtTexts; pieces: ExtPiece[]; priceNote: ReactNode }) {
  return (
    <section aria-labelledby="ext-title" className="xc" id="extensions">
      <div className="af-wrap xc__grid">
        <header className="xc__head">
          <Chapter chapter={t.chapter} label={t.kicker} numeral="I" />
          <h2 className="h-title h-in" id="ext-title">
            <Words text={t.title} />
          </h2>
          <p className="h-lead h-in">{t.lead}</p>
          <ul aria-label={t.methodsLabel} className="xc__methods h-in">
            {t.methods.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
          <div className="h-actions h-in">
            <Link className="h-btn h-btn--gold" href="/extensions">
              <span>{t.cta}</span> <Arrow />
            </Link>
            <Link className="h-link" href={{ pathname: "/anfrage", query: { thema: "salon" } }}>
              {t.salon}
            </Link>
          </div>
        </header>

        <div className="xc__shelf">
          <ul aria-label={t.galleryLabel} className="xc__gallery">
            {pieces.map((p, i) => (
              <li className="xp h-in" key={p.slug} style={{ "--k": i } as CSSProperties}>
                <Link className="xp__media" href={`/produkt/${p.slug}`}>
                  {/* Der Bildtext ist zugleich der Name des Links (Suchmaschinen und Screenreader) */}
                  <Image alt={`${p.name}, ${p.color}`} height={1600} sizes="(max-width: 900px) 72vw, (max-width: 1240px) 28vw, 360px" src={p.image} width={1200} />
                </Link>
                <div className="xp__body">
                  <h3 className="xp__name">
                    <Link href={`/produkt/${p.slug}`}>{p.name}</Link>
                  </h3>
                  <p className="xp__color">{p.color}</p>
                  <p className="xp__price">{p.price}</p>
                  {p.unit ? <p className="xp__unit">{p.unit}</p> : null}
                </div>
              </li>
            ))}
          </ul>
          <div className="xc__fine">
            <p>{t.imageNote}</p>
            <p>{priceNote}</p>
            <p>{t.methodsNote}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
