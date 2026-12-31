import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { Dock } from "@/components/home/Dock";
import { HeroCover, type CoverTexts } from "@/components/home/HeroCover";
import { Reveal } from "@/components/home/Reveal";
import { Bespoke } from "@/components/home/scenes/Bespoke";
import { ColorMatch } from "@/components/home/scenes/ColorMatch";
import { Near } from "@/components/home/scenes/Near";
import { Pieces, type PickedPiece } from "@/components/home/scenes/Pieces";
import { Bridge, Close, Concerns } from "@/components/home/scenes/Story";
import { homeValues, openingHours, whatsappHref } from "@/components/home/values";
import { JsonLd } from "@/components/JsonLd";
import { PriceNote } from "@/components/product/PriceNote";
import { byCategory, getProductById, imageAltKey, imageKindOf, isUnique, productText, products, unitInfo, VISIBLE_CATEGORY_IDS, type CategoryId, type Product } from "@/data/catalog";
import type { Locale } from "@/i18n/locales";
import type { MethodId } from "@/lib/collection";
import { faqJsonLd, organizationJsonLd, websiteJsonLd } from "@/lib/jsonld";
import { formatPrice } from "@/lib/money";
import { catalogPriceRange, extensionsFromPrice, pageMetadata, siteUrl } from "@/lib/seo";
import { soldSlugs } from "@/server/sold";

import "@/components/home/home.css";

export async function generateMetadata({ params }: PageProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "meta" });
  return pageMetadata({ description: t("defaultDescription"), locale: locale as Locale, path: "/", title: t("defaultTitle") });
}

/**
 * Kapitel I „Ausgewählte Stücke“: je ein Beispiel für Extensions, Topper und Perücken (Shopanalyse 14.12.2026).
 * `image`: getragene Fotos gibt es noch nicht; gezeigt wird deshalb das Stück am Kopf (V-Toupet: Vorderansicht statt
 * der hellen Seitenansicht mit offener V-Fläche). `spec`: Index der wichtigsten Eigenschaft in `specs` (alle Sprachen
 * gleich sortiert); `vNote`: Bildtext zur V-Basis, belegt durch Katalogtext und Eigenschaften von Nr. 422.
 * Farben bewusst verschieden (Kupfer lockig, Dunkelblond, Goldblond); verkaufte Stücke fallen weg.
 */
const PICKS: { id: number; category: CategoryId; image?: string; spec?: number; vNote?: true; more: "extensions" | "topper" | "peruecken" }[] = [
  { category: "extensions", id: 431, more: "extensions", spec: 5 },
  { category: "topper", id: 422, image: "/assets/products/422-2.webp", more: "topper", vNote: true },
  { category: "peruecken", id: 287, more: "peruecken", spec: 4 },
];
/**
 * „Welche Technik passt zu Ihnen?“: die Kupferstich-Tafeln der vier Methoden aus /extensions (Croquis in Tusche,
 * Extension in Gold, Lupe auf die Befestigung). Sie stehen auf Papier ohne weiße Fläche (Award-Audit Runde 2: das
 * Foto der Clip-Tresse wirkte mit seinem reinweißen Hintergrund wie ein Loch im Papiergrund). Reihenfolge wie
 * `home.near.shots`; `focus` ist die Mitte der Lupe, auf die die langsame Kamerafahrt zugeht.
 */
const NEAR: MethodId[] = ["clip", "genius", "invisible", "butterfly"];
const NEAR_FOCUS = "79% 63%";
/**
 * Drei Fragen auf der Startseite (Shopanalyse 14.12.2026): Lieferung, Passform (Widerruf), Zahlung – Listenplätze in
 * `home.concerns.items`. Alle übrigen Fragen stehen auf /fragen; die Reihenfolge der Liste bleibt (FAQ_GROUPS).
 */
const CONCERNS_SHOWN = [4, 6, 5];

/** Startseiten-Karten am Handy: je Bereich ein ruhiges Stück. Extensions: Nahaufnahme auf der dunklen Markenkarte (Invisible Tape 432). */
const COVER_NEED_PIECES: Partial<Record<CategoryId, number>> = { extensions: 432, maenner: 21, peruecken: 417, pony: 407, topper: 414 };
function coverNeed(id: CategoryId): { image: string | null; staged: boolean } {
  const pick = COVER_NEED_PIECES[id];
  const piece = (pick ? getProductById(pick) : undefined) ?? byCategory(id)[0];
  if (!piece) return { image: null, staged: false };
  const image = id === "extensions" ? (piece.secondImage ?? piece.image) : piece.image;
  // Inszenierte Bilder (Form, Fülle, Anordnung) tragen einen kleinen KI-Hinweis im Bild
  return { image, staged: imageKindOf(piece) === "staged" };
}

/**
 * Startseite in neun Bildern (Reihenfolge der Inhaberin nach der Shopanalyse vom 14.12.2026), jede Abschnittsform
 * genau einmal hintereinander, je Abschnitt ein nächster Schritt: Titelbild · „Wonach suchen Sie?“ (beides HeroCover)
 * · Die Frau hinter der Manufaktur · I Ausgewählte Stücke · Welche Technik passt? · Farbabgleich (Band) ·
 * II Maßanfertigung und Handwerk (Film im Passepartout) · Fragen (Band, aufklappbar) · Phönix und Beratung (dunkel).
 */
export default async function Home({ params }: PageProps<"/[locale]">) {
  const { locale: raw } = await params;
  const locale = raw as Locale;
  setRequestLocale(locale);
  const t = await getTranslations({ locale });
  const tp = await getTranslations({ locale, namespace: "product" });
  const sold = await soldSlugs();
  const v = homeValues(locale);
  const count = (key: string) => (t.raw(key) as unknown[]).length;
  const items = <T extends string>(key: string, fields: T[], values: Record<string, string> = {}) =>
    Array.from({ length: count(key) }, (_, i) => Object.fromEntries(fields.map((f) => [f, t(`${key}.${i}.${f as string}`, values)])) as Record<T, string>);
  const whatsappNote = t("home.whatsappNote");
  const symbolImage = t("home.symbolImage");
  const chapter = t("home.chapterLabel");

  // Kapitel I: je ein Beispiel, Preis und bei Extensions Packung und Grundpreis (PAngV) direkt am Stück
  const unitLine = (p: Product) => {
    const unit = unitInfo(p);
    if (!unit) return null;
    const size = unit.kind === "set" ? tp("setSize", { grams: unit.grams, pieces: unit.parts }) : tp("packSize", { grams: unit.grams });
    return [size, unit.baseCents ? tp("unitPrice", { amount: formatPrice(unit.baseCents, locale) }) : null].filter(Boolean).join(" · ");
  };
  const moreLink = {
    extensions: { href: { hash: "packungen", pathname: "/extensions" as const }, label: t("home.pieces.extensions") },
    peruecken: { href: { pathname: "/kollektion" as const, query: { kategorie: "peruecken" } }, label: t("home.pieces.wigs") },
    topper: { href: { pathname: "/kollektion" as const, query: { kategorie: "topper" } }, label: t("home.pieces.toppers") },
  };
  const picks: PickedPiece[] = PICKS.flatMap((pick) => {
    const p = getProductById(pick.id);
    if (!p || p.sold || sold.has(p.slug)) return [];
    const text = productText(p, locale);
    const staged = imageKindOf(p) === "staged";
    return [
      {
        alt: tp(imageAltKey(p), { name: text.name, subtitle: text.subtitle }),
        category: t(`categories.${pick.category}.label`),
        color: text.subtitle,
        feature: pick.vNote ? t("home.pieces.vNote") : (text.specs[pick.spec ?? -1] ?? ""),
        image: pick.image ?? p.image,
        more: moreLink[pick.more],
        name: text.name,
        note: staged ? t("home.pieces.staged") : null,
        price: formatPrice(p.priceCents, locale),
        slug: p.slug,
        unit: unitLine(p) ?? (isUnique(p) ? t("home.topper.unique") : null),
      },
    ];
  });

  // Titelseite: Live-Zahl echter Einzelstücke, Bedarfe als Titelzeilen, ehrlicher KI-Hinweis zum Bild
  const uniqueOpen = products.filter((p) => isUnique(p) && !p.sold && !sold.has(p.slug)).length;
  // Preis im ersten Bildschirm: niedrigster echter Packungspreis der Extensions (serverseitig aus dem Katalog), daneben
  // Packungsgröße und Grundpreis genau dieser Packung (§ 4 PAngV gilt auch für Werbung mit Preisen), USt-Hinweis und
  // „zzgl. Versandkosten“ über PriceNote wie überall auf der Seite (§ 5b Abs. 1 Nr. 3 UWG, Aufforderung zum Kauf)
  const fromPrice = extensionsFromPrice(sold, locale);
  const fromPack = fromPrice
    ? byCategory("extensions")
        .filter((p) => !p.sold && !sold.has(p.slug))
        .reduce<Product | null>((min, p) => (!min || p.priceCents < min.priceCents ? p : min), null)
    : null;
  const fromUnit = fromPack ? unitInfo(fromPack) : null;
  const price: CoverTexts["price"] = fromPrice
    ? {
        base: fromUnit
          ? [fromUnit.kind === "set" ? tp("setSize", { grams: fromUnit.grams, pieces: fromUnit.parts }) : tp("spec.packValue", { grams: fromUnit.grams }), fromUnit.baseCents ? tp("unitPrice", { amount: formatPrice(fromUnit.baseCents, locale) }) : null]
              .filter(Boolean)
              .join("\u00a0· ")
          : null,
        line: t("hero.priceFrom", { price: fromPrice }),
        note: <PriceNote locale={locale} />,
      }
    : null;
  const cover: CoverTexts = {
    aiNote: t("hero.aiNote"),
    h1: t("hero.h1"),
    thumbNote: t("hero.thumbNote"),
    thumbNoteShort: t("hero.thumbNoteShort"),
    ask: whatsappHref ? { href: whatsappHref, label: t("product.askWhatsappShort"), note: whatsappNote } : null,
    ctaCustom: t("hero.ctaCustom"),
    ctaExtensions: t("hero.ctaExtensions"),
    kicker: t("hero.kicker"),
    lead: t("hero.lead"),
    live: t("hero.liveCount", { count: uniqueOpen }),
    needs: VISIBLE_CATEGORY_IDS.map((id) => ({ id, ...coverNeed(id), label: t(`categories.${id}.label`), need: t(`categories.${id}.need`) })),
    needsLabel: t("hero.needsLabel"),
    price,
    title: t("hero.line1"),
  };

  const shots = NEAR.map((id, i) => {
    const label = t(`home.near.shots.${i}.label`);
    return {
      alt: t("ext.labels.diagram", { name: label }),
      focus: NEAR_FOCUS,
      label,
      src: `/assets/illustrations/technik-${id}.svg`,
      text: t(`home.near.shots.${i}.text`),
    };
  });
  const progress = shots.map((_, i) => t("home.near.progress", { index: i + 1, total: shots.length }));

  const allConcerns = items("home.concerns.items", ["q", "a"], v);
  const concerns = CONCERNS_SHOWN.map((i) => allConcerns[i]);
  const business = organizationJsonLd({
    aboutUrl: `${siteUrl()}/${locale}/ueber-andrea`,
    description: t("footer.claim"),
    priceRange: catalogPriceRange(sold, locale),
    slogan: t("meta.claim"),
  });

  return (
    <main className="home">
      <JsonLd data={business} />
      <JsonLd data={websiteJsonLd()} />
      <JsonLd data={faqJsonLd(concerns)} />
      <Reveal />

      <HeroCover t={cover} />

      <Bridge
        t={{
          by: t("home.hand.by"),
          cta: t("home.hand.cta"),
          imageAlt: t("about.portraitAlt"),
          kicker: t("home.hand.kicker"),
          phoenix: t("home.hand.phoenix"),
          quote: t("home.hand.quote"),
          title: t("home.hand.title"),
        }}
      />

      <Pieces
        pieces={picks}
        priceNote={<PriceNote locale={locale} />}
        t={{
          chapter,
          imageNote: picks.some((p) => p.note) ? t("home.ext.imageNote") : null,
          kicker: t("home.pieces.kicker"),
          lead: t("home.pieces.lead"),
          salon: t("home.ext.salon"),
          title: t("home.pieces.title"),
        }}
      />

      <Near
        progress={progress}
        shots={shots}
        t={{
          cta: t("home.near.cta"),
          finder: t("home.near.finder"),
          pause: t("hero.pause"),
          kicker: t("home.near.kicker"),
          lead: t("home.near.lead"),
          legend: { ext: t("ext.labels.legendExt"), fix: t("ext.labels.legendFix"), own: t("ext.labels.legendOwn") },
          title: t("home.near.title"),
        }}
      />

      <ColorMatch
        t={{
          cta: t("home.color.cta"),
          ctaForm: t("home.color.ctaForm"),
          customText: t("home.color.customText"),
          customTitle: t("home.color.customTitle"),
          kicker: t("home.color.kicker"),
          lead: t("home.color.lead"),
          steps: items("home.color.steps", ["title", "text"]),
          stepsLabel: t("home.color.stepsLabel"),
          title: t("home.color.title"),
        }}
        whatsapp={whatsappHref}
        whatsappNote={whatsappNote}
      />

      <Bespoke
        symbolImage={symbolImage}
        t={{
          chapter,
          cta: t("home.custom.cta"),
          imageAlt: t("home.custom.imageAlt"),
          kicker: t("home.custom.kicker"),
          lead: t("home.custom.lead"),
          pause: t("hero.pause"),
          steps: items("home.custom.steps", ["title", "text"]),
          stepsLabel: t("home.custom.stepsLabel"),
          time: t("home.custom.time", v),
          title: t("home.custom.title"),
        }}
      />

      <Concerns t={{ all: t("home.concerns.all"), items: concerns, lead: t("home.concerns.lead"), title: t("home.concerns.title") }} />

      <Close
        hours={openingHours(locale)}
        symbolImage={symbolImage}
        t={{
          cta: t("home.concerns.cta"),
          form: t("about.visitForm"),
          imageAlt: t("home.close.imageAlt"),
          lead: t("home.close.lead"),
          pause: t("hero.pause"),
          title: t("home.close.title"),
          visitTitle: t("home.hand.visitTitle"),
        }}
        whatsapp={whatsappHref}
        whatsappNote={whatsappNote}
      />

      <Dock after=".af-cover" label={t("home.dock")} note={whatsappNote} whatsapp={whatsappHref} />
    </main>
  );
}
