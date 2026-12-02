import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { Arrow } from "@/components/Arrow";
import { JsonLd } from "@/components/JsonLd";
import { GuideAsk } from "@/components/ratgeber/GuideAsk";
import { GuideTable } from "@/components/ratgeber/GuideTable";
import { VISIBLE_CATEGORY_IDS, isCategoryId } from "@/data/catalog";
import { GUIDE_TERMS, GUIDE_TOPICS, GUIDE_UPDATED, guideDate } from "@/data/guide";
import { METHOD_FACTS } from "@/data/methods";
import { MADE_TO_ORDER_DAYS } from "@/config/shipping";
import { LOCALE_TAGS } from "@/i18n/locales";
import type { Locale } from "@/i18n/locales";
import { Link } from "@/i18n/navigation";
import type { MethodId } from "@/lib/collection";
import { breadcrumbJsonLd, guideTermSetJsonLd } from "@/lib/jsonld";
import { pageMetadata, siteUrl } from "@/lib/seo";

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
  const methodName = (id: MethodId) => t(`ext.methods.${id}.name` as "ext.methods.clip.name");
  const topicText = (slug: string, field: "question" | "answer") => t(`guide.topics.${slug}.${field}` as "guide.topics.genius-weft.question");
  const techniques = GUIDE_TOPICS.filter((topic) => topic.method);
  const doubleDrawn = GUIDE_TOPICS.find((topic) => !topic.method)!;

  const yes = t("ext.compare.yes");
  const no = t("ext.compare.no");
  const rows = techniques.map(({ method, slug }) => {
    const facts = METHOD_FACTS[method!];
    return {
      cells: [
        facts.self ? t("ext.compare.self") : t("ext.compare.pro"),
        t(`ext.methods.${method!}.fix` as "ext.methods.clip.fix"),
        facts.heat ? yes : no,
        facts.glue === "none" ? no : facts.glue === "tape" ? t("ext.compare.tape") : t("ext.compare.keratin"),
        facts.daily ? yes : no,
      ],
      head: <Link href={`/ratgeber/${slug}`}>{methodName(method!)}</Link>,
      key: slug,
    };
  });

  const collator = new Intl.Collator(LOCALE_TAGS[locale]);
  const terms = GUIDE_TERMS.map((term) => ({
    ...term,
    name: t(`guide.terms.${term.id}.term` as "guide.terms.topper.term"),
    text: t(`guide.terms.${term.id}.text` as "guide.terms.topper.text", { mFrom: MADE_TO_ORDER_DAYS[0], mTo: MADE_TO_ORDER_DAYS[1] }),
  })).sort((a, b) => collator.compare(a.name, b.name));

  const termLink = (term: (typeof terms)[number]) => {
    if (term.category && isCategoryId(term.category) && VISIBLE_CATEGORY_IDS.includes(term.category)) {
      return (
        <Link className="af-link rg-inline" href={{ pathname: "/kollektion", query: { kategorie: term.category } }}>
          {t(`categories.${term.category}.label` as "categories.topper.label")}
        </Link>
      );
    }
    if (term.href === "/extensions") return <Link className="af-link rg-inline" href="/extensions">{t("nav.extensions")}</Link>;
    if (term.href === "/massanfertigung") return <Link className="af-link rg-inline" href="/massanfertigung">{t("nav.custom")}</Link>;
    return null;
  };

  const [updatedBefore, updatedAfter] = t("guide.updated", { date: "\u0000" }).split("\u0000");

  return (
    <main className="af-page af-zone-light rg" data-zone="light">
      <JsonLd
        data={guideTermSetJsonLd({
          locale,
          name: t("guide.title"),
          terms: [
            ...GUIDE_TOPICS.map(({ method, slug }) => ({
              description: topicText(slug, "answer"),
              name: method ? methodName(method) : t("pdp.endsFullLabel"),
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
        <header className="rg-head">
          <p className="af-mono">{t("guide.kicker")}</p>
          <h1 className="rg-h1">{t("guide.title")}</h1>
          <p className="rg-lead">{t("guide.lead")}</p>
        </header>

        <section aria-labelledby="rg-techniques" className="rg-section">
          <h2 className="rg-h2" id="rg-techniques">
            {t("guide.techniquesTitle")}
          </h2>
          <ol className="rg-topics">
            {techniques.map(({ method, slug }) => (
              <li key={slug}>
                <h3 className="rg-h3">
                  <Link className="af-link" href={`/ratgeber/${slug}`}>
                    {methodName(method!)}
                  </Link>
                </h3>
                <p className="rg-text">{firstSentence(topicText(slug, "answer"))}</p>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="rg-table" className="rg-section">
          <h2 className="rg-h2" id="rg-table">
            {t("guide.tableTitle")}
          </h2>
          <GuideTable
            caption={t("guide.tableCaption")}
            columns={[t("ext.compare.technique"), t("ext.compare.who"), t("ext.compare.fix"), t("ext.compare.heat"), t("ext.compare.glue"), t("ext.compare.daily")]}
            region={t("ext.labels.compareRegion")}
            rows={rows}
          />
          <Link className="rg-line" href="/extensions">
            {t("guide.compareLink")} <Arrow />
          </Link>
        </section>

        <section aria-labelledby="rg-more" className="rg-section">
          <h2 className="rg-h2" id="rg-more">
            {t("guide.moreTitle")}
          </h2>
          <ul className="rg-topics">
            <li>
              <h3 className="rg-h3">
                <Link className="af-link" href={`/ratgeber/${doubleDrawn.slug}`}>
                  {topicText(doubleDrawn.slug, "question")}
                </Link>
              </h3>
              <p className="rg-text">{firstSentence(topicText(doubleDrawn.slug, "answer"))}</p>
            </li>
            <li>
              <h3 className="rg-h3">
                <Link className="af-link" href="/fragen">
                  {t("faqPage.title")}
                </Link>
              </h3>
              <p className="rg-text">{t("faqPage.metaDescription")}</p>
            </li>
          </ul>
        </section>

        <section aria-labelledby="begriffe" className="rg-section">
          <h2 className="rg-h2" id="begriffe">
            {t("guide.termsTitle")}
          </h2>
          <dl className="rg-terms">
            {terms.map((term) => (
              <div key={term.id}>
                <dt id={term.id}>{term.name}</dt>
                <dd>
                  <p className="rg-text">{term.text}</p>
                  {termLink(term)}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <GuideAsk />

        <footer className="rg-foot">
          <p>
            {updatedBefore}
            <time dateTime={GUIDE_UPDATED}>{guideDate(locale)}</time>
            {updatedAfter}
          </p>
          <p>
            {t.rich("guide.source", {
              link: (chunks) => (
                <Link className="af-link" href="/ueber-andrea">
                  {chunks}
                </Link>
              ),
            })}
          </p>
        </footer>
      </div>
    </main>
  );
}
