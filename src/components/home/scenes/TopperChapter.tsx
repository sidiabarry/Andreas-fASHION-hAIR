import type { ReactNode } from "react";

import { Arrow } from "@/components/Arrow";
import { Link } from "@/i18n/navigation";

import { Chapter } from "../Chapter";
import { Words } from "../Words";

type TopperTexts = { chapter: string; kicker: string; title: string; lead: string; cta: string; consult: string };

/**
 * Kapitel II – Topper und Perücken. Mittiger Auftakt, darunter eine Reihe echter Einzelstücke (das erste groß), direkt
 * darunter der Preishinweis (PAngV) und genau ein Hauptknopf in die Kollektion. Der Bedarfs-Einstieg „Wonach suchen
 * Sie?“ steht schon auf der Titelseite und wird hier nicht wiederholt.
 */
export function TopperChapter({ t, cards, priceNote }: { t: TopperTexts; cards: ReactNode[]; priceNote?: ReactNode }) {
  return (
    <section aria-labelledby="topper-title" className="tc">
      <div className="af-wrap">
        <header className="tc__head">
          <Chapter chapter={t.chapter} label={t.kicker} numeral="II" />
          <h2 className="h-title h-in" id="topper-title">
            <Words text={t.title} />
          </h2>
          <p className="h-lead h-in">{t.lead}</p>
        </header>
        <div className="tc__row">{cards}</div>
        {/* PAngV § 6, § 1 Abs. 3: Hinweis zu § 19 UStG und Versandkosten direkt bei den Preisen */}
        {priceNote ? <p className="tc__fine">{priceNote}</p> : null}
        <div className="tc__cta h-in">
          <Link className="h-btn h-btn--gold" href={{ pathname: "/kollektion", query: { kategorie: "topper" } }}>
            <span>{t.cta}</span> <Arrow />
          </Link>
          <p className="h-note">{t.consult}</p>
        </div>
      </div>
    </section>
  );
}
