import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { ReactNode } from "react";

import { Arrow } from "@/components/Arrow";
import { JsonLd } from "@/components/JsonLd";
import { FilmSwitch } from "@/components/extensions/FilmSwitch";
import { MethodDiagram, MethodLegend } from "@/components/extensions/MethodDiagram";
import { SwipeRegion } from "@/components/extensions/SwipeRegion";
import { TechniqueFinder, type FinderMethod } from "@/components/extensions/TechniqueFinder";
import { AmbientVideo } from "@/components/fx/AmbientVideo";
import { ATELIER_FILM_SKIP } from "@/components/fx/films";
import { GoldSeamMount } from "@/components/fx/GoldSeamMount";
import { CustomStrip } from "@/components/product/CustomStrip";
import { ExtensionsInquiry } from "@/components/product/ExtensionsInquiry";
import { ProductCard } from "@/components/product/ProductCard";
import { company } from "@/config/company";
import { byCategory, productText, unitInfo } from "@/data/catalog";
import { guideSlugOf } from "@/data/guide";
import type { Product } from "@/data/catalog";
import { METHOD_FACTS, methodShowcases } from "@/data/methods";
import type { Locale } from "@/i18n/locales";
import { Link } from "@/i18n/navigation";
import { methodOf, type MethodId } from "@/lib/collection";
import { breadcrumbJsonLd } from "@/lib/jsonld";
import { formatPrice } from "@/lib/money";
import { clip, extensionsFromPrice, pageMetadata } from "@/lib/seo";
import { soldSlugs } from "@/server/sold";

import "@/components/extensions/extensions.css";

export async function generateMetadata({ params }: PageProps<"/[locale]/extensions">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "ext" });
  const from = extensionsFromPrice(await soldSlugs(), locale as Locale);
  return pageMetadata({ description: from ? t("metaDescription", { from }) : clip(t("hero.lead")), locale: locale as Locale, path: "/extensions", title: t("metaTitle") });
}

/** „Text *betont*“ → Text mit <em> (kursive Display-Schrift als Akzent). */
function emph(text: string): ReactNode[] {
  return text.split("*").map((part, i) => (i % 2 ? <em key={i}>{part}</em> : <span key={i}>{part}</span>));
}

const PROOF_ICONS = [
  // Strähne
  <path d="M12 3c-3 4-3 8 0 12s3 6 0 6M8 4c-2 4-2 7 0 11M16 4c2 4 2 7 0 11" key="hair" />,
  // Farbe/Kamera
  <path d="M4 8h3l2-3h6l2 3h3v11H4zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z" key="cam" />,
  // Zahlung
  <path d="M3 6h18v12H3zM3 10h18M7 15h4" key="pay" />,
  // Farbfächer
  <path d="M12 21a9 9 0 1 1 9-9c0 2-1.5 3-3 3h-2a2 2 0 0 0-1.5 3.3A2 2 0 0 1 12 21zM7.5 11h.01M10 7.5h.01M14 7.5h.01M16.5 11h.01" key="palette" />,
];

/** Goldziffern der Techniken (Reihenfolge wie METHOD_IDS) und der Farb-Schritte */
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII"];

/** Farbe: drei Vollaufnahmen lieferbarer Packungen (Goldblond-Ombré, Kupferbraun lockig, Naturdunkelbraun) */
const COLOR_PICKS = [425, 431, 424];

export default async function ExtensionsPage({ params }: PageProps<"/[locale]/extensions">) {
  const { locale: raw } = await params;
  const locale = raw as Locale;
  setRequestLocale(locale);
  const t = await getTranslations({ locale });
  const sold = await soldSlugs();
  const available = (p: Product) => !p.sold && !sold.has(p.slug);
  const packs = byCategory("extensions").filter(available);
  const showcases = methodShowcases(available);
  const inShop = showcases.filter((s) => s.products.length > 0).map((s) => s.id);
  const loosePacks = packs.filter((p) => !methodOf(p));
  const minPrice = packs.length ? Math.min(...packs.map((p) => p.priceCents)) : null;
  // Grundpreis zur „ab“-Angabe (PAngV): Packungsgröße und Preis je kg genau dieser günstigsten Packung
  const cheapest = minPrice !== null ? packs.find((p) => p.priceCents === minPrice) : undefined;
  const cheapestUnit = cheapest ? unitInfo(cheapest) : null;
  const fromBase = cheapestUnit?.baseCents
    ? `${cheapestUnit.kind === "set" ? t("product.setSize", { grams: cheapestUnit.grams, pieces: cheapestUnit.parts }) : t("product.spec.packValue", { grams: cheapestUnit.grams })}\u00a0· ${t("product.unitPrice", { amount: formatPrice(cheapestUnit.baseCents, locale) })}`
    : null;
  const whatsapp = company.social.whatsapp;
  const m = (id: MethodId, key: string) => t(`ext.methods.${id}.${key}`);
  const legend = <MethodLegend ext={t("ext.labels.legendExt")} fix={t("ext.labels.legendFix")} own={t("ext.labels.legendOwn")} />;
  const list = (id: MethodId, key: string) => t.raw(`ext.methods.${id}.${key}`) as string[];
  const packsHref = (id: MethodId) => `/${locale}/kollektion?kategorie=extensions&methode=${id}`;

  // Hero: Atelierfilm (echte Aufnahme) im Rundbogen, darunter das Stück aus dem Film
  // Bevorzugt das lockige Kupferbraun (431): ruhigstes, schärfstes Standbild. Ist es verkauft, der erste Film der Techniken.
  const heroPiece = packs.find((p) => p.id === 431 && p.video) ?? null;
  const heroShow = (heroPiece ? showcases.find((s) => s.products.some((p) => p.id === heroPiece.id)) : null) ?? showcases.find((s) => s.film) ?? null;
  const heroFilm = heroPiece?.video ?? heroShow?.film ?? null;
  const heroProduct = heroPiece ?? (heroShow ? (heroShow.products.find((p) => p.video) ?? heroShow.products[0] ?? null) : null);
  // Grundpreis am Preis im Film-Bogen (PAngV), gleiche Form wie bei den Packungszeilen
  const heroUnit = heroProduct ? unitInfo(heroProduct) : null;
  const heroBase = heroUnit
    ? [heroUnit.kind === "set" ? t("product.setSize", { grams: heroUnit.grams, pieces: heroUnit.parts }) : t("product.packSize", { grams: heroUnit.grams }), heroUnit.baseCents ? t("product.unitPrice", { amount: formatPrice(heroUnit.baseCents, locale) }) : null]
        .filter(Boolean)
        .join("\u00a0· ")
    : null;

  const finderMethods: FinderMethod[] = showcases.map((s) => ({
    best: m(s.id, "best"),
    id: s.id,
    image: s.image,
    name: m(s.id, "name"),
    packsHref: s.products.length ? packsHref(s.id) : null,
    onRequest: s.onRequest,
    tagline: m(s.id, "tagline"),
  }));

  // Farbe: feste Wunschauswahl; fehlt ein Stück, rückt die nächste lieferbare Packung mit einem anderen Farbton nach
  const preferred = COLOR_PICKS.map((id) => packs.find((p) => p.id === id) ?? null);
  const usedColors = new Set(preferred.flatMap((p) => (p ? [p.color] : [])));
  const colorPicks: Product[] = [];
  for (const pick of preferred) {
    const next = pick ?? packs.find((p) => !preferred.includes(p) && !colorPicks.includes(p) && !usedColors.has(p.color));
    if (!next) continue;
    colorPicks.push(next);
    usedColors.add(next.color);
  }

  const faq = t.raw("ext.faq.items") as { q: string; a: string }[];
  const yes = t("ext.compare.yes");
  const no = t("ext.compare.no");
  const compareRows: { key: string; label: string; cell: (id: MethodId) => ReactNode }[] = [
    { cell: (id) => (METHOD_FACTS[id].self ? t("ext.compare.self") : t("ext.compare.pro")), key: "who", label: t("ext.compare.who") },
    { cell: (id) => m(id, "fix"), key: "fix", label: t("ext.compare.fix") },
    { cell: (id) => <Mark on={METHOD_FACTS[id].heat} text={METHOD_FACTS[id].heat ? yes : no} />, key: "heat", label: t("ext.compare.heat") },
    {
      cell: (id) => {
        const glue = METHOD_FACTS[id].glue;
        return <Mark on={glue !== "none"} text={glue === "none" ? no : glue === "tape" ? t("ext.compare.tape") : t("ext.compare.keratin")} />;
      },
      key: "glue",
      label: t("ext.compare.glue"),
    },
    { cell: (id) => <Mark good={METHOD_FACTS[id].daily} on={METHOD_FACTS[id].daily} text={METHOD_FACTS[id].daily ? yes : no} />, key: "daily", label: t("ext.compare.daily") },
    {
      cell: (id) => {
        const reuse = METHOD_FACTS[id].reuse;
        const text = reuse === "always" ? t("ext.compare.always") : reuse === "yes" ? yes : reuse === "newTape" ? t("ext.compare.newTape") : t("ext.compare.regrow");
        return <Mark good={reuse !== "regrow"} on={reuse !== "regrow"} text={text} />;
      },
      key: "reuse",
      label: t("ext.compare.reuse"),
    },
    { cell: (id) => m(id, "best"), key: "best", label: t("ext.compare.best") },
  ];

  return (
    <main className="af-page xe">
      <GoldSeamMount />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: t("common.home"), path: `/${locale}` },
          { name: t("extensions.title"), path: `/${locale}/extensions` },
        ])}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faq.map((item) => ({ "@type": "Question", acceptedAnswer: { "@type": "Answer", text: item.a }, name: item.q })),
        }}
      />

      {/* 1 · Hero */}
      <section aria-labelledby="xe-title" className="xe-hero" data-gf="strands" data-gf-a="0.6" data-gf-at=".xe-hero__film" data-gf-ma="0.45">
        <div className="af-wrap xe-hero__grid">
          <div className="xe-hero__copy" data-gf-quiet>
            <p className="af-mono xe-kicker">{t("ext.hero.kicker")}</p>
            <h1 className="xe-display" id="xe-title">
              {emph(t("ext.hero.title"))}
            </h1>
            <p className="af-lead">{t("ext.hero.lead")}</p>
            <div className="xe-hero__cta">
              <a className="af-cta-gold af-glass af-glass--gold" href="#finder">
                {t("ext.hero.ctaFinder")} <Arrow />
              </a>
              <a className="af-cta-line" href="#packungen">
                {t("ext.hero.ctaShop")}
                {minPrice !== null ? (
                  <span className="xe-hero__from">
                    {t("ext.hero.priceFrom", { price: formatPrice(minPrice, locale) })}
                    {fromBase ? <span className="xe-hero__base">{` (${fromBase})`}</span> : null}
                  </span>
                ) : null}
              </a>
            </div>
            <p className="xe-hero__ask">
              {t("ext.hero.askLead")}{" "}
              {whatsapp ? (
                <a className="af-link" href={whatsapp} rel="noopener noreferrer" target="_blank">
                  {t("ext.hero.askWhatsapp")}
                  <span className="af-sr"> {t("common.newTab")}</span>
                </a>
              ) : (
                <Link className="af-link" href={{ pathname: "/anfrage", query: { thema: "extensions" } }}>
                  {t("ext.hero.askInquiry")}
                </Link>
              )}
            </p>
          </div>
          <div className="xe-hero__stage">
            {heroFilm ? (
              <figure className="xe-hero__film">
                <Image alt="" fill priority sizes="(max-width: 900px) 80vw, 440px" src={heroFilm.poster} />
                <AmbientVideo desktop={heroFilm.src} mobile={heroFilm.src} skip={ATELIER_FILM_SKIP} />
              </figure>
            ) : null}
            {heroFilm ? (
              <p className="xe-hero__cap" data-gf-quiet>
                <span>{t("ext.hero.filmKicker")}</span>
                {heroShow && heroProduct ? (
                  <Link className="xe-hero__piece" href={`/produkt/${heroProduct.slug}`}>
                    <em>{m(heroShow.id, "name")}</em>
                    <i>{formatPrice(heroProduct.priceCents, locale)}</i>
                    <Arrow />
                  </Link>
                ) : null}
                {heroShow && heroProduct && heroBase ? <small className="xe-hero__unit">{heroBase}</small> : null}
              </p>
            ) : null}
          </div>
          <ul className="xe-proof" data-gf-quiet>
            {(t.raw("ext.hero.proof") as string[]).map((item, i) => (
              <li key={item}>
                <svg aria-hidden="true" fill="none" height="20" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.4" viewBox="0 0 24 24" width="20">
                  {PROOF_ICONS[i % PROOF_ICONS.length]}
                </svg>
                {item}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 2 · Übersicht „Sieben Techniken“: Zeile unter Zeiger oder Fokus zeigt ihre Tafel (reines CSS, :has()) */}
      <section aria-labelledby="xt-index-title" className="xt-sec xt-index" data-gf="thread" data-gf-a="0.7" id="techniken">
        <div className="af-wrap">
          <header className="xt-head" data-gf-quiet>
            <div>
              <p className="xt-eyebrow">{t("ext.nav.label")}</p>
              <h2 className="xt-title" id="xt-index-title">
                {emph(t("ext.nav.title"))}
              </h2>
            </div>
            <p className="xt-lead">{t("ext.nav.lead")}</p>
          </header>
          <div className="xt-grid xt-index__body">
            <div aria-hidden="true" className="xt-index__stage">
              <figure className="xe-plate xt-index__plate">
                <div className="xt-index__shots">
                  {showcases.map((s, i) => (
                    <div className="xt-index__shot" key={s.id}>
                      <MethodDiagram id={s.id} loading={i === 0 ? "eager" : "lazy"} title="" />
                    </div>
                  ))}
                </div>
                <figcaption>{legend}</figcaption>
                <p className="xt-micro xt-index__count">
                  {showcases.map((s, i) => (
                    <span key={s.id}>{t("ext.labels.count", { n: i + 1 })}</span>
                  ))}
                </p>
              </figure>
            </div>
            <ol className="xt-index__list">
              {showcases.map((s, i) => (
                <li key={s.id}>
                  <a className="xt-index__row" href={`#technik-${s.id}`}>
                    <span aria-hidden="true" className="xt-index__medal">
                      <MethodDiagram id={s.id} title="" variant="detail" />
                    </span>
                    <span aria-hidden="true" className="xt-num xt-index__num">
                      {ROMAN[i]}
                    </span>
                    <span className="xt-index__txt">
                      <span className="xt-row">{m(s.id, "name")}</span>
                      <span className="xt-index__tag">{m(s.id, "tagline")}</span>
                    </span>
                    {s.onRequest ? <span className="xt-pill">{t("ext.labels.onRequestBadge")}</span> : <Arrow />}
                  </a>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* 3 · Finder */}
      <section aria-labelledby="xe-finder-title" className="xt-sec xt-findersec" data-gf="thread" data-gf-a="0.5" data-gf-hush=".xf" id="finder">
        <div className="af-wrap xt-grid xt-finder">
          <header className="xt-finder__head" data-gf-quiet>
            <p className="xt-eyebrow">{t("ext.finder.kicker")}</p>
            <h2 className="xt-title" id="xe-finder-title">
              {emph(t("ext.finder.title"))}
            </h2>
            <p className="xt-lead">{t("ext.finder.lead")}</p>
          </header>
          <TechniqueFinder
            confirmExternal={Boolean(whatsapp)}
            confirmHref={whatsapp ?? `/${locale}/anfrage?thema=extensions`}
            inShop={inShop}
            labels={{
              also: t("ext.finder.also"),
              back: t("ext.finder.back"),
              best: t("ext.finder.best"),
              bestLabel: t("ext.labels.best"),
              confirm: t("ext.finder.confirm"),
              questions: [
                { legend: t("ext.finder.q1"), options: [{ label: t("ext.finder.q1a"), value: "self" }, { label: t("ext.finder.q1b"), value: "pro" }] },
                {
                  legend: t("ext.finder.q2"),
                  options: [
                    { label: t("ext.finder.q2a"), value: "fine" },
                    { label: t("ext.finder.q2b"), value: "medium" },
                    { label: t("ext.finder.q2c"), value: "curly" },
                  ],
                },
                {
                  legend: t("ext.finder.q3"),
                  options: [
                    { label: t("ext.finder.q3a"), value: "occasion" },
                    { label: t("ext.finder.q3b"), value: "volume" },
                    { label: t("ext.finder.q3c"), value: "updo" },
                    { label: t("ext.finder.q3d"), value: "flat" },
                  ],
                },
              ],
              restart: t("ext.finder.restart"),
              resultLead: t("ext.finder.resultLead"),
              resultTitle: t("ext.finder.resultTitle"),
              selfNote: t("ext.finder.selfNote"),
              step: t.raw("ext.finder.step") as string,
              onRequest: t("ext.labels.onRequestBadge"),
              toPacks: t("ext.finder.toPacks"),
              toTechnique: t("ext.finder.toTechnique"),
            }}
            methods={finderMethods}
          />
        </div>
      </section>

      {/* 4 · Sieben Kapitel, alle gleich aufgebaut: Kopf, Dreierbild (Stück, Tafel, Nahaufnahme), Textband, Packungen */}
      <div className="xt-chapters">
        {showcases.map((s, i) => {
          const name = m(s.id, "name");
          const next = showcases[i + 1];
          const diagramTitle = t("ext.labels.diagram", { name });
          const requestHref = { pathname: "/anfrage" as const, query: { produkt: name, thema: "extensions" } };
          const plate = (
            <div className="xe-plate xt-plate">
              <MethodDiagram id={s.id} title={diagramTitle} />
              {legend}
            </div>
          );
          return (
            <section aria-labelledby={`technik-${s.id}-title`} className="xt-ch" data-gf={`kante-${s.id}`} data-gf-a="0.8" data-gf-ma="0.65" data-request={s.onRequest || undefined} id={`technik-${s.id}`} key={s.id}>
              <div className="af-wrap xt-ch__in">
                <header className="xt-ch__head">
                  <div className="xt-ch__titles">
                    <p className="xt-ch__meta">
                      <span aria-hidden="true" className="xt-num xt-ch__num">
                        {ROMAN[i]}
                      </span>
                      <span aria-hidden="true" className="xt-ch__rule" />
                      <span className="xt-micro">{t("ext.labels.count", { n: i + 1 })}</span>
                      {s.onRequest ? <span className="xt-pill">{t("ext.labels.onRequestBadge")}</span> : null}
                    </p>
                    <h2 className="xt-title xt-ch__name" data-gf-quiet id={`technik-${s.id}-title`}>
                      {name}
                    </h2>
                    <p className="xt-tag" data-gf-quiet>
                      {m(s.id, "tagline")}
                    </p>
                  </div>
                  <div className="xt-ch__aside" data-gf-quiet>
                    {s.products.length ? (
                      <a className="xt-link" href={`#technik-${s.id}-packungen`}>
                        {t("ext.finder.toPacks")} <Arrow />
                      </a>
                    ) : (
                      <Link className="xt-link" href={requestHref}>
                        {t("ext.labels.requestCta")} <Arrow />
                      </Link>
                    )}
                  </div>
                </header>

                {s.image ? (
                  <SwipeRegion className="xt-trip" label={t("ext.labels.pairRegion", { name })}>
                    <figure className="xt-frame">
                      <div className="xt-frame__box xt-frame__box--photo" data-film={s.film ? "" : undefined}>
                        {s.film ? (
                          <>
                            <Image alt="" fill sizes="(max-width: 760px) 78vw, (max-width: 1080px) 32vw, 400px" src={s.film.poster} />
                            <AmbientVideo desktop={s.film.src} mobile={s.film.src} skip={ATELIER_FILM_SKIP} />
                            <span className="xt-micro xt-frame__badge">{t("ext.labels.film")}</span>
                            <FilmSwitch label={t("ext.labels.motionPause")} />
                          </>
                        ) : (
                          <Image alt={name} fill sizes="(max-width: 760px) 78vw, (max-width: 1080px) 32vw, 400px" src={s.image} />
                        )}
                      </div>
                      <figcaption className="xt-micro">{s.film ? t("ext.hero.filmKicker") : t("ext.labels.pieceCaption")}</figcaption>
                    </figure>
                    <figure className="xt-frame">
                      <div className="xt-frame__box xt-frame__box--plate">{plate}</div>
                      <figcaption className="xt-micro">{t("ext.labels.plateCaption")}</figcaption>
                    </figure>
                    {s.detail ? (
                      <figure className="xt-frame">
                        <div className="xt-frame__box xt-frame__box--photo">
                          <Image alt="" fill sizes="(max-width: 760px) 78vw, (max-width: 1080px) 32vw, 400px" src={s.detail} />
                        </div>
                        <figcaption className="xt-micro">{t("ext.labels.detailCaption")}</figcaption>
                      </figure>
                    ) : null}
                  </SwipeRegion>
                ) : (
                  <figure className="xt-ch__plate">{plate}</figure>
                )}

                <div className="xt-ch__body">
                  <div className="xt-band">
                    <div className="xt-band__how">
                      <h3 className="xt-micro">{t("ext.labels.how")}</h3>
                      <p className="xt-text xt-text--ink">{m(s.id, "how")}</p>
                    </div>
                    <dl className="xt-facts">
                      {(["who", "fix", "wear", "heatGlue", "best"] as const).map((key) => (
                        <div key={key}>
                          <dt className="xt-micro">{t(`ext.labels.${key}`)}</dt>
                          <dd>{m(s.id, key)}</dd>
                        </div>
                      ))}
                    </dl>
                    {/* Am Handy zugeklappt; ab 761 px offen und ohne Schalter (siehe extensions.css, ::details-content) */}
                    <details className="xt-more">
                      <summary>
                        <span>{t("ext.labels.moreInfo")}</span>
                        <i aria-hidden="true" />
                      </summary>
                      <div className="xt-more__lists">
                        <div>
                          <h3 className="xt-micro">{t("ext.labels.pros")}</h3>
                          <ul className="xt-ticks">
                            {list(s.id, "pros").map((item) => (
                              <li key={item}>{item}</li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <h3 className="xt-micro">{t("ext.labels.consider")}</h3>
                          <ul className="xt-notes">
                            {list(s.id, "consider").map((item) => (
                              <li key={item}>{item}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </details>
                  </div>

                  {s.products.length ? (
                    <div className="xt-packs" id={`technik-${s.id}-packungen`}>
                      <h3 className="xt-micro">{t("ext.labels.inShop")}</h3>
                      <ul className="xt-packs__list">
                        {s.products.map((p) => (
                          <li key={p.slug}>
                            <PackRow locale={locale} product={p} />
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : (
                    <div className="xt-packs xt-packs--request">
                      <p className="xt-text">{t("ext.labels.onRequest")}</p>
                      <Link className="af-cta-gold af-glass af-glass--gold" href={requestHref}>
                        {t("ext.labels.requestCta")} <Arrow />
                      </Link>
                    </div>
                  )}
                </div>

                {/* Eine Zeile zum Schluss: andere Farben (links), Übersicht und nächste Technik (rechts) */}
                <div className="xt-ch__end" data-gf-quiet>
                  {s.products.length ? (
                    <Link className="xt-link" href={{ pathname: "/anfrage", query: { produkt: `${name}, ${t("ext.labels.otherColors")}`, thema: "extensions" } }}>
                      {t("ext.labels.otherColors")} <Arrow />
                    </Link>
                  ) : null}
                  <div className="xt-ch__nav">
                    <Link className="xt-link" href={`/ratgeber/${guideSlugOf(s.id)}`}>
                      {t("ext.labels.guideLink", { name })}
                    </Link>
                    <a className="xt-link" href="#techniken">
                      {t("ext.labels.toOverview")}
                    </a>
                    {next ? (
                      <a className="xt-link" href={`#technik-${next.id}`}>
                        {t("ext.labels.next", { name: m(next.id, "name") })} <Arrow />
                      </a>
                    ) : null}
                  </div>
                </div>
              </div>
            </section>
          );
        })}
      </div>

      {/* 5 · Vergleich: Tabelle auf einer Tafel, nur Haarlinien */}
      <section aria-labelledby="xe-compare-title" className="xt-sec xt-compare" data-gf="thread" data-gf-a="0.5" data-gf-hush=".xt-compare__plate">
        <div className="af-wrap">
          <header className="xt-head xt-head--stack" data-gf-quiet>
            <p className="xt-eyebrow">{t("ext.compare.kicker")}</p>
            <h2 className="xt-title" id="xe-compare-title">
              {emph(t("ext.compare.title"))}
            </h2>
            <p className="xt-lead">{t("ext.compare.lead")}</p>
          </header>
          <div className="xe-plate xt-compare__plate">
            <SwipeRegion className="xt-compare__scroll" label={t("ext.labels.compareRegion")}>
              <table>
                <thead>
                  <tr>
                    <th scope="col">
                      <span className="af-sr">{t("ext.compare.technique")}</span>
                    </th>
                    {showcases.map((s) => (
                      <th key={s.id} scope="col">
                        {/* Einwort-Namen mit Bindestrich (Clip-in, Tape-In, Keratin-Bondings) nicht am Bindestrich umbrechen */}
                        <a className={m(s.id, "name").includes(" ") ? undefined : "xt-nowrap"} href={`#technik-${s.id}`}>
                          {m(s.id, "name")}
                        </a>
                        {s.onRequest ? <small className="xt-micro">{t("ext.labels.onRequestBadge")}</small> : null}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {compareRows.map((row) => (
                    <tr key={row.key}>
                      <th className="xt-micro" scope="row">
                        {row.label}
                      </th>
                      {showcases.map((s) => (
                        <td key={s.id}>{row.cell(s.id)}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </SwipeRegion>
            {/* Am Handy (bis 760 px) statt der wischbaren Tabelle: je Technik eine aufklappbare Liste mit denselben Angaben */}
            <ul className="xt-cmp">
              {showcases.map((s) => (
                <li key={s.id}>
                  <details>
                    <summary>
                      <span className="xt-cmp__name">
                        {m(s.id, "name")}
                        {s.onRequest ? <small className="xt-micro">{t("ext.labels.onRequestBadge")}</small> : null}
                      </span>
                      <i aria-hidden="true" />
                    </summary>
                    <dl>
                      {compareRows.map((row) => (
                        <div key={row.key}>
                          <dt>{row.label}</dt>
                          <dd>{row.cell(s.id)}</dd>
                        </div>
                      ))}
                    </dl>
                    <a className="xt-link" href={`#technik-${s.id}`}>
                      {t("ext.compare.toChapter", { name: m(s.id, "name") })} <Arrow />
                    </a>
                  </details>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 6 · Farbe: drei gerade Fotorahmen statt gedrehter Pillen */}
      <section aria-labelledby="xe-color-title" className="xt-sec xe-color" data-gf="thread" data-gf-a="0.7" data-gf-heat="0.6">
        <div className="af-wrap xt-grid xe-color__grid">
          <div className="xe-color__copy" data-gf-quiet>
            <p className="xt-eyebrow">{t("ext.color.kicker")}</p>
            <h2 className="xt-title" id="xe-color-title">
              {emph(t("ext.color.title"))}
            </h2>
            <p className="xt-lead">{t("ext.color.lead")}</p>
            <ol className="xe-steps">
              {(["light", "photo", "answer"] as const).map((step, i) => (
                <li key={step}>
                  <span aria-hidden="true" className="xt-num">
                    {ROMAN[i]}
                  </span>
                  <b>{t(`extensions.colorSteps.${step}.title`)}</b>
                  <span>{t(`extensions.colorSteps.${step}.text`)}</span>
                </li>
              ))}
            </ol>
            <div className="xe-color__cta">
              {whatsapp ? (
                <a className="af-cta-gold af-glass af-glass--gold" href={whatsapp} rel="noopener noreferrer" target="_blank">
                  {t("ext.color.whatsapp")} <span className="af-sr">{t("common.newTab")}</span>
                </a>
              ) : null}
              <Link className="xt-link" href={{ pathname: "/anfrage", query: { thema: "extensions" } }}>
                {t("ext.color.ask")} <Arrow />
              </Link>
            </div>
            <p className="xe-fine">{t("ext.color.note")}</p>
          </div>
          {colorPicks.length ? (
            <SwipeRegion className="xe-color__row" label={t("ext.labels.colorRegion")}>
              {colorPicks.map((p) => (
                <div className="xt-frame__box xt-frame__box--photo" key={p.slug}>
                  {/* Alternativtext: lokalisierter Farbname (Untertitel bis zum ersten Komma) */}
                  <Image alt={productText(p, locale).subtitle.split(",")[0].trim()} fill sizes="(max-width: 760px) 60vw, 240px" src={p.image} />
                </div>
              ))}
            </SwipeRegion>
          ) : null}
        </div>
      </section>

      {/* 7 · Shop */}
      <section aria-labelledby="xe-shop-title" className="xt-sec" data-gf="none" id="packungen">
        <div className="af-wrap">
          <header className="xt-head xt-head--stack">
            <h2 className="xt-title" id="xe-shop-title">
              {emph(t("ext.shop.title"))}
            </h2>
            <p className="xt-lead">{t("ext.shop.lead")}</p>
          </header>
          {/* Packungen mit Technik stehen schon als Zeilen in ihrem Kapitel; hier nur die übrigen (z. B. Double Drawn) */}
          {inShop.length ? (
            <div className="xt-shop__more">
              <p className="xt-micro">{t("ext.shop.more")}</p>
              <ul>
                {inShop.map((id) => (
                  <li key={id}>
                    <a className="xt-link" href={`#technik-${id}-packungen`}>
                      {m(id, "name")} <Arrow />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          {loosePacks.length ? (
            <div className="af-grid">
              {loosePacks.map((product, index) => (
                <ProductCard key={product.slug} locale={locale} priority={index < 2} product={product} />
              ))}
            </div>
          ) : null}
          <div className="af-consultcard xe-consult">
            <div className="af-stack">
              <p className="af-mono">{t("extensions.packKicker")}</p>
              <h3 className="af-h3">{t("extensions.packTitle")}</h3>
              <p className="af-text">{t("extensions.packText")}</p>
            </div>
            <div className="af-consultcard__cta">
              {whatsapp ? (
                <a className="af-cta-gold af-glass af-glass--gold" href={whatsapp} rel="noopener noreferrer" target="_blank">
                  {t("extensions.packWhatsapp")} <span className="af-sr">{t("common.newTab")}</span>
                </a>
              ) : null}
              <Link className="af-cta-line" href={{ pathname: "/anfrage", query: { thema: "extensions" } }}>
                {t("extensions.packAsk")}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 8 · Fragen */}
      <section aria-labelledby="xe-faq-title" className="xt-sec" data-gf="none">
        <div className="af-wrap">
          <div className="xe-faq" data-gf-quiet>
            <h2 className="xt-title" id="xe-faq-title">
              {t("ext.faq.title")}
            </h2>
            <div className="af-faq">
              {faq.map((item) => (
                <details key={item.q}>
                  <summary>
                    <h3 className="af-faq__q">{item.q}</h3>
                    <i aria-hidden="true" />
                  </summary>
                  <p>{item.a}</p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 9 · Anfrage, Salons, Maßanfertigung */}
      <div className="af-wrap">
        <div className="xt-sec" data-gf="phoenix" data-gf-a="0.6">
          <ExtensionsInquiry locale={locale} />
        </div>
        <div className="xt-sec xt-sec--tight">
          <CustomStrip />
        </div>
        <p className="xe-fine xe-fine--end">{t("ext.note")}</p>
      </div>
    </main>
  );
}

/** Ja/Nein-Markierung in der Vergleichstabelle: Symbol plus Text (nie nur Farbe). */
function Mark({ on, text, good }: { on: boolean; text: string; good?: boolean }) {
  return (
    <span className="xe-mark" data-good={good || undefined} data-on={on || undefined}>
      <svg aria-hidden="true" height="14" viewBox="0 0 24 24" width="14">
        {on ? <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="2" /> : <path d="M6 12h12" fill="none" stroke="currentColor" strokeWidth="2" />}
      </svg>
      {text}
    </span>
  );
}

/** Packung im Technik-Kapitel als ruhige Zeile: ganzes Bild 3:4, Farbe, Länge und Menge, Preis. */
async function PackRow({ product, locale }: { product: Product; locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "product" });
  const text = productText(product, locale);
  const unit = unitInfo(product);
  const cm = Number.parseInt(product.length, 10);
  const size = [cm > 0 ? t("spec.lengthValue", { cm }) : null, unit ? (unit.kind === "set" ? t("setSize", { grams: unit.grams, pieces: unit.parts }) : t("packSize", { grams: unit.grams })) : null, unit?.baseCents ? t("unitPrice", { amount: formatPrice(unit.baseCents, locale) }) : null].filter(Boolean).join("\u00a0· ");
  return (
    <Link className="xt-pack" href={`/produkt/${product.slug}`}>
      <span className="xt-pack__img">
        <Image alt="" height={96} sizes="72px" src={product.image} width={72} />
      </span>
      <span className="xt-pack__txt">
        <b>{text.subtitle}</b>
        {size ? <span>{size}</span> : null}
        <i>{formatPrice(product.priceCents, locale)}</i>
      </span>
      <Arrow />
    </Link>
  );
}
