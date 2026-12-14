import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { Dock } from "@/components/home/Dock";
import { HeroCover, type CoverTexts } from "@/components/home/HeroCover";
import { PieceCard, type CardTexts } from "@/components/home/PieceCard";
import { Reveal } from "@/components/home/Reveal";
import { Bespoke } from "@/components/home/scenes/Bespoke";
import { ColorMatch } from "@/components/home/scenes/ColorMatch";
import { ExtensionsChapter, type ExtPiece } from "@/components/home/scenes/ExtensionsChapter";
import { Near } from "@/components/home/scenes/Near";
import { Close, Concerns, Hand } from "@/components/home/scenes/Story";
import { TopperChapter } from "@/components/home/scenes/TopperChapter";
import { homeValues, openingHours, whatsappHref } from "@/components/home/values";
import { JsonLd } from "@/components/JsonLd";
import { PriceNote } from "@/components/product/PriceNote";
import { byCategory, getProductById, imageKindOf, isUnique, productText, products, unitInfo, VISIBLE_CATEGORY_IDS, type CategoryId, type Product } from "@/data/catalog";
import type { Locale } from "@/i18n/locales";
import { faqJsonLd, organizationJsonLd, websiteJsonLd } from "@/lib/jsonld";
import { formatPrice } from "@/lib/money";
import { catalogPriceRange, pageMetadata, siteUrl } from "@/lib/seo";
import { soldSlugs } from "@/server/sold";

import "@/components/home/home.css";

export async function generateMetadata({ params }: PageProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "meta" });
  return pageMetadata({ description: t("defaultDescription"), locale: locale as Locale, path: "/", title: t("defaultTitle") });
}

/** Studioaufnahmen der neuen Stücke (Hauptbild `<id>.jpg`, Detail `<id>-2.jpg`). */
const studio = (id: number) => getProductById(id)?.image ?? `/assets/products/${id}.jpg`;

/** Kapitel I: Reihenfolge der Vitrine (hellstes Stück zuerst, Farben abwechselnd). */
const EXT_IDS = [425, 423, 426, 427, 428, 424];
/**
 * „Kommen Sie näher“: Detailaufnahmen mit Bildausschnitt für die Kamerafahrt. Die Bilder sind fest eingetragen,
 * damit der Abschnitt gleich bleibt, wenn sich die Bildfolge im Katalog ändert (Vertrag 4, Designvorgaben 30.11.).
 */
const NEAR = [
  { id: 423, focus: "50% 40%", src: "/assets/products/423-3.webp" },
  { id: 425, focus: "50% 42%", src: "/assets/products/425-v2-5.webp" },
  { id: 427, focus: "50% 40%", src: "/assets/products/427-3.webp" },
  { id: 428, focus: "50% 45%", src: "/assets/products/428-v2-7.webp" },
];
/** Kapitel II: das neue V-Toupet groß, dazu Einzelstücke in verschiedenen Farben und Strukturen. */
const TOPPER_IDS = [422, 287, 415, 413];
/**
 * Fragen, die der Farbabgleich („Ihre Farbe. Ihre Menge.“) schon beantwortet (Farbe, Menge), stehen nicht noch einmal
 * im Fragenteil: jede Information einmal (Redaktion 14.12.2026). Die Texte bleiben in den Nachrichten erhalten.
 */
const CONCERNS_SHOWN_FROM = 2;

const byIds = (ids: number[]) => ids.map((id) => getProductById(id)).filter((p): p is Product => Boolean(p));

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
 * Startseite als Magazin in neun Bildern, jede Abschnittsform genau einmal hintereinander, je Abschnitt ein nächster
 * Schritt: Titelblatt · I Extensions (Vitrine) · Kommen Sie näher (Methoden) · Farbabgleich (Band) · II Topper und
 * Perücken · III Maßanfertigung (Film im Passepartout) · Andréia · Fragen (Band) · Schluss (dunkles Band).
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
  const strings = (key: string, values: Record<string, string> = {}) => Array.from({ length: count(key) }, (_, i) => t(`${key}.${i}`, values));
  const whatsappNote = t("home.whatsappNote");
  const symbolImage = t("home.symbolImage");
  const chapter = t("home.chapterLabel");

  // Kapitel I: Extensions mit Preis und Grundpreis (PAngV) direkt am Stück
  const pieces: ExtPiece[] = byIds(EXT_IDS).map((p) => {
    const text = productText(p, locale);
    const unit = unitInfo(p);
    const unitLine = unit
      ? [unit.kind === "set" ? tp("setSize", { grams: unit.grams, pieces: unit.parts }) : tp("packSize", { grams: unit.grams }), unit.baseCents ? tp("unitPrice", { amount: formatPrice(unit.baseCents, locale) }) : null]
          .filter(Boolean)
          .join(" · ")
      : null;
    const color = text.subtitle;
    return { color, image: studio(p.id), label: t("home.ext.view", { color, name: text.name }), name: text.name, price: formatPrice(p.priceCents, locale), slug: p.slug, unit: unitLine };
  });

  // Titelseite: Live-Zahl echter Einzelstücke, Bedarfe als Titelzeilen, ehrlicher KI-Hinweis zum Bild
  const uniqueOpen = products.filter((p) => isUnique(p) && !p.sold && !sold.has(p.slug)).length;
  const cover: CoverTexts = {
    aiNote: t("hero.aiNote"),
    thumbNote: t("hero.thumbNote"),
    ask: whatsappHref ? { href: whatsappHref, label: t("product.askWhatsappShort"), note: whatsappNote } : null,
    ctaCustom: t("hero.ctaCustom"),
    ctaExtensions: t("hero.ctaExtensions"),
    kicker: t("hero.kicker"),
    lead: t("hero.lead"),
    live: t("hero.liveCount", { count: uniqueOpen }),
    needs: VISIBLE_CATEGORY_IDS.map((id) => ({ id, ...coverNeed(id), label: t(`categories.${id}.label`), need: t(`categories.${id}.need`) })),
    needsLabel: t("hero.needsLabel"),
    title: t("hero.line1"),
  };

  const shots = byIds(NEAR.map((n) => n.id)).map((p, i) => {
    const text = productText(p, locale);
    return {
      alt: t("home.near.shotAlt", { color: text.subtitle, name: text.name }),
      focus: NEAR[i].focus,
      label: t(`home.near.shots.${i}.label`),
      src: NEAR[i].src,
      text: t(`home.near.shots.${i}.text`),
    };
  });
  const progress = shots.map((_, i) => t("home.near.progress", { index: i + 1, total: shots.length }));

  // Kapitel II: Einzelstücke (verkaufte werden übersprungen); gekauft wird auf der Produktseite, nicht viermal hier
  const cardTexts: CardTexts = {
    custom: t("home.topper.custom"),
    sold: t("home.topper.sold"),
    unique: t("home.topper.unique"),
    view: t.raw("home.topper.view") as string,
  };
  const toppers = byIds(TOPPER_IDS).filter((p) => !p.sold && !sold.has(p.slug));
  const cards = toppers.map((p, i) => (
    <PieceCard
      index={i}
      key={p.slug}
      locale={locale}
      product={{ ...p, image: p.id === 422 ? studio(422) : p.image }}
      size={i === 0 ? "l" : "m"}
      sizes={i === 0 ? "(max-width: 900px) 80vw, 36vw" : "(max-width: 900px) 62vw, 20vw"}
      sold={false}
      t={cardTexts}
    />
  ));

  const concerns = items("home.concerns.items", ["q", "a"], v).slice(CONCERNS_SHOWN_FROM);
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

      <ExtensionsChapter
        pieces={pieces}
        priceNote={<PriceNote locale={locale} />}
        t={{
          chapter,
          cta: t("home.ext.cta"),
          galleryLabel: t("home.ext.galleryLabel"),
          imageNote: t("home.ext.imageNote"),
          kicker: t("home.ext.kicker"),
          lead: t("home.ext.lead"),
          methods: strings("home.ext.methods"),
          methodsLabel: t("home.ext.methodsLabel"),
          methodsNote: t("home.ext.methodsNote"),
          salon: t("home.ext.salon"),
          title: t("home.ext.title"),
        }}
      />

      <Near progress={progress} shots={shots} t={{ cta: t("home.near.cta"), kicker: t("home.near.kicker"), lead: t("home.near.lead"), title: t("home.near.title") }} />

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

      <TopperChapter
        cards={cards}
        priceNote={<PriceNote locale={locale} />}
        t={{ chapter, consult: t("home.topper.consult"), cta: t("home.topper.cta"), kicker: t("home.topper.kicker"), lead: t("home.topper.lead"), title: t("home.topper.title") }}
      />

      <Bespoke
        symbolImage={symbolImage}
        t={{
          chapter,
          cta: t("home.custom.cta"),
          imageAlt: t("home.custom.imageAlt"),
          kicker: t("home.custom.kicker"),
          lead: t("home.custom.lead"),
          steps: items("home.custom.steps", ["title", "text"]),
          stepsLabel: t("home.custom.stepsLabel"),
          time: t("home.custom.time", v),
          title: t("home.custom.title"),
        }}
      />

      <Hand
        hours={openingHours(locale)}
        t={{
          by: t("home.hand.by"),
          cta: t("home.hand.cta"),
          imageAlt: t("about.portraitAlt"),
          kicker: t("home.hand.kicker"),
          lead: t("home.hand.lead"),
          quote: t("home.hand.quote"),
          title: t("home.hand.title"),
          visitCta: t("home.hand.visitCta"),
          visitTitle: t("home.hand.visitTitle"),
        }}
        whatsapp={whatsappHref}
        whatsappNote={whatsappNote}
      />

      <Concerns
        t={{ cta: t("home.concerns.cta"), items: concerns, lead: t("home.concerns.lead"), returnsLink: t("home.concerns.returnsLink"), title: t("home.concerns.title") }}
        whatsapp={whatsappHref}
        whatsappNote={whatsappNote}
      />

      <Close ctaCustom={t("hero.ctaCustom")} ctaExtensions={t("hero.ctaExtensions")} symbolImage={symbolImage} t={{ imageAlt: t("home.close.imageAlt"), lead: t("home.close.lead"), title: t("home.close.title") }} />

      <Dock after=".af-cover" label={t("home.dock")} note={whatsappNote} pause={t("hero.pause")} play={t("hero.play")} whatsapp={whatsappHref} />
    </main>
  );
}
