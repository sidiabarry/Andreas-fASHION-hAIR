import Image from "next/image";
import type { ComponentProps, CSSProperties, ReactNode } from "react";

import { Arrow } from "@/components/Arrow";
import { Link } from "@/i18n/navigation";
import { tieUnits } from "@/lib/tieUnits";

import { Chapter } from "../Chapter";
import { Words } from "../Words";

type Href = ComponentProps<typeof Link>["href"];

/** Ein Beispielstück je Bereich: Bild, Name, Farbe, Preis, eine Angabe aus dem Katalog und der Weg zu allen Stücken. */
export type PickedPiece = {
  slug: string;
  category: string;
  image: string;
  alt: string;
  name: string;
  color: string;
  price: string;
  /** Grundpreis bzw. Packungsangabe (Extensions) oder „Einzelstück“. */
  unit: string | null;
  /** Wichtigste Eigenschaft, wörtlich aus dem Katalog. */
  feature: string;
  /** Kleiner Hinweis im Passepartout, wenn das Bild inszeniert ist (docs/COMPLIANCE.md 4e). */
  note: string | null;
  more: { href: Href; label: string };
};

type PiecesTexts = { chapter: string; kicker: string; title: string; lead: string; salon: string; imageNote: string | null };

/**
 * Kapitel I – Ausgewählte Stücke: je ein Beispiel für Extensions, Topper und Perücken in drei gleich hohen Rahmen
 * (Passepartout auf Sand, gleiches Seitenverhältnis). Name, Preis und Eigenschaft stehen über ein gemeinsames Raster
 * (subgrid) auf einer Linie; darunter je ein leiser Textlink in den Bereich. Am Handy eine Wischreihe.
 */
export function Pieces({ t, pieces, priceNote }: { t: PiecesTexts; pieces: PickedPiece[]; priceNote: ReactNode }) {
  return (
    <section aria-labelledby="pieces-title" className="pk" id="stuecke">
      <div className="af-wrap">
        <header className="pk__head">
          <div className="pk__title">
            <Chapter chapter={t.chapter} label={t.kicker} numeral="I" />
            <h2 className="h-title h-in" id="pieces-title">
              <Words text={t.title} />
            </h2>
          </div>
          <p className="h-lead h-in">{t.lead}</p>
        </header>
        <ul aria-label={t.title} className="pk__row">
          {pieces.map((p, i) => (
            <li className="pk__item h-in" key={p.slug} style={{ "--k": i } as CSSProperties}>
              <div className="pk__media">
                {/* Bild und Name führen zum selben Stück: ein Tabstopp (der Name), das Bild ist Zeigerfläche */}
                <Link aria-hidden="true" className="pk__frame" href={`/produkt/${p.slug}`} tabIndex={-1}>
                  <Image alt={p.alt} height={1600} sizes="(max-width: 760px) 78vw, (max-width: 1360px) 30vw, 400px" src={p.image} width={1200} />
                </Link>
                <p className="pk__note">{p.note}</p>
              </div>
              <p className="pk__cat">{p.category}</p>
              <h3 className="pk__name">
                <Link href={`/produkt/${p.slug}`}>{tieUnits(p.name)}</Link>
              </h3>
              <p className="pk__color">{tieUnits(p.color)}</p>
              <p className="pk__price">
                <span>{p.price}</span>
                {p.unit ? <span className="pk__unit">{tieUnits(p.unit)}</span> : null}
              </p>
              <p className="pk__feature">{tieUnits(p.feature)}</p>
              {/* leiser Textlink statt drei gleicher Knöpfe; Zielfläche 44 px über .h-link */}
              <Link className="h-link pk__more" href={p.more.href}>
                {p.more.label} <Arrow />
              </Link>
            </li>
          ))}
        </ul>
        <div className="pk__fine">
          {t.imageNote ? <p>{t.imageNote}</p> : null}
          {/* PAngV § 6, § 1 Abs. 3: Hinweis zu § 19 UStG und Versandkosten direkt bei den Preisen */}
          <p>{priceNote}</p>
          <p>
            <Link className="h-link" href={{ pathname: "/anfrage", query: { thema: "salon" } }}>
              {t.salon}
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}
