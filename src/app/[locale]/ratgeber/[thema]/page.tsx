import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { Arrow } from "@/components/Arrow";
import { MethodDiagram, MethodLegend } from "@/components/extensions/MethodDiagram";
import { JsonLd } from "@/components/JsonLd";
import { ProductCard } from "@/components/product/ProductCard";
import { GuideAsk } from "@/components/ratgeber/GuideAsk";
import { GuideFacts } from "@/components/ratgeber/GuideFacts";
import { byCategory } from "@/data/catalog";
import { GUIDE_PUBLISHED, GUIDE_TOPICS, GUIDE_UPDATED, guideDate, guideTopic } from "@/data/guide";
import { METHOD_FACTS } from "@/data/methods";
import type { Locale } from "@/i18n/locales";
import { Link } from "@/i18n/navigation";
import { methodOf } from "@/lib/collection";
import type { MethodId } from "@/lib/collection";
import { breadcrumbJsonLd, guideArticleJsonLd } from "@/lib/jsonld";
import { clip, pageMetadata, siteUrl } from "@/lib/seo";
import { soldSlugs } from "@/server/sold";

import "@/components/ratgeber/ratgeber.css";

export async function generateMetadata({ params }: PageProps<"/[locale]/ratgeber/[thema]">): Promise<Metadata> {
  const { locale, thema } = await params;
  const topic = guideTopic(thema);
  if (!topic) return {};
  const t = await getTranslations({ locale, namespace: "guide" });
  return pageMetadata({
    description: clip(t(`topics.${topic.slug}.answer` as "topics.genius-weft.answer"), 155),
    locale: locale as Locale,
    path: `/ratgeber/${topic.slug}`,
    title: t(`topics.${topic.slug}.question` as "topics.genius-weft.question"),
  });
}

export default async function GuideTopicPage({ params }: PageProps<"/[locale]/ratgeber/[thema]">) {
  const { locale: raw, thema } = await params;
  const locale = raw as Locale;
  setRequestLocale(locale);
  const topic = guideTopic(thema);
  if (!topic) notFound();
  const t = await getTranslations({ locale });
  const m = (id: MethodId, field: "name" | "tagline" | "who" | "fix" | "wear" | "heatGlue" | "best") => t(`ext.methods.${id}.${field}` as "ext.methods.clip.name");
  const list = (id: MethodId, field: "pros" | "consider") => t.raw(`ext.methods.${id}.${field}`) as string[];

  const method = topic.method;
  const question = t(`guide.topics.${topic.slug}.question` as "guide.topics.genius-weft.question");
  const answer = t(`guide.topics.${topic.slug}.answer` as "guide.topics.genius-weft.answer");
  const name = method ? m(method, "name") : t("pdp.endsFullLabel");
  const url = `${siteUrl()}/${locale}/ratgeber/${topic.slug}`;
  const [updatedBefore, updatedAfter] = t("guide.updated", { date: "\u0000" }).split("\u0000");

  // Sofort bestellbar: freie Packungen dieser Technik bzw. Double-Drawn-Packungen (Katalog, ohne verkaufte)
  const sold = await soldSlugs();
  const pieces = byCategory("extensions").filter((p) => !p.sold && !sold.has(p.slug) && (method ? methodOf(p) === method : p.ends === "full"));

  const yes = t("ext.compare.yes");
  const reuse = (id: MethodId) => {
    const value = METHOD_FACTS[id].reuse;
    return value === "always" ? t("ext.compare.always") : value === "yes" ? yes : value === "newTape" ? t("ext.compare.newTape") : t("ext.compare.regrow");
  };
  const others = GUIDE_TOPICS.filter((other) => other.method && other.slug !== topic.slug);

  return (
    <main className="af-page af-zone-light rg" data-zone="light">
      <JsonLd
        data={guideArticleJsonLd({
          answer,
          headline: question,
          image: method ? `/assets/illustrations/technik-${method}.svg` : undefined,
          locale,
          modified: GUIDE_UPDATED,
          published: GUIDE_PUBLISHED,
          term: name,
          url,
        })}
      />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: t("common.home"), path: `/${locale}` },
          { name: t("guide.crumb"), path: `/${locale}/ratgeber` },
          { name, path: `/${locale}/ratgeber/${topic.slug}` },
        ])}
      />
      <article className="af-wrap rg-wrap">
        <nav aria-label={t("common.breadcrumb")} className="af-crumb">
          <ol>
            <li>
              <Link href="/ratgeber">{t("guide.crumb")}</Link>
            </li>
            <li aria-current="page">{name}</li>
          </ol>
        </nav>
        <header className="rg-head">
          <h1 className="rg-h1">{question}</h1>
          <p className="rg-answer">{answer}</p>
        </header>

        {method ? (
          <>
            <div className="rg-pair">
              <GuideFacts
                rows={[
                  { label: t("ext.labels.who"), value: m(method, "who") },
                  { label: t("ext.labels.fix"), value: m(method, "fix") },
                  { label: t("ext.labels.wear"), value: m(method, "wear") },
                  { label: t("ext.labels.heatGlue"), value: m(method, "heatGlue") },
                  { label: t("ext.labels.best"), value: m(method, "best") },
                  { label: t("ext.compare.reuse"), value: reuse(method) },
                ]}
                title={t("guide.factsTitle")}
              />
              <figure className="rg-plate">
                <MethodDiagram id={method} loading="lazy" title={t("ext.labels.diagram", { name })} />
                <figcaption>
                  <MethodLegend ext={t("ext.labels.legendExt")} fix={t("ext.labels.legendFix")} own={t("ext.labels.legendOwn")} />
                </figcaption>
              </figure>
            </div>
            <div className="rg-section rg-cols">
              <section aria-labelledby="rg-pros" className="rg-facts">
                <h2 className="rg-h2" id="rg-pros">
                  {t("ext.labels.pros")}
                </h2>
                <ul className="rg-list">
                  {list(method, "pros").map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </section>
              <section aria-labelledby="rg-consider" className="rg-facts">
                <h2 className="rg-h2" id="rg-consider">
                  {t("ext.labels.consider")}
                </h2>
                <ul className="rg-list">
                  {list(method, "consider").map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </section>
            </div>
          </>
        ) : (
          <section aria-labelledby="rg-ends" className="rg-section">
            <h2 className="rg-h2" id="rg-ends">
              {t("pdp.endsTitle")}
            </h2>
            <p className="rg-text">{t("pdp.endsLead")}</p>
            <div className="rg-boxes">
              <div className="rg-box">
                <h3 className="rg-h3">{t("pdp.endsTaperedLabel")}</h3>
                <p className="rg-text">{t("pdp.endsTaperedText")}</p>
              </div>
              <div className="rg-box">
                <h3 className="rg-h3">{t("pdp.endsFullLabel")}</h3>
                <p className="rg-text">{t("pdp.endsFullText")}</p>
              </div>
            </div>
          </section>
        )}

        <section aria-labelledby="rg-shop" className="rg-section">
          <h2 className="rg-h2" id="rg-shop">
            {t("ext.labels.inShop")}
          </h2>
          {pieces.length ? (
            <div className="af-grid">
              {pieces.map((product) => (
                <ProductCard key={product.slug} locale={locale} product={product} />
              ))}
            </div>
          ) : (
            <>
              <p className="rg-text">{t("ext.labels.onRequest")}</p>
              <Link className="rg-line" href={{ pathname: "/anfrage", query: { produkt: name, thema: "extensions" } }}>
                {t("ext.labels.requestCta")} <Arrow />
              </Link>
            </>
          )}
        </section>

        <nav aria-labelledby="rg-others" className="rg-section">
          <h2 className="rg-h2" id="rg-others">
            {method ? t("guide.othersTitle") : t("guide.techniquesTitle")}
          </h2>
          <ul className="rg-others">
            {others.map((other) => (
              <li key={other.slug}>
                <Link href={`/ratgeber/${other.slug}`}>
                  <span className="rg-others__name">{m(other.method!, "name")}</span>
                  <span className="rg-others__tag">{m(other.method!, "tagline")}</span>
                </Link>
              </li>
            ))}
          </ul>
          <Link className="rg-line" href="/extensions">
            {t("guide.compareLink")} <Arrow />
          </Link>
        </nav>

        <GuideAsk product={name} topic="extensions" />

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
      </article>
    </main>
  );
}
