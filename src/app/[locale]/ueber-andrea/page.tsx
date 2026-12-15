import type { Metadata } from "next";
import Image from "next/image";
import type { CSSProperties } from "react";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { Arrow } from "@/components/Arrow";
import { AmbientVideo } from "@/components/fx/AmbientVideo";
import { HairStage } from "@/components/fx/HairStage";
import { MotionSwitch } from "@/components/fx/MotionSwitch";
import { JsonLd } from "@/components/JsonLd";
import { Dock } from "@/components/home/Dock";
import { Reveal } from "@/components/home/Reveal";
import { homeValues, openingHours, whatsappHref } from "@/components/home/values";
import { Words } from "@/components/home/Words";
import { Logo } from "@/components/Logo";
import { company } from "@/config/company";
import { getProductById, imageKindOf, productText } from "@/data/catalog";
import type { Locale } from "@/i18n/locales";
import { Link } from "@/i18n/navigation";
import { aboutPageJsonLd, breadcrumbJsonLd, FOUNDER_NAME } from "@/lib/jsonld";
import { pageMetadata, siteUrl } from "@/lib/seo";

import "@/components/home/home.css";
import "./about.css";

export async function generateMetadata({ params }: PageProps<"/[locale]/ueber-andrea">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "about" });
  return pageMetadata({ description: t("metaDescription"), image: "/assets/og/andreia.jpg", imageAlt: t("portraitAlt"), locale: locale as Locale, path: "/ueber-andrea", title: t("metaTitle") });
}

/** „Für jede Haarfarbe“: echte Stücke aus dem Atelier, hell bis dunkel, glatt bis lockig. */
const COLOR_IDS = [427, 425, 422, 287, 426, 415, 58, 424];
const imageOf = (id: number, fallback: string) => getProductById(id)?.image ?? fallback;
/** Echtes Foto von Andrea (vom Inhaber bereitgestellt, unbearbeitet). */
const PORTRAIT = "/assets/content/andreia.jpg";

type Chapter = { label: string; title: string; text: string; quote?: string };

export default async function AboutPage({ params }: PageProps<"/[locale]/ueber-andrea">) {
  const { locale: raw } = await params;
  const locale = raw as Locale;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "about" });
  const th = await getTranslations({ locale, namespace: "home" });
  const tcol = await getTranslations({ locale, namespace: "collection" });
  const tm = await getTranslations({ locale, namespace: "meta" });
  const v = homeValues(locale);
  const chapters = t.raw("chapters") as Chapter[];
  const trust = (t.raw("trust") as unknown[]).map((_, i) => ({ text: t(`trust.${i}.text`, v), title: t(`trust.${i}.title`, v) }));
  const colors = COLOR_IDS.map((id) => getProductById(id))
    .filter((p) => p !== undefined)
    .map((p) => ({ image: imageOf(p.id, p.image), name: productText(p, locale).subtitle, slug: p.slug, staged: imageKindOf(p) === "staged" }));
  const a = company.address;
  const symbol = th("symbolImage");
  const wa = whatsappHref;
  const waNote = th("whatsappNote");

  const head = (i: number) => (
    <>
      <p className="aa-label h-in">
        <span>{String(i + 1).padStart(2, "0")}</span> {chapters[i].label}
      </p>
      <h2 className="h-title h-in" id={`kapitel-${i + 1}-title`}>
        <Words text={chapters[i].title} />
      </h2>
    </>
  );
  const quote = (i: number, big = false) =>
    chapters[i].quote ? (
      <figure className={`aa-quote h-in${big ? " aa-quote--big" : ""}`}>
        <blockquote>{chapters[i].quote}</blockquote>
        <figcaption>{t("quoteBy")}</figcaption>
      </figure>
    ) : null;

  const tc = await getTranslations({ locale, namespace: "common" });
  const thero = await getTranslations({ locale, namespace: "hero" });
  const tn = await getTranslations({ locale, namespace: "nav" });
  const pageUrl = `${siteUrl()}/${locale}/ueber-andrea`;

  return (
    <main className="home about">
      <JsonLd
        data={aboutPageJsonLd({ description: t("metaDescription"), image: `${siteUrl()}${PORTRAIT}`, jobTitle: t("schemaJobTitle"), locale, name: t("metaTitle"), url: pageUrl })}
      />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: tc("home"), path: `/${locale}` },
          { name: tn("about"), path: `/${locale}/ueber-andrea` },
        ])}
      />
      <Reveal />

      {/* Eröffnung: Andrea selbst, echtes Foto ohne Retusche (Vertrauen durch Belege, besucher.md Regel 8) */}
      <section aria-labelledby="about-title" className="aa-open">
        <div className="af-wrap aa-open__grid">
          <div className="aa-open__in">
            <p className="h-eyebrow">{t("kicker")}</p>
            <h1 className="h-title h-title--xl" id="about-title">
              <Words text={t("title")} />
            </h1>
            <p className="h-lead">{t("lead")}</p>
            <nav aria-label={t("chaptersLabel")} className="aa-index">
              <ol>
                {chapters.map((c, i) => (
                  <li key={c.label}>
                    <a href={`#kapitel-${i + 1}`}>
                      <span aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                      {c.label}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          </div>
          <figure className="aa-portrait">
            <div className="aa-portrait__frame">
              <Image alt={t("portraitAlt")} fill priority quality={80} sizes="(max-width: 899px) 100vw, 42vw" src={PORTRAIT} />
            </div>
            <figcaption>
              <span className="aa-portrait__name">{FOUNDER_NAME}</span>
              <span className="aa-portrait__role">{t("schemaJobTitle")}</span>
            </figcaption>
          </figure>
        </div>
      </section>

      {/* 1 Rio: die Zahl als Bild */}
      <section aria-labelledby="kapitel-1-title" className="aa-ch aa-ch--numeral" id="kapitel-1">
        <div className="af-wrap aa-numeral">
          <p aria-hidden="true" className="aa-numeral__big h-in">
            19
          </p>
          <div className="aa-copy">
            {head(0)}
            <p className="h-lead h-in">{chapters[0].text}</p>
            {quote(0)}
          </div>
        </div>
      </section>

      {/* 2 Neuanfang: nur Text, ganz ruhig */}
      <section aria-labelledby="kapitel-2-title" className="aa-ch aa-ch--plain" id="kapitel-2">
        <div className="af-wrap aa-plain">
          {head(1)}
          <p className="aa-plain__text h-in">{chapters[1].text}</p>
        </div>
      </section>

      {/* 3 Selbst betroffen: der Blick in den Spiegel */}
      <section aria-labelledby="kapitel-3-title" className="aa-ch aa-ch--split" id="kapitel-3">
        <div className="af-wrap aa-split">
          <figure className="aa-split__media h-in">
            <Image alt={t("mirrorAlt")} height={1194} sizes="(max-width: 900px) 100vw, 50vw" src="/assets/content/mirror.jpg" width={1600} />
            <figcaption>{symbol}</figcaption>
          </figure>
          <div className="aa-copy">
            {head(2)}
            <p className="h-lead h-in">{chapters[2].text}</p>
            {quote(2)}
          </div>
        </div>
      </section>

      {/* 4 Es muss echt sein: Satz als Haltung */}
      <section aria-labelledby="kapitel-4-title" className="aa-ch aa-ch--statement" id="kapitel-4">
        <div className="af-wrap aa-statement">
          {head(3)}
          <p className="h-lead h-in">{chapters[3].text}</p>
        </div>
      </section>

      {/* 5 Das Atelier: randloses Werkstattbild */}
      <section aria-labelledby="kapitel-5-title" className="aa-ch aa-ch--band" id="kapitel-5">
        <figure className="aa-band__media">
          <Image alt={t("craftAlt")} fill sizes="100vw" src="/assets/world/craft-poster.jpg" />
          <AmbientVideo desktop="/assets/world/craft.mp4" mobile="/assets/world/craft-mobile.mp4" />
          <MotionSwitch className="af-motion--corner" label={thero("pause")} />
          <figcaption>{symbol}</figcaption>
        </figure>
        <div className="af-wrap aa-band">
          <div className="aa-copy">
            {head(4)}
            <p className="h-lead h-in">{chapters[4].text}</p>
            {quote(4)}
          </div>
        </div>
      </section>

      {/* 6 Der Phönix: Partikel formen ihn rechts nach, der Text steht links auf einer Kante */}
      <section aria-labelledby="kapitel-6-title" className="aa-ch aa-ch--phoenix" id="kapitel-6">
        <HairStage mscale={0.9} my={0.26} pause={thero("pause")} scale={0.52} x={0.65} y={0.4} />
        <div className="af-wrap aa-phoenix">
          <div className="aa-phoenix__mark h-in">
            <Logo label="" size={148} variant="mark" />
          </div>
          {head(5)}
          <p className="h-lead h-in">{chapters[5].text}</p>
          {quote(5, true)}
        </div>
      </section>

      {/* 7 Antrieb: für jede Haarfarbe */}
      <section aria-labelledby="kapitel-7-title" className="aa-ch aa-ch--colors" id="kapitel-7">
        <div className="af-wrap aa-colors">
          <div className="aa-copy">
            {head(6)}
            <p className="h-lead h-in">{chapters[6].text}</p>
            {quote(6)}
          </div>
          <div className="aa-tonesbox h-in">
            <ul aria-label={t("colorsLabel")} className="aa-tones">
              {colors.map((c, i) => (
                <li key={c.slug} style={{ "--k": i } as CSSProperties}>
                  <Link href={`/produkt/${c.slug}`}>
                    <span className="aa-tones__img">
                      <Image alt="" fill sizes="(max-width: 900px) 25vw, 12vw" src={c.image} />
                    </span>
                    <span className="aa-tones__name">{c.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
            {/* KI-Hinweis nur für inszenierte Bilder (Extensions: Form, Fülle, Anordnung); nur Licht/Hintergrund braucht keinen sichtbaren Hinweis */}
            {colors.some((c) => c.staged) ? <p className="aa-tones__note">{tcol(colors.every((c) => c.staged) ? "imageNote" : "imageNoteSome")}</p> : null}
          </div>
        </div>
      </section>

      <section aria-labelledby="trust-title" className="aa-trust">
        <div className="af-wrap">
          <h2 className="h-title h-in" id="trust-title">
            <Words text={t("trustTitle")} />
          </h2>
          <dl className="aa-trust__grid">
            {trust.map((item, i) => (
              <div className="h-in" key={item.title} style={{ transitionDelay: `${i * 90}ms` }}>
                <dt>{item.title}</dt>
                <dd>{item.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Abschluss: ein Abschnitt, zwei Wege nebeneinander – ins Atelier (Hauptknopf) oder direkt zum Stück */}
      <section aria-labelledby="visit-title" className="aa-visit">
        <div className="af-wrap aa-visit__grid">
          <div className="aa-copy aa-visit__way">
            <h2 className="h-title h-in" id="visit-title">
              <Words text={t("visitTitle")} />
            </h2>
            <p className="h-lead h-in">{t("visitLead")}</p>
            <div className="aa-actions h-in">
              {wa ? (
                <a className="h-btn h-btn--gold" href={wa} rel="noopener noreferrer" target="_blank">
                  <span>{t("visitCta")}</span> <Arrow />
                  <span className="af-sr"> ({waNote})</span>
                </a>
              ) : null}
              <Link className={wa ? "h-link" : "h-btn h-btn--gold"} href="/anfrage">
                {t("visitForm")}
              </Link>
            </div>
            <address className="aa-address h-in">
              <span className="h-micro">{tm("siteName")}</span>
              <span>
                {a.street}, {a.postalCode} {a.city}
              </span>
              <span className="h-micro">{t("hoursLabel")}</span>
              <span>{openingHours(locale)}</span>
            </address>
          </div>
          <div className="aa-visit__next">
            <Logo label="" size={44} variant="mark" />
            <h2 className="h-title h-in" id="next-title">
              <Words text={t("nextTitle")} />
            </h2>
            <div className="aa-actions h-in">
              <Link className="h-btn" href="/extensions">
                <span>{t("nextExtensions")}</span> <Arrow />
              </Link>
              <Link className="h-link" href="/massanfertigung">
                {t("nextCustom")}
              </Link>
            </div>
          </div>
        </div>
      </section>

      <Dock after=".aa-open" label={th("dock")} note={waNote} whatsapp={wa} />
    </main>
  );
}
