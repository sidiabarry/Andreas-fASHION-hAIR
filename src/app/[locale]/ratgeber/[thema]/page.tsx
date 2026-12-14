import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { Arrow } from "@/components/Arrow";
import { MethodDiagram, MethodLegend } from "@/components/extensions/MethodDiagram";
import { SwipeRegion } from "@/components/extensions/SwipeRegion";
import { JsonLd } from "@/components/JsonLd";
import { GuideAsk } from "@/components/ratgeber/GuideAsk";
import { GuideBuy } from "@/components/ratgeber/GuideBuy";
import { GuideFacts } from "@/components/ratgeber/GuideFacts";
import { GuideFrame } from "@/components/ratgeber/GuideFrame";
import { GuidePieces } from "@/components/ratgeber/GuidePieces";
import { GuideSign } from "@/components/ratgeber/GuideSign";
import { ROMAN } from "@/components/ratgeber/shared";
import { byCategory, imageKindOf, productText } from "@/data/catalog";
import type { Product } from "@/data/catalog";
import { GUIDE_PUBLISHED, GUIDE_TOPICS, GUIDE_UPDATED, guideTopic } from "@/data/guide";
import { METHOD_FACTS, methodShowcases } from "@/data/methods";
import type { Locale } from "@/i18n/locales";
import { Link } from "@/i18n/navigation";
import { METHOD_IDS, methodOf } from "@/lib/collection";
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

/** Kopfbild: höchstens 345 px breit am Schreibtisch, ein Drittel bei 761–1080, 78 vw in der Wischleiste am Handy. */
const FRAME_SIZES = "(min-width: 1081px) 345px, (min-width: 761px) 31vw, 78vw";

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

  // Sofort bestellbar: freie Packungen dieser Technik bzw. Double-Drawn-Packungen (Katalog, ohne verkaufte)
  const sold = await soldSlugs();
  const available = (p: Product) => !p.sold && !sold.has(p.slug);
  const pieces = byCategory("extensions").filter((p) => available(p) && (method ? methodOf(p) === method : p.ends === "full"));

  // Leitstück, Nahaufnahme und Film aus derselben Quelle wie die Extensions-Seite; bei Double Drawn das erste freie Stück
  const showcase = method ? (methodShowcases(available).find((s) => s.id === method) ?? null) : null;
  const lead = method ? (showcase?.image ? (showcase.products.find((p) => p.image === showcase.image) ?? null) : null) : (pieces[0] ?? null);
  const leadAlt = lead
    ? t(imageKindOf(lead) === "staged" ? "product.imageAltStaged" : "product.imageAlt", { name: productText(lead, locale).name, subtitle: productText(lead, locale).subtitle })
    : "";
  // Inszenierte Extensions-Bilder tragen den sichtbaren KI-Hinweis am Bild (docs/COMPLIANCE.md 4e)
  const leadNote = lead && imageKindOf(lead) === "staged" ? t("product.imageNoteStaged") : null;
  const ddSecond = !method && lead ? (lead.secondImage ?? lead.extraImages?.[0] ?? null) : null;
  // Variante: Foto und Tafel (Technik mit freiem Stück), Tafel allein (nur auf Anfrage), zwei Fotos (Double Drawn),
  // nur Text (Double Drawn ohne freies Stück)
  const variant = method ? (lead ? "piece" : "request") : lead ? "ends" : "text";
  const index = method ? METHOD_IDS.indexOf(method) : -1;

  const yes = t("ext.compare.yes");
  const reuse = (id: MethodId) => {
    const value = METHOD_FACTS[id].reuse;
    return value === "always" ? t("ext.compare.always") : value === "yes" ? yes : value === "newTape" ? t("ext.compare.newTape") : t("ext.compare.regrow");
  };
  const others = GUIDE_TOPICS.filter((other) => other.method && other.slug !== topic.slug);
  const legend = <MethodLegend ext={t("ext.labels.legendExt")} fix={t("ext.labels.legendFix")} own={t("ext.labels.legendOwn")} />;
  const plate = method ? (
    <div className="xe-plate rg-plate">
      <MethodDiagram id={method} loading="eager" title={t("ext.labels.diagram", { name })} />
      {legend}
    </div>
  ) : null;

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
        <div className="rg-top" data-variant={variant}>
          {/* Kopf: Pfad, Kennzeile, Frage, Antwort unmittelbar danach, Kaufzeile */}
          <header className="rg-hero">
            <nav aria-label={t("common.breadcrumb")} className="af-crumb rg-crumb">
              <ol>
                <li>
                  <Link href="/ratgeber">{t("guide.crumb")}</Link>
                </li>
                <li aria-current="page">{name}</li>
              </ol>
            </nav>
            {method ? (
              <p className="rg-meta">
                <span aria-hidden="true" className="rg-num rg-meta__num">
                  {ROMAN[index]}
                </span>
                <span aria-hidden="true" className="rg-meta__rule" />
                <span className="rg-micro">{t("ext.labels.count", { n: index + 1 })}</span>
                {variant === "request" ? <span className="rg-pill">{t("ext.labels.onRequestBadge")}</span> : null}
              </p>
            ) : (
              <p className="rg-eyebrow rg-meta">{t("guide.kicker")}</p>
            )}
            <h1 className="rg-title">{question}</h1>
            <p className="rg-answer">{answer}</p>
            <GuideBuy locale={locale} pieces={pieces} product={name} />
          </header>

          {/* Rechts wird gezeigt: das Stück (mit Film, wo vorhanden) und die Tafel; nur auf Anfrage: die Tafel allein */}
          {variant === "piece" && lead ? (
            <SwipeRegion className="rg-pair" label={t("ext.labels.pairRegion", { name })}>
              <GuideFrame
                alt={leadAlt}
                caption={t("ext.labels.pieceCaption")}
                film={showcase?.film ? { pause: t("ext.labels.motionPause"), src: showcase.film.src } : null}
                note={leadNote}
                priority
                sizes={FRAME_SIZES}
                src={lead.image}
              />
              <figure className="rg-frame">
                <div className="rg-frame__box rg-frame__box--plate">{plate}</div>
                <figcaption className="rg-micro">{t("ext.labels.plateCaption")}</figcaption>
              </figure>
            </SwipeRegion>
          ) : null}
          {variant === "request" ? (
            <figure className="rg-solo">
              {plate}
              <figcaption className="rg-micro">{t("ext.labels.plateCaption")}</figcaption>
            </figure>
          ) : null}
          {variant === "ends" && lead ? (
            <SwipeRegion className="rg-pair" label={t("ext.labels.pairRegion", { name })}>
              <GuideFrame alt={leadAlt} caption={t("ext.labels.pieceCaption")} note={leadNote} priority sizes={FRAME_SIZES} src={lead.image} />
              {ddSecond ? <GuideFrame alt="" caption={t("ext.labels.detailCaption")} sizes={FRAME_SIZES} src={ddSecond} /> : null}
            </SwipeRegion>
          ) : null}

          {/* Auf einen Blick: Angaben, Vorteile, Hinweise (Double Drawn: wie die Spitzen fallen) */}
          {method ? (
            <section aria-labelledby="rg-facts-title" className="rg-glance">
              <GuideFacts
                id="rg-facts-title"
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
              <div className="rg-lists">
                <section aria-labelledby="rg-pros">
                  <h2 className="rg-h3" id="rg-pros">
                    {t("ext.labels.pros")}
                  </h2>
                  <ul className="rg-ticks">
                    {list(method, "pros").map((item) => (
                      <li className="rg-text" key={item}>
                        {item}
                      </li>
                    ))}
                  </ul>
                </section>
                <section aria-labelledby="rg-consider">
                  <h2 className="rg-h3" id="rg-consider">
                    {t("ext.labels.consider")}
                  </h2>
                  <ul className="rg-notes">
                    {list(method, "consider").map((item) => (
                      <li className="rg-text" key={item}>
                        {item}
                      </li>
                    ))}
                  </ul>
                </section>
              </div>
            </section>
          ) : (
            <section aria-labelledby="rg-ends" className="rg-glance">
              <div className="rg-glance__facts">
                <h2 className="rg-h2" id="rg-ends">
                  {t("pdp.endsTitle")}
                </h2>
                <p className="rg-lead">{t("pdp.endsLead")}</p>
              </div>
              <div className="rg-ends">
                <div>
                  <h3 className="rg-h3">{t("pdp.endsTaperedLabel")}</h3>
                  <p className="rg-text">{t("pdp.endsTaperedText")}</p>
                </div>
                <div>
                  <h3 className="rg-h3">{t("pdp.endsFullLabel")}</h3>
                  <p className="rg-text">{t("pdp.endsFullText")}</p>
                </div>
              </div>
            </section>
          )}

          <GuideSign locale={locale} />

          {variant === "piece" && showcase?.detail ? <GuideFrame alt="" caption={t("ext.labels.detailCaption")} className="rg-detail" sizes="(min-width: 1081px) 397px, (min-width: 761px) 31vw, 100vw" src={showcase.detail} /> : null}
        </div>

        <GuidePieces locale={locale} pieces={pieces} product={name} />

        <nav aria-labelledby="rg-others" className="rg-next">
          <p className="rg-eyebrow">{t("ext.nav.label")}</p>
          <h2 className="rg-h2" id="rg-others">
            {method ? t("guide.othersTitle") : t("guide.techniquesTitle")}
          </h2>
          <ul className="rg-next__list">
            {others.map((other) => (
              <li key={other.slug}>
                <Link className="rg-next__row" href={`/ratgeber/${other.slug}`}>
                  <span aria-hidden="true" className="rg-next__seal">
                    <MethodDiagram id={other.method!} loading="lazy" title="" variant="detail" />
                  </span>
                  <span aria-hidden="true" className="rg-num rg-next__num">
                    {ROMAN[METHOD_IDS.indexOf(other.method!)]}
                  </span>
                  <span className="rg-next__txt">
                    <span className="rg-row">{m(other.method!, "name")}</span>
                    <span className="rg-small">{m(other.method!, "tagline")}</span>
                  </span>
                  <Arrow />
                </Link>
              </li>
            ))}
          </ul>
          <Link className="rg-link" href="/extensions">
            {t("guide.compareLink")} <Arrow />
          </Link>
        </nav>

        <GuideAsk product={name} topic="extensions" />
      </article>
    </main>
  );
}
