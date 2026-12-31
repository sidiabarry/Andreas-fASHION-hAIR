import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { Arrow } from "@/components/Arrow";
import { MethodDiagram, MethodLegend } from "@/components/extensions/MethodDiagram";
import { JsonLd } from "@/components/JsonLd";
import { OpenDetailsOnWide } from "@/components/pdp/OpenDetailsOnWide";
import { PriceNote } from "@/components/product/PriceNote";
import { GuideAsk } from "@/components/ratgeber/GuideAsk";
import { GuideCompareGroups } from "@/components/ratgeber/GuideCompareGroups";
import type { CompareGroup } from "@/components/ratgeber/GuideCompareGroups";
import { GuideFrame } from "@/components/ratgeber/GuideFrame";
import { GuideJump } from "@/components/ratgeber/GuideJump";
import { GuideSign } from "@/components/ratgeber/GuideSign";
import { GuideMark, GuideTable } from "@/components/ratgeber/GuideTable";
import { buyKey, cheapestFirst, emph, pieceFacts, ROMAN } from "@/components/ratgeber/shared";
import { VISIBLE_CATEGORY_IDS, byCategory, isCategoryId } from "@/data/catalog";
import type { Product } from "@/data/catalog";
import { GUIDE_TERMS, GUIDE_TOPICS, guidePriceValues } from "@/data/guide";
import { METHOD_FACTS } from "@/data/methods";
import { MADE_TO_ORDER_DAYS } from "@/config/shipping";
import { LOCALE_TAGS } from "@/i18n/locales";
import type { Locale } from "@/i18n/locales";
import { Link } from "@/i18n/navigation";
import { methodOf } from "@/lib/collection";
import type { MethodId } from "@/lib/collection";
import { breadcrumbJsonLd, guideTermSetJsonLd } from "@/lib/jsonld";
import { formatPrice } from "@/lib/money";
import { pageMetadata, siteUrl } from "@/lib/seo";
import { soldSlugs } from "@/server/sold";

import "@/components/ratgeber/ratgeber.css";

export async function generateMetadata({ params }: PageProps<"/[locale]/ratgeber">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "guide" });
  return pageMetadata({ description: t("metaDescription"), locale: locale as Locale, path: "/ratgeber", title: t("metaTitle") });
}

const firstSentence = (text: string) => text.split(/(?<=[.!?])\s+/)[0];

export default async function GuidePage({ params }: PageProps<"/[locale]/ratgeber">) {
  const { locale: raw } = await params;
  const locale = raw as Locale;
  setRequestLocale(locale);
  const t = await getTranslations({ locale });
  const base = `${siteUrl()}/${locale}`;
  const sold = await soldSlugs();
  const priceValues = guidePriceValues(sold, locale);
  const methodName = (id: MethodId) => t(`ext.methods.${id}.name` as "ext.methods.clip.name");
  const topicText = (slug: string, field: "question" | "answer") =>
    t(`guide.topics.${slug}.${field}` as "guide.topics.genius-weft.question", field === "answer" ? priceValues : undefined);
  const topicTerm = (slug: string, method: MethodId | null) =>
    method ? methodName(method) : slug === "double-drawn" ? t("pdp.endsFullLabel") : t(`guide.topics.${slug}.term` as "guide.topics.topper-oder-peruecke.term");
  const techniques = GUIDE_TOPICS.filter((topic) => topic.method);
  const extras = GUIDE_TOPICS.filter((topic) => !topic.method);

  // Freie Stücke je Technik (Katalog, ohne verkaufte): Preis „ab“ mit Einheit und Grundpreis desselben Stücks
  const free = byCategory("extensions").filter((p) => !p.sold && !sold.has(p.slug));
  const piecesOf = (id: MethodId) => free.filter((p) => methodOf(p) === id);
  const buyLine = async (pieces: Product[]) => {
    if (!pieces.length) return null;
    const cheapest = cheapestFirst(pieces)[0];
    const facts = await pieceFacts(cheapest, locale);
    return [t(`guide.${buyKey(pieces)}`, { price: formatPrice(cheapest.priceCents, locale) }), facts.unit, facts.base].filter(Boolean).join(" · ");
  };
  const rowsIndex = await Promise.all(
    techniques.map(async ({ method, slug }, i) => ({ buy: await buyLine(piecesOf(method!)), method: method!, num: ROMAN[i], slug })),
  );
  // Double Drawn: Nahaufnahme des ersten freien Stücks als Bild der „Weiteren Antworten“
  const ddLead = free.find((p) => p.ends === "full") ?? null;
  const ddImage = ddLead ? (ddLead.secondImage ?? ddLead.extraImages?.[0] ?? null) : null;

  const yes = t("ext.compare.yes");
  const no = t("ext.compare.no");
  const glueText = (glue: "none" | "tape" | "keratin") => (glue === "none" ? no : glue === "tape" ? t("ext.compare.tape") : t("ext.compare.keratin"));
  const rows = techniques.map(({ method, slug }) => {
    const facts = METHOD_FACTS[method!];
    return {
      cells: [
        facts.self ? t("ext.compare.self") : t("ext.compare.pro"),
        t(`ext.methods.${method!}.fix` as "ext.methods.clip.fix"),
        <GuideMark key="heat" on={facts.heat} text={facts.heat ? yes : no} />,
        <GuideMark key="glue" on={facts.glue !== "none"} text={glueText(facts.glue)} />,
        <GuideMark key="daily" on={facts.daily} text={facts.daily ? yes : no} />,
      ],
      head: (
        <span className="rg-table__head">
          <span aria-hidden="true" className="rg-table__seal">
            <MethodDiagram id={method!} loading="lazy" title="" variant="detail" />
          </span>
          <Link className={methodName(method!).includes(" ") ? undefined : "rg-nowrap"} href={`/ratgeber/${slug}`}>
            {methodName(method!)}
          </Link>
        </span>
      ),
      key: slug,
    };
  });

  // Vergleich am Handy: je Kriterium die Antworten in der Reihenfolge ihres ersten Auftretens, Techniken in I–VII
  const group = (key: string, title: string, answer: (id: MethodId) => { label: string; mark?: boolean }): CompareGroup => {
    const answers: CompareGroup["answers"] = [];
    for (const { method } of techniques) {
      const value = answer(method!);
      const found = answers.find((a) => a.label === value.label);
      if (found) found.names.push(methodName(method!));
      else answers.push({ ...value, names: [methodName(method!)] });
    }
    return { answers, key, title };
  };
  const compareGroups = [
    group("who", t("ext.compare.who"), (id) => ({ label: METHOD_FACTS[id].self ? t("ext.compare.self") : t("ext.compare.pro") })),
    group("heat", t("ext.compare.heat"), (id) => ({ label: METHOD_FACTS[id].heat ? yes : no, mark: METHOD_FACTS[id].heat })),
    group("glue", t("ext.compare.glue"), (id) => ({ label: glueText(METHOD_FACTS[id].glue), mark: METHOD_FACTS[id].glue !== "none" })),
    group("daily", t("ext.compare.daily"), (id) => ({ label: METHOD_FACTS[id].daily ? yes : no, mark: METHOD_FACTS[id].daily })),
  ];

  const collator = new Intl.Collator(LOCALE_TAGS[locale]);
  const terms = GUIDE_TERMS.map((term) => ({
    ...term,
    name: t(`guide.terms.${term.id}.term` as "guide.terms.topper.term"),
    text: t(`guide.terms.${term.id}.text` as "guide.terms.topper.text", { mFrom: MADE_TO_ORDER_DAYS[0], mTo: MADE_TO_ORDER_DAYS[1] }),
  })).sort((a, b) => collator.compare(a.name, b.name));
  // Initiale des ersten Begriffs je Buchstabe (ohne Akzent, wie im Lexikon)
  const initialOf = (name: string) => name.normalize("NFD").charAt(0).toLocaleUpperCase(LOCALE_TAGS[locale]);

  const termLink = (term: (typeof terms)[number]) => {
    if (term.category && isCategoryId(term.category) && VISIBLE_CATEGORY_IDS.includes(term.category)) {
      return (
        <Link className="rg-link" href={{ pathname: "/kollektion", query: { kategorie: term.category } }}>
          {t(`categories.${term.category}.label` as "categories.topper.label")} <Arrow />
        </Link>
      );
    }
    if (term.href === "/extensions") {
      return (
        <Link className="rg-link" href="/extensions">
          {t("nav.extensions")} <Arrow />
        </Link>
      );
    }
    if (term.href === "/massanfertigung") {
      return (
        <Link className="rg-link" href="/massanfertigung">
          {t("nav.custom")} <Arrow />
        </Link>
      );
    }
    return null;
  };

  const legend = <MethodLegend ext={t("ext.labels.legendExt")} fix={t("ext.labels.legendFix")} own={t("ext.labels.legendOwn")} />;

  return (
    <main className="af-page af-zone-light rg" data-zone="light">
      <JsonLd
        data={guideTermSetJsonLd({
          locale,
          name: t("guide.title"),
          terms: [
            ...GUIDE_TOPICS.map(({ method, slug }) => ({
              description: topicText(slug, "answer"),
              name: topicTerm(slug, method),
              url: `${base}/ratgeber/${slug}`,
            })),
            ...terms.map((term) => ({ description: term.text, name: term.name, url: `${base}/ratgeber#${term.id}` })),
          ],
        })}
      />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: t("common.home"), path: `/${locale}` },
          { name: t("guide.crumb"), path: `/${locale}/ratgeber` },
        ])}
      />
      <div className="af-wrap rg-wrap">
        {/* Titelseite: Kopf und sieben Zeilen links, rechts die Tafel der Zeile unter Zeiger oder Fokus (reines CSS, :has()) */}
        <div className="rg-cover">
          <header className="rg-head">
            <p className="rg-eyebrow">{t("guide.kicker")}</p>
            <h1 className="rg-title--page">{emph(t("guide.titleEm"))}</h1>
            <p className="rg-lead">{t("guide.lead")}</p>
            <GuideJump
              items={[
                { href: "#rg-techniques", key: "techniques", label: t("ext.nav.label") },
                { href: "#rg-table", key: "table", label: t("ext.compare.kicker") },
                { href: "#begriffe", key: "terms", label: t("guide.termsTitle") },
                { href: "/fragen", key: "faq", label: t("footer.faq"), route: true },
              ]}
              label={t("guide.onPage")}
            />
          </header>

          <section aria-labelledby="rg-techniques" className="rg-index">
            <h2 className="rg-index__title rg-h3" id="rg-techniques">
              {t("guide.techniquesTitle")}
            </h2>
            <ol className="rg-entries">
              {rowsIndex.map((row) => (
                <li className="rg-entry rg-entry--num" key={row.slug}>
                  <span aria-hidden="true" className="rg-entry__seal">
                    <MethodDiagram id={row.method} loading="lazy" title="" variant="detail" />
                  </span>
                  <span aria-hidden="true" className="rg-num rg-entry__num">
                    {row.num}
                  </span>
                  <h3 className="rg-row rg-entry__name">
                    <Link className="rg-entry__link" href={`/ratgeber/${row.slug}`}>
                      {methodName(row.method)}
                    </Link>
                  </h3>
                  <Arrow />
                  <p className="rg-text rg-entry__text">{firstSentence(topicText(row.slug, "answer"))}</p>
                  <p className="rg-small rg-entry__meta">{row.buy ?? <span className="rg-pill">{t("ext.labels.onRequestBadge")}</span>}</p>
                </li>
              ))}
            </ol>
            <div className="rg-index__note rg-small">
              <PriceNote locale={locale} />
            </div>
          </section>

          <div aria-hidden="true" className="rg-index__stage">
            <figure className="xe-plate rg-index__plate">
              <div className="rg-figs">
                {rowsIndex.map((row, i) => (
                  <div className="rg-fig" key={row.slug}>
                    <MethodDiagram id={row.method} loading={i === 0 ? "eager" : "lazy"} title="" />
                  </div>
                ))}
              </div>
              <figcaption>{legend}</figcaption>
              <p className="rg-micro rg-index__count">
                {rowsIndex.map((row, i) => (
                  <span key={row.slug}>{t("ext.labels.count", { n: i + 1 })}</span>
                ))}
              </p>
            </figure>
          </div>
        </div>

        {/* Vergleich: ab 761 px Tabelle auf der Tafel, am Handy vier Blöcke und die ganze Tabelle auf Abruf */}
        <section aria-labelledby="rg-table-title" className="rg-cmp" id="rg-table">
          <h2 className="rg-h2" id="rg-table-title">
            {t("guide.tableTitle")}
          </h2>
          <p className="rg-lead">{t("guide.tableCaption")}</p>
          <GuideCompareGroups groups={compareGroups} />
          <details className="rg-cmp__all">
            <summary>
              <span>{t("guide.tableAll")}</span>
              <i aria-hidden="true" className="rg-plus" />
            </summary>
            <GuideTable
              caption={t("guide.tableCaption")}
              columns={[t("ext.compare.technique"), t("ext.compare.who"), t("ext.compare.fix"), t("ext.compare.heat"), t("ext.compare.glue"), t("ext.compare.daily")]}
              region={t("ext.labels.compareRegion")}
              rows={rows}
            />
          </details>
          <OpenDetailsOnWide keepOpen minWidth={761} selector=".rg-cmp__all" />
          <Link className="rg-link" href="/extensions">
            {t("guide.compareLink")} <Arrow />
          </Link>
        </section>

        {/* Weitere Antworten: Double Drawn, Privatverkauf-Ratgeber und die Fragen-Seite */}
        <section aria-labelledby="rg-more-title" className="rg-more" data-solo={ddImage ? undefined : ""} id="rg-more">
          <h2 className="rg-h2" id="rg-more-title">
            {t("guide.moreTitle")}
          </h2>
          <ul className="rg-entries rg-more__list">
            {extras.map((extra) => (
              <li className="rg-entry" key={extra.slug}>
                <h3 className="rg-row rg-entry__name">
                  <Link className="rg-entry__link" href={`/ratgeber/${extra.slug}`}>
                    {topicText(extra.slug, "question")}
                  </Link>
                </h3>
                <Arrow />
                <p className="rg-text rg-entry__text">{firstSentence(topicText(extra.slug, "answer"))}</p>
              </li>
            ))}
            <li className="rg-entry">
              <h3 className="rg-row rg-entry__name">
                <Link className="rg-entry__link" href="/fragen">
                  {t("faqPage.title")}
                </Link>
              </h3>
              <Arrow />
              <p className="rg-text rg-entry__text">{t("faqPage.metaDescription")}</p>
            </li>
          </ul>
          {ddImage ? <GuideFrame alt="" caption={t("pdp.endsFullLabel")} className="rg-more__frame" sizes="(min-width: 1081px) 397px, (min-width: 761px) 40vw, 100vw" src={ddImage} /> : null}
        </section>

        <section aria-labelledby="begriffe" className="rg-lex">
          <h2 className="rg-h2" id="begriffe">
            {t("guide.termsTitle")}
          </h2>
          <dl className="rg-terms">
            {terms.map((term, i) => {
              const initial = initialOf(term.name);
              const first = i === 0 || initialOf(terms[i - 1].name) !== initial;
              return (
                <div className="rg-term" key={term.id}>
                  <dt className="rg-row" id={term.id}>
                    {first ? (
                      <span aria-hidden="true" className="rg-term__initial">
                        {initial}
                      </span>
                    ) : null}
                    {term.name}
                  </dt>
                  <dd>
                    <p className="rg-text">{term.text}</p>
                    {termLink(term)}
                  </dd>
                </div>
              );
            })}
          </dl>
        </section>

        <GuideSign locale={locale} />

        <GuideAsk />
      </div>
    </main>
  );
}
