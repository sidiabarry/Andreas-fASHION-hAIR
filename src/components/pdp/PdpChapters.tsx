import Image from "next/image";
import { getTranslations } from "next-intl/server";

import { Arrow } from "@/components/Arrow";
import { MethodDiagram, MethodLegend } from "@/components/extensions/MethodDiagram";
import { EndsCompare } from "@/components/pdp/EndsCompare";
import { roman, splitBenefit, starParts, withoutContained, withoutShown } from "@/components/pdp/listText";
import { localizedColor } from "@/components/pdp/PdpBlocks";
import { OpenDetailsOnWide } from "@/components/pdp/OpenDetailsOnWide";
import { company } from "@/config/company";
import { imageKindOf, unitInfo, type Product, type ProductCopy, type ProductText } from "@/data/catalog";
import type { Locale } from "@/i18n/locales";
import { Link } from "@/i18n/navigation";
import type { MethodId } from "@/lib/collection";

/*
 * Produktseite, Bereich „Details“ (Strang A, Leitlinie 30.11.2026): ein Kapitel unter dem Kaufbereich mit festen
 * Abschnitten in fester Reihenfolge (3.1 Kopf bis 3.8 Farben). Ein Abschnitt erscheint nur, wenn es Inhalt dafür gibt.
 * Raster, Schrift und Flächen in details.css (Präfix pd-). Vorbild: „Kommen Sie näher.“ auf der Startseite.
 */

type Faq = { q: string; a: string };
type T = Awaited<ReturnType<typeof getTranslations>>;

/** Plus, das zum Minus wird (Zustand über details[open], Bewegung nur transform) */
function Plus() {
  return <i aria-hidden="true" className="pd-plus" />;
}

/** Zeile, die am Handy zuklappt und am Desktop offen steht (OpenDetailsOnWide keepOpen) */
function Fold({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <details className="pd-fold" data-wide-open="">
      <summary>
        <span className="pd-row">{title}</span>
        <Plus />
      </summary>
      <div className="pd-fold__body">{children}</div>
    </details>
  );
}

/** Bild für „Über dieses Stück“: Technik-Nahaufnahme (secondImage), sonst das erste Atelierfoto, sonst keins. Mit `realFirst` das letzte Atelierfoto (Innenseite mit Clips). */
function aboutImage(product: Product, t: T): { src: string; caption: string | null } | null {
  const kind = imageKindOf(product);
  const real = product.realFirst ? product.atelierImages?.at(-1) : undefined;
  if (real) return { caption: t("product.captionAtelier"), src: real };
  // Das Zweitbild ist ein bearbeitetes Studiobild: sichtbarer KI-Hinweis nur, wenn Form und Anordnung inszeniert sind (wie in der Galerie)
  if (product.secondImage && kind) return { caption: kind === "staged" ? t("product.imageNoteStaged") : null, src: product.secondImage };
  const atelier = product.atelierImages?.[0];
  if (atelier) return { caption: t("product.captionAtelier"), src: atelier };
  return null;
}

/**
 * 3.2 Über dieses Stück: großes Bild im Fotorahmen, daneben Geschichte und zwei ruhige Zeilen.
 * Ohne eigene Geschichte steht die Beschreibung schon im Kaufbereich und wird hier nicht wiederholt; bleibt nichts
 * zu zeigen (kein Bild, keine Zeilen), entfällt der Abschnitt samt Überschrift.
 */
function About({ product, text, copy, t }: { product: Product; text: ProductText; copy: ProductCopy | null; t: T }) {
  const story = copy?.story;
  const image = aboutImage(product, t);
  const rows = [
    { body: copy?.howItWorks, title: t("product.copy.how") },
    { body: copy?.goodFor, title: t("product.copy.good") },
  ].filter((row): row is { body: string; title: string } => Boolean(row.body));
  if (!story && !image && !rows.length) return null;
  return (
    <section aria-labelledby="pd-about-title" className={`pd-chapter pd-grid pd-about${image ? "" : " pd-about--solo"}`}>
      {image ? (
        <figure className="pd-frame pd-about__media">
          <div className="pd-frame__img">
            <Image alt={t("pdp.aboutImageAlt", { name: text.name, subtitle: text.subtitle })} fill sizes="(max-width: 760px) 100vw, (max-width: 1080px) 46vw, 504px" src={image.src} />
          </div>
          {image.caption ? <figcaption className="pd-micro">{image.caption}</figcaption> : null}
        </figure>
      ) : null}
      <div className="pd-about__copy">
        <h3 className="pd-h3" id="pd-about-title">
          {t("pdp.aboutTitle")}
        </h3>
        {story ? <p className="pd-text-l">{story}</p> : null}
        {rows.length ? (
          <div className="pd-rows">
            {rows.map((row) => (
              <Fold key={row.title} title={row.title}>
                <p className="pd-text">{row.body}</p>
              </Fold>
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}

/** 3.3 Was Sie davon haben: je Vorteil Goldziffer, Merkmal als Zeilenname, Nutzen als Lesetext. */
function Gains({ copy, t }: { copy: ProductCopy | null; t: T }) {
  const items = (copy?.benefits ?? []).map(splitBenefit).filter((item) => item.feature);
  if (!items.length) return null;
  return (
    <section aria-labelledby="pd-gains-title" className="pd-chapter pd-gains">
      <details className="pd-fold pd-fold--chapter" data-wide-open="">
        <summary>
          <h3 className="pd-h3" id="pd-gains-title">
            {t("pdp.benefitsFull")}
          </h3>
          <Plus />
        </summary>
        <ol className="pd-gains__list" data-count={items.length}>
          {items.map((item, i) => (
            <li key={item.feature}>
              <span aria-hidden="true" className="pd-num">
                {roman(i + 1)}
              </span>
              <span className="pd-row">{item.feature}</span>
              {item.benefit ? <span className="pd-text">{item.benefit}</span> : null}
            </li>
          ))}
        </ol>
      </details>
    </section>
  );
}

const FACT_KEYS = ["who", "fix", "wear", "heatGlue", "best"] as const;

/** 3.4 Die Technik dahinter: Tafel links, Name, Leitsatz und fünf Angaben rechts (nur Extensions mit Technik). */
function Technique({ method, t }: { method: MethodId; t: T }) {
  const name = t(`ext.methods.${method}.name`);
  return (
    <section aria-labelledby="pd-tech-title" className="pd-chapter pd-grid pd-tech">
      <figure className="xe-plate pd-tech__plate">
        <MethodDiagram id={method} title={t("ext.labels.diagram", { name })} />
        <figcaption>
          <MethodLegend ext={t("ext.labels.legendExt")} fix={t("ext.labels.legendFix")} own={t("ext.labels.legendOwn")} />
        </figcaption>
      </figure>
      <div className="pd-tech__copy">
        <p className="pd-eyebrow">{t("pdp.techKicker")}</p>
        <h3 className="pd-title pd-title--m" id="pd-tech-title">
          {name}
        </h3>
        <p className="pd-lead">{t(`ext.methods.${method}.tagline`)}</p>
        <dl className="pd-facts">
          {FACT_KEYS.map((key) => (
            <div key={key}>
              <dt className="pd-micro">{t(`ext.labels.${key}`)}</dt>
              <dd>{t(`ext.methods.${method}.${key}`)}</dd>
            </div>
          ))}
        </dl>
        <Link className="pd-link" href={{ hash: `technik-${method}`, pathname: "/extensions" }}>
          {t("pdp.techLink")} <Arrow />
        </Link>
      </div>
    </section>
  );
}

/** 3.5 Merkblatt: Eigenschaften und Pflege auf einer Tafel, ohne doppelte Einträge. */
function sheetLists(specs: string[], care: string[], t: T, shown: (string | null)[] = []) {
  return [
    { id: "pd-specs-title", items: withoutShown(withoutContained(specs), shown), title: t("pdp.specsTitle") },
    { id: "pd-care-title", items: withoutContained(care), title: t("product.copy.care") },
  ].filter((list) => list.items.length);
}

function Sheet({ lists }: { lists: ReturnType<typeof sheetLists> }) {
  if (!lists.length) return null;
  return (
    <div className="pd-chapter pd-grid pd-sheet">
      <div className="xe-plate pd-sheet__plate" data-cols={lists.length}>
        {lists.map((list) => (
          <section aria-labelledby={list.id} key={list.id}>
            <h3 className="pd-h3" id={list.id}>
              {list.title}
            </h3>
            <ul className="pd-list">
              {list.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}

/** 3.7 Häufige Fragen: Fragen als ruhige Zeilen, zugeklappt; zuletzt Versand, Rückgabe und Bezahlung. */
function Questions({ faq, trust, t }: { faq: Faq[]; trust: React.ReactNode; t: T }) {
  return (
    <section aria-labelledby="pd-faq-title" className="pd-chapter pd-grid pd-faq">
      <h3 className="pd-h3 pd-faq__title" id="pd-faq-title">
        {t("pdp.faqTitle")}
      </h3>
      <div className="pd-faq__list">
        {faq.map((item) => (
          <details className="pd-fold pd-faq__item" key={item.q}>
            <summary>
              <span className="pd-faq__q">{item.q}</span>
              <Plus />
            </summary>
            <div className="pd-fold__body">
              <p className="pd-text">{item.a}</p>
            </div>
          </details>
        ))}
        <details className="pd-fold pd-faq__item pd-faq__trust">
          <summary>
            <span className="pd-faq__q">{t("pdp.trustFold")}</span>
            <Plus />
          </summary>
          <div className="pd-fold__body">{trust}</div>
        </details>
      </div>
    </section>
  );
}

/** 3.8 Ihre Farbe ist nicht dabei?: ruhiges Band, Farbscheiben der übrigen Packungen, WhatsApp und Anfrage. */
function Colors({ product, swatches, t }: { product: string; swatches: string[][]; t: T }) {
  const whatsapp = company.social.whatsapp;
  const discs = swatches.filter((swatch) => swatch.length).slice(0, 6);
  return (
    <section aria-labelledby="pd-colors-title" className="pd-chapter pd-colors">
      <div className="pd-grid pd-colors__in">
        <div className="pd-colors__copy">
          <h3 className="pd-h3" id="pd-colors-title">
            {t("pdp.colorsTitle")}
          </h3>
          <p className="pd-text">{t("pdp.colorsText")}</p>
          {discs.length ? (
            <ul aria-hidden="true" className="pd-swatches">
              {discs.map((swatch, i) => (
                // Gemessene Echtfarbe (dunkel → hell) als Verlauf, wie das Farbfeld im Kaufbereich
                <li key={`${i}-${swatch.join("")}`} style={{ background: `linear-gradient(160deg, ${swatch.join(", ")})` }} />
              ))}
            </ul>
          ) : null}
        </div>
        <div className="pd-colors__cta">
          {whatsapp ? (
            // Ruhiges Elfenbein-Glas: der einzige Goldknopf am Bildschirm bleibt der Kaufknopf (Leitlinie)
            <a className="af-cta-gold af-glass" href={whatsapp} rel="noopener noreferrer" target="_blank">
              {t("pdp.colorsWhatsapp")}
            </a>
          ) : null}
          <Link className="pd-link" href={{ pathname: "/anfrage", query: { produkt: t("product.otherColorsTopic", { name: product }), thema: "extensions" } }}>
            {t("pdp.colorsAsk")} <Arrow />
          </Link>
        </div>
      </div>
    </section>
  );
}

/**
 * Bereich „Details“ unter dem Kaufbereich: 3.1 Kopf, 3.2 Über dieses Stück, 3.3 Was Sie davon haben, 3.4 Technik,
 * 3.5 Merkblatt, 3.6 Spitzen, 3.7 Häufige Fragen, 3.8 Farben. Am Handy klappen die Zeilen zu, am Desktop stehen sie offen.
 */
export async function PdpDetails({
  locale,
  product,
  text,
  method,
  swatches,
  copy,
  faq,
  trust,
}: {
  locale: Locale;
  product: Product;
  text: ProductText;
  method: MethodId | null;
  swatches: string[][];
  copy: ProductCopy | null;
  faq: Faq[];
  trust: React.ReactNode;
}) {
  const t = await getTranslations({ locale });
  const isExtension = product.category === "extensions";
  const [plain, ...rest] = starParts(t("pdp.chapterTitle"));
  // Hat das Merkblatt nur eine Liste und folgt gleich darauf „Häufige Fragen“, stehen beide ab 1081 px nebeneinander (sonst bliebe das rechte Drittel der Tafel leer)
  // Was die Eigenschaften oben schon nennen (Länge, Packung, Struktur, Farbe), steht auf dem Merkblatt nicht noch einmal
  const cm = Number.parseInt(product.length, 10);
  const unit = unitInfo(product);
  const textures: Record<string, string> = { glatt: "glatt", "leicht gewellt": "leichtGewellt", lockig: "lockig", wellig: "wellig" };
  const textureKey = textures[product.texture.toLowerCase()];
  const shown = [cm > 0 ? `${cm} cm` : null, unit ? `${unit.grams} g` : null, textureKey ? t(`product.spec.textures.${textureKey}`) : null, localizedColor(product, text) || null];
  const lists = sheetLists(text.specs, copy?.care ?? [], t, shown);
  const paired = lists.length === 1 && !product.ends;
  const questions = <Questions faq={faq} t={t} trust={trust} />;
  return (
    <section aria-labelledby="pd-title" className="pd">
      <header className="pd-head pd-grid">
        <p className="pd-eyebrow">{t("pdp.detailsTitle")}</p>
        <h2 className="pd-title" id="pd-title">
          {plain}
          {rest.map((part, i) => (i % 2 === 0 ? <em key={i}>{part}</em> : part))}
        </h2>
      </header>
      <About copy={copy} product={product} t={t} text={text} />
      <Gains copy={copy} t={t} />
      {isExtension && method ? <Technique method={method} t={t} /> : null}
      {paired ? (
        <div className="pd-pair">
          <Sheet lists={lists} />
          {questions}
        </div>
      ) : (
        <>
          <Sheet lists={lists} />
          {product.ends ? <EndsCompare ends={product.ends} locale={locale} /> : null}
          {questions}
        </>
      )}
      {isExtension ? <Colors product={`${text.name}, ${text.subtitle}`} swatches={swatches} t={t} /> : null}
      <OpenDetailsOnWide keepOpen selector=".pd [data-wide-open]" />
      <OpenDetailsOnWide selector=".pd-faq__trust" />
    </section>
  );
}
