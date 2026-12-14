import Image from "next/image";
import { getTranslations } from "next-intl/server";

import { Arrow } from "@/components/Arrow";
import { byCategory, getProductById, imageKindOf, VISIBLE_CATEGORY_IDS, type CategoryId } from "@/data/catalog";
import { Link } from "@/i18n/navigation";

import "./ways.css";

/**
 * Je Bereich ein ruhiges Stück für die Bildkarten (dieselbe Auswahl wie „Wonach suchen Sie?“ auf der Startseite,
 * dort `coverNeed` in `app/[locale]/page.tsx`; Extensions: Nahaufnahme auf der dunklen Markenkarte).
 */
const PIECES: Partial<Record<CategoryId, number>> = { extensions: 432, maenner: 21, peruecken: 417, pony: 407, topper: 414 };

function pieceFor(id: CategoryId): { image: string; staged: boolean } | null {
  const pick = PIECES[id];
  const piece = (pick ? getProductById(pick) : undefined) ?? byCategory(id)[0];
  if (!piece) return null;
  return { image: id === "extensions" ? (piece.secondImage ?? piece.image) : piece.image, staged: imageKindOf(piece) === "staged" };
}

/**
 * Wege in die Kollektion als Bildkarten, wo sonst nur eine leere Fläche stünde (leerer Warenkorb, leere Merkliste, 404).
 * Texte und Bilder sind die der Startseite („Wonach suchen Sie?“); nichts davon ist neu. Server-Komponente.
 */
export async function CategoryWays({ id = "ways-label" }: { id?: string }) {
  const t = await getTranslations();
  const cards = VISIBLE_CATEGORY_IDS.map((cat) => ({ cat, piece: pieceFor(cat) }));
  return (
    <nav aria-labelledby={id} className="aw">
      <p className="af-mono aw__label" id={id}>
        {t("hero.needsLabel")}
      </p>
      <ul className="aw__list">
        {cards.map(({ cat, piece }) => (
          <li key={cat}>
            <Link className="aw__card" href={cat === "extensions" ? "/extensions" : { pathname: "/kollektion", query: { kategorie: cat } }}>
              {piece ? (
                <span aria-hidden="true" className="aw__img">
                  <Image alt="" fill loading="lazy" quality={70} sizes="(max-width: 760px) 56vw, (max-width: 1080px) 30vw, 230px" src={piece.image} />
                  {piece.staged ? <span className="aw__note">{t("hero.thumbNote")}</span> : null}
                </span>
              ) : null}
              <span className="aw__cat">{t(`categories.${cat}.label`)}</span>
              <span className="aw__need">
                {t(`categories.${cat}.need`)}
                <Arrow />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
