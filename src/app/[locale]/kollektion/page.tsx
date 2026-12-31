import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import "@/components/catalog/collection.css";

import { CatalogGrid } from "@/components/catalog/CatalogGrid";
import { CatalogTools } from "@/components/catalog/CatalogTools";
import { ColorMatcher } from "@/components/catalog/ColorMatcher";
import { CompareBar } from "@/components/catalog/CompareBar";
import type { CompareItem } from "@/components/catalog/CompareBar";
import { FilterBar } from "@/components/catalog/FilterBar";
import type { FilterGroup } from "@/components/catalog/FilterBar";
import { FilterEnhance } from "@/components/catalog/FilterEnhance";
import { carryOver, facetOptions } from "@/components/catalog/facets";
import type { Picks } from "@/components/catalog/facets";
import { ViewToolbar } from "@/components/catalog/ViewToolbar";
import { JsonLd } from "@/components/JsonLd";
import { ProductCard } from "@/components/product/ProductCard";
import { SortSelect } from "@/components/product/SortSelect";
import { CATEGORY_IDS, imageKindOf, isCategoryId, productText, products, VISIBLE_CATEGORY_IDS } from "@/data/catalog";
import { CustomStrip } from "@/components/product/CustomStrip";
import type { CategoryId, Product } from "@/data/catalog";
import type { Locale } from "@/i18n/locales";
import { getPathname, Link } from "@/i18n/navigation";
import { breadcrumbJsonLd, collectionPageJsonLd } from "@/lib/jsonld";
import {
  COLOR_GROUP_IDS,
  colorGroupOf,
  filterProducts,
  LENGTH_BAND_IDS,
  lengthBandOf,
  METHOD_IDS,
  methodOf,
  parseColorGroup,
  parseLengthBand,
  parseMethod,
} from "@/lib/collection";
import { hairColorHex } from "@/lib/hair-colors";
import { formatPrice } from "@/lib/money";
import { extensionsFromPrice, pageMetadata, siteUrl } from "@/lib/seo";
import { parseBaseCm, parseLengthCm } from "@/lib/units";
import { soldSlugs } from "@/server/sold";

const SORTS = ["empfehlung", "preis-auf", "preis-ab", "laenge"] as const;
type Sort = (typeof SORTS)[number];

export async function generateMetadata({ params, searchParams }: PageProps<"/[locale]/kollektion">): Promise<Metadata> {
  const { locale } = await params;
  const { kategorie, methode, farbe, laenge } = await searchParams;
  const t = await getTranslations({ locale });
  const category = isCategoryId(kategorie) ? kategorie : null;
  // Kategorie-Ansichten sind eigene, indexierbare Seiten: Canonical, hreflang und og:url tragen denselben Parameter
  const path = category ? `/kollektion?kategorie=${category}` : "/kollektion";
  const sold = await soldSlugs();
  const from = extensionsFromPrice(sold, locale as Locale);
  const meta = pageMetadata({
    description:
      category === "extensions" && !from ? t("categories.extensions.caption") : category ? t(`categories.${category}.metaDescription`, { from: from ?? "" }) : t("collection.metaDescription"),
    locale: locale as Locale,
    path,
    title: category ? t(`categories.${category}.metaTitle`) : t("collection.metaTitle"),
  });
  // Leere Kategorie und gefilterte Ansichten: ein einziges Signal (nicht indexieren, Links folgen, kein Canonical)
  const empty = category !== null && !products.some((p) => p.category === category);
  if (empty || parseMethod(methode) || parseColorGroup(farbe) || parseLengthBand(laenge)) {
    meta.robots = { follow: true, index: false };
    meta.alternates = undefined;
  }
  return meta;
}

/** Farbfamilie für die Mischung in der Standardansicht (alle Haarfarben gleichwertig sichtbar). */
function family(p: Product): string {
  const c = `${p.color} ${p.subtitle}`.toLowerCase();
  if (c.includes("grau")) return "grau";
  if (c.includes("schwarz")) return "schwarz";
  if (c.includes("blond")) return "blond";
  if (c.includes("kupfer") || c.includes("rot")) return "kupfer";
  if (c.includes("braun")) return "braun";
  return "andere";
}

/** Reihum je Farbfamilie, damit oben nicht nur eine Haarfarbe steht. */
function interleave(list: Product[]): Product[] {
  const groups = new Map<string, Product[]>();
  for (const p of list) groups.set(family(p), [...(groups.get(family(p)) ?? []), p]);
  const queues = [...groups.values()];
  const out: Product[] = [];
  while (out.length < list.length) for (const q of queues) if (q.length) out.push(q.shift()!);
  return out;
}

/** Nur gesetzte Parameter. */
function compact(values: Record<string, string | null>): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [key, value] of Object.entries(values)) if (value !== null) out[key] = value;
  return out;
}

function sortProducts(list: Product[], sort: Sort, sold: Set<string>): Product[] {
  const isSold = (p: Product) => (p.sold || sold.has(p.slug) ? 1 : 0);
  // Empfehlung: Extensions zuerst, dann Haarteile; innerhalb jeder Kategorie die Farben gemischt
  const copy =
    sort === "empfehlung"
      ? CATEGORY_IDS.flatMap((id) => interleave(list.filter((p) => p.category === id)))
      : list.slice();
  copy.sort((a, b) => {
    const bySold = isSold(a) - isSold(b);
    if (bySold !== 0) return bySold;
    if (sort === "preis-auf") return a.priceCents - b.priceCents;
    if (sort === "preis-ab") return b.priceCents - a.priceCents;
    if (sort === "laenge") return (Number(b.length) || 0) - (Number(a.length) || 0);
    return 0;
  });
  // Array.prototype.sort ist stabil: Die Mischung bleibt innerhalb von „verfügbar“/„verkauft“ erhalten.
  return copy;
}

export default async function CollectionPage({ params, searchParams }: PageProps<"/[locale]/kollektion">) {
  const { locale: raw } = await params;
  const locale = raw as Locale;
  setRequestLocale(locale);
  const query = await searchParams;
  const t = await getTranslations({ locale });
  const category = isCategoryId(query.kategorie) ? query.kategorie : null;
  const sort: Sort = SORTS.includes(query.sortierung as Sort) ? (query.sortierung as Sort) : "empfehlung";
  const method = parseMethod(query.methode);
  const color = parseColorGroup(query.farbe);
  const length = parseLengthBand(query.laenge);
  const sold = await soldSlugs();
  const list = sortProducts(filterProducts(products, { category, color, length, method }), sort, sold);
  // KI-Hinweis über dem Raster nur, wenn inszenierte Bilder (Form, Fülle, Anordnung) darin sind
  const stagedCount = list.filter((p) => imageKindOf(p) === "staged").length;
  const open = list.filter((p) => !p.sold && !sold.has(p.slug)).length;
  const state = { farbe: color, kategorie: category, laenge: length, methode: method, sortierung: sort !== "empfehlung" ? sort : null };
  const hrefFor = (change: Partial<typeof state>) => {
    const next = { ...state, ...change };
    // Methode gibt es nur bei Extensions
    if (next.kategorie && next.kategorie !== "extensions") next.methode = null;
    return {
      pathname: "/kollektion" as const,
      query: compact(next),
    };
  };
  const picks: Picks = { color, length, method };
  const categoryHref = (id: CategoryId | null) => {
    const keep = carryOver(products, id, picks);
    return hrefFor({ farbe: keep.color, kategorie: id, laenge: keep.length, methode: keep.method });
  };
  const hidden = compact({ farbe: color, kategorie: category, laenge: length, methode: method });
  const showMethod = !category || category === "extensions";
  /** Eine Filtergruppe: Optionen, die es in der Kategorie gibt; als Link nur, was mit den übrigen gewählten Filtern Stücke ergibt, mit Trefferzahl. */
  const facet = <T extends string>(key: "methode" | "farbe" | "laenge", pick: keyof Picks, label: string, ids: readonly T[], of: (p: Product) => T | null, value: T | null, name: (id: T) => string): FilterGroup => ({
    anyHref: hrefFor({ [key]: null }),
    key,
    label,
    options: facetOptions(products, category, picks, pick, ids, of).map((o) => ({
      href: o.reachable || value === o.id ? hrefFor({ [key]: o.id }) : null,
      id: o.id,
      label: name(o.id),
      count: o.count,
      selected: value === o.id,
    })),
    selected: value ? name(value) : null,
  });
  const groups = [
    ...(showMethod ? [facet("methode", "method", t("collection.byMethod"), METHOD_IDS, methodOf, method, (id) => t(`extensions.${id}`))] : []),
    facet("farbe", "color", t("collection.byColor"), COLOR_GROUP_IDS, colorGroupOf, color, (id) => t(`collection.colors.${id}`)),
    facet("laenge", "length", t("collection.byLength"), LENGTH_BAND_IDS, lengthBandOf, length, (id) => t(`collection.lengths.${id}`)),
  ].filter((group) => group.options.length > 1 || group.selected !== null);
  const filtered = Boolean(method || color || length);
  const stateKey = [category, method, color, length, sort].join("|");
  // Redaktionelle Pause im Raster (Moncler-Prinzip): der vorhandene Hinweis auf die Maßanfertigung nach zwei Desktop-Reihen,
  // nur bei langen Listen; sonst steht er wie bisher unter dem Raster (nie zweimal)
  const pauseAfter = 8;
  const pauseInGrid = list.length > pauseAfter + 4;
  // Bühne nach Anzahl (Modul 6): 1 Spotlight, 2 Duell, 3 Dreier, sonst Raster
  const stage = category && !filtered && sort === "empfehlung" ? ({ 1: "spot", 2: "duel", 3: "trio" } as const)[list.length as 1 | 2 | 3] ?? null : null;
  const swatches = products.flatMap((p) => {
    const hex = hairColorHex(p.color);
    return hex ? [{ hex, slug: p.slug }] : [];
  });
  const compareItems: CompareItem[] = products.map((p) => {
    const text = productText(p, locale);
    return { base: parseBaseCm(p.base), image: p.image, lengthCm: parseLengthCm(p.length), name: text.name, price: formatPrice(p.priceCents, locale), slug: p.slug, subtitle: text.subtitle };
  });

  // Einleitung: am Handy unter dem Raster (die ersten Stücke stehen im ersten Bildschirm), sonst über der Kategorie-Zeile
  const intro = (
    <>
      <p className="af-lead">{category === "extensions" ? t("collection.leadExtensions") : category ? t(`categories.${category}.caption`) : t("collection.lead")}</p>
      {category === "extensions" || !category ? (
        <p className="kf-intro__link">
          <Link className="af-cta-line" href="/extensions">
            {t("collection.hubLink")}
          </Link>
        </p>
      ) : null}
    </>
  );

  const pageTitle = category ? t(`categories.${category}.label`) : t("collection.title");
  const pageDesc = category === "extensions" ? t("collection.leadExtensions") : category ? t(`categories.${category}.caption`) : t("collection.lead");
  const pageUrl = `${siteUrl()}/${locale}/kollektion${category ? `?kategorie=${category}` : ""}`;

  return (
    <main className="af-page af-page--zoned af-page--kollektion" data-zone="light">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: t("common.home"), path: `/${locale}` },
          { name: t("collection.title"), path: `/${locale}/kollektion` },
          ...(category ? [{ name: t(`categories.${category}.label`), path: `/${locale}/kollektion?kategorie=${category}` }] : []),
        ])}
      />
      {!filtered && list.length > 0 ? (
        <JsonLd
          data={collectionPageJsonLd({
            description: pageDesc,
            items: list.map((p) => {
              const pt = productText(p, locale);
              return { name: `${pt.name}, ${pt.subtitle}`, url: `${siteUrl()}/${locale}/produkt/${p.slug}` };
            }),
            locale,
            name: pageTitle,
            url: pageUrl,
          })}
        />
      ) : null}
      <div className="af-wrap kf-head">
        <h1 className="af-h1 af-shop-title">{category ? t(`categories.${category}.label`) : t("collection.title")}</h1>
        <div className="kf-intro kf-intro--top">{intro}</div>
      </div>
      <div className="af-zone-light af-zone-fade-top af-zone-band">
        <div className="af-wrap">
          <nav aria-label={t("collection.filterLabel")} className="kf-cats">
            <ul className="kf-cats__list">
              {[null, ...VISIBLE_CATEGORY_IDS].map((id) => (
                <li key={id ?? "all"}>
                  <Link aria-current={category === id ? "page" : undefined} className="kf-cat" href={categoryHref(id)} scroll={false}>
                    {id ? t(`categories.${id}.label`) : t("collection.all")}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <div className="kf-shop">
          <FilterBar
            available={open !== list.length ? t("collection.available", { count: open }) : null}
            currentHref={hrefFor({})}
            groups={groups}
            resetHref={filtered ? hrefFor({ farbe: null, laenge: null, methode: null }) : null}
            results={t("collection.results", { count: list.length })}
            resultsShort={t("collection.resultsShort", { count: list.length })}
            showResults={t("collection.showResults", { count: list.length })}
            sort={
              <SortSelect
                action={getPathname({ href: "/kollektion", locale })}
                apply={t("collection.apply")}
                hidden={hidden}
                label={t("collection.sortLabel")}
                options={[
                  { label: t("collection.sortFeatured"), value: "empfehlung" },
                  { label: t("collection.sortPriceAsc"), value: "preis-auf" },
                  { label: t("collection.sortPriceDesc"), value: "preis-ab" },
                  { label: t("collection.sortLength"), value: "laenge" },
                ]}
                value={sort}
              />
            }
            stateKey={stateKey}
          />
          <div className="af-wrap">
            <CatalogTools>
              <ViewToolbar note={stagedCount === 0 ? null : t(stagedCount === list.length ? "collection.imageNote" : "collection.imageNoteSome")}>{!category || category === "extensions" || category === "pflege" ? null : <ColorMatcher swatches={swatches} />}</ViewToolbar>
              {list.length ? (
                <>
                  {stage ? <p className="af-mono af-stagenote">{t(`cat.stage${stage === "spot" ? "Spot" : stage === "duel" ? "Duel" : "Trio"}`)}</p> : null}
                  <CatalogGrid
                    className={`af-grid${stage ? ` af-grid--${stage}` : ""}`}
                    items={list.map((product, index) => ({ node: <ProductCard locale={locale} priority={index < 8} product={product} sold={sold.has(product.slug)} />, slug: product.slug }))}
                    pause={stage || !pauseInGrid ? undefined : { after: pauseAfter, node: <CustomStrip /> }}
                  />
                </>
              ) : (
                <div className="af-msg" data-kind="info" style={{ marginTop: 32 }}>
                  <p>{t("collection.empty")}</p>
                  <p>
                    <Link className="af-link" href={hrefFor({ farbe: null, laenge: null, methode: null })}>
                      {t("collection.reset")}
                    </Link>{" "}
                    ·{" "}
                    <Link className="af-link" href="/massanfertigung">
                      {t("custom.strip.cta")}
                    </Link>
                  </p>
                </div>
              )}
              <CompareBar items={compareItems} />
            </CatalogTools>
            {open !== list.length ? <p className="kf-sold">{t("collection.soldHint")}</p> : null}
          </div>
        </div>
        {stage || !pauseInGrid ? (
          <div className="af-wrap">
            <div className="kf-strip">
              <CustomStrip />
            </div>
          </div>
        ) : null}
        <div className="af-wrap kf-intro kf-intro--end">{intro}</div>
        <FilterEnhance stateKey={stateKey} />
      </div>
    </main>
  );
}
