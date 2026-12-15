import { Fragment } from "react";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound, permanentRedirect } from "next/navigation";

import { Arrow } from "@/components/Arrow";
import { JsonLd } from "@/components/JsonLd";
import { AddToCart } from "@/components/product/AddToCart";
import { CustomStrip } from "@/components/product/CustomStrip";
import { SpecChips } from "@/components/product/SpecChips";
import { Gallery, type GalleryShot } from "@/components/product/Gallery";
import { AskWhatsApp } from "@/components/pdp/AskWhatsApp";
import { repeatsSubtitle } from "@/components/pdp/listText";
import { Assurance, ColorRow, localizedColor, PdpDetails, QuickBenefits } from "@/components/pdp/PdpBlocks";
import "@/components/pdp/details.css";
import { METHOD_FACTS } from "@/data/methods";
import { MicroHelpers } from "@/components/pdp/MicroHelpers";
import { PartingCompass } from "@/components/pdp/PartingCompass";
import { ReturnPreview } from "@/components/pdp/ReturnPreview";
import { ShareButton } from "@/components/pdp/ShareButton";
import { RecentlyViewed } from "@/components/product/RecentlyViewed";
import { StickyBuyBar } from "@/components/product/StickyBuyBar";
import { TrustFacts } from "@/components/product/TrustFacts";
import { ViewTracker } from "@/components/product/ViewTracker";
import { WishlistButton } from "@/components/product/WishlistButton";
import { PriceNote } from "@/components/product/PriceNote";
import { ProductCard } from "@/components/product/ProductCard";
import { company } from "@/config/company";
import { deliveryParams } from "@/config/shipping";
import { unitText } from "@/components/cart/unitText";
import { byCategory, galleryImages, getProduct, imageAltKey, imageKindOf, isUnique, movedProduct, productCopy, productText, unitInfo } from "@/data/catalog";
import type { Locale } from "@/i18n/locales";
import { Link } from "@/i18n/navigation";
import { breadcrumbJsonLd, faqJsonLd, productJsonLd } from "@/lib/jsonld";
import { formatPrice } from "@/lib/money";
import { pageMetadata, productDescription, productTitle, siteUrl } from "@/lib/seo";
import { methodOf } from "@/lib/collection";
import { parseBaseCm, parseLengthCm } from "@/lib/units";
import { soldSlugs } from "@/server/sold";
import { tieUnits } from "@/lib/tieUnits";

export async function generateMetadata({ params }: PageProps<"/[locale]/produkt/[slug]">): Promise<Metadata> {
  const { locale, slug } = await params;
  const product = getProduct(slug);
  if (!product) return {};
  const lang = locale as Locale;
  const t = await getTranslations({ locale });
  const text = productText(product, lang);
  const numbered = (value: string) => t("product.titleNumbered", { id: product.id, title: value });
  const title = productTitle(product, text, numbered, (p) => productText(p, lang));
  const twin = title !== `${text.name}, ${text.subtitle}`;
  // Treffer in der Suche: kurzer Satz zum Stück, dann Preis und Lieferangabe (Preis nur serverseitig aus dem Katalog)
  const isSold = product.sold || (await soldSlugs()).has(product.slug);
  const price = formatPrice(product.priceCents, lang);
  const offerLine = isSold
    ? t("product.metaSold")
    : product.madeToOrder
      ? t("product.metaOfferCustom", { ...deliveryParams(), price })
      : t("product.metaOffer", { carrier: company.shippingCarrier ?? "", price });
  return pageMetadata({
    description: productDescription(text.description, offerLine, twin ? numbered : undefined),
    // Querformat-Vorschau je Stück (scripts/produktbilder/og.py), damit WhatsApp und Co. das Haar zeigen statt des Logos
    image: `/assets/og/${product.id}.jpg`,
    imageAlt: title,
    locale: lang,
    path: `/produkt/${product.slug}`,
    title,
  });
}

export default async function ProductPage({ params }: PageProps<"/[locale]/produkt/[slug]">) {
  const { locale: raw, slug } = await params;
  const locale = raw as Locale;
  setRequestLocale(locale);
  const product = getProduct(slug);
  if (!product) {
    const moved = movedProduct(slug);
    if (moved) permanentRedirect(`/${locale}/produkt/${moved.slug}`);
    notFound();
  }
  const t = await getTranslations({ locale });
  const text = productText(product, locale);
  const sold = await soldSlugs();
  const isSold = product.sold || sold.has(product.slug);
  const unique = isUnique(product);
  const price = formatPrice(product.priceCents, locale);
  const kind = imageKindOf(product);
  // Rohfotos nur dort, wo es keine bearbeiteten Bilder gibt; kuratierte Atelierfotos und Filme bleiben
  const gallery = galleryImages(product).filter((item, _, all) => item.kind !== "original" || !all.some((x) => x.kind === "studio"));
  const images = gallery.filter((item) => item.kind !== "video").map((item) => item.src);
  const name = { name: text.name, subtitle: text.subtitle };
  const counters = { atelier: 0, original: 0, studio: 0 };
  const shots: GalleryShot[] = gallery.map((item, index) => {
    const label = t("product.showImage", { index: index + 1, total: gallery.length });
    if (item.kind === "video") return { alt: t("product.filmAlt", name), caption: t("product.captionFilm"), label: `${t("pdp.film")}: ${label}`, src: item.src, video: { poster: item.poster ?? product.image } };
    if (item.kind === "atelier") return { alt: t("product.atelierAlt", { ...name, index: ++counters.atelier }), caption: t("product.captionAtelier"), label, src: item.src };
    if (item.kind === "original") return { alt: t("product.originalAlt", { ...name, index: ++counters.original }), label, src: item.src };
    return {
      alt: t(`product.${imageAltKey(product)}`, { ...name, index: ++counters.studio }),
      // Sichtbarer Hinweis nur bei inszenierten Bildern; reine Licht- und Hintergrundbearbeitung (Stück unverändert) nennt der Alt-Text
      caption: kind === "staged" ? t("product.imageNoteStaged") : undefined,
      label,
      src: item.src,
    };
  });
  const copy = productCopy(product, locale);
  const available = (item: { slug: string; sold: boolean }) => !item.sold && !sold.has(item.slug);
  const isExtension = product.category === "extensions";
  const more = byCategory(product.category)
    .filter((item) => item.slug !== product.slug && available(item))
    .slice(0, 4);
  // Zubehör: nur vorhandene Katalogprodukte der Kategorie Pflege
  const accessories = isExtension ? byCategory("pflege").filter(available).slice(0, 4) : [];
  const delivery = deliveryParams();
  const hasNano = product.specs.some((spec) => spec.startsWith("Nano-Skin"));
  const hasClips = product.specs.includes("Befestigung mit Clips");
  const hair = product.category !== "pflege";
  // Eigene Fragen zum Stück ersetzen die allgemeinen; Widerruf und Zahlung stehen immer dabei.
  const ownFaq = copy?.faq ?? [];
  const objections = [
    ...ownFaq,
    ...(ownFaq.length === 0 && hasNano ? [{ a: t("objections.visibleA"), q: t("objections.visibleQ") }] : []),
    ...(ownFaq.length === 0 && hair ? [{ a: t("objections.colorA"), q: t("objections.colorQ") }] : []),
    ...(ownFaq.length === 0 && hair ? [{ a: hasClips ? t("objections.holdClips") : t("objections.holdOther"), q: t("objections.holdQ") }] : []),
    ...(ownFaq.length === 0 && hair ? [{ a: product.base ? t("objections.fitBase", { base: product.base }) : t("objections.fitNoBase"), q: t("objections.fitQ") }] : []),
    // Die Frage nach der Packungsmenge steht oft schon im eigenen FAQ des Stücks: dann nicht doppelt
    ...(isExtension && !ownFaq.some((item) => /\b\d+\s?g\b|pack|embalagem|pacote|paquete/i.test(item.q)) ? [{ a: t("objections.packA"), q: t("objections.packQ") }] : []),
  ];
  const base = siteUrl();
  const pageUrl = `${base}/${locale}/produkt/${product.slug}`;
  const lengthCm = hair && !isExtension ? parseLengthCm(product.length) : null;
  const baseCm = hair && !isExtension ? parseBaseCm(product.base) : null;
  const method = methodOf(product);
  // Ebene 1: Kurzfakten und Kurzvorteile (je eine Zeile). Bei Extensions aus der Technik, sonst die Merkmale der Vorteile.
  const facts = method ? METHOD_FACTS[method] : null;
  const extraChips = facts
    ? [
        { key: "who", label: t("ext.labels.who"), value: facts.self ? t("ext.compare.self") : t("ext.compare.pro") },
        { key: "wear", label: t("ext.labels.wear"), value: facts.daily ? t("pdp.wearDaily") : t("pdp.wearPermanent") },
      ]
    : [];
  const quick = method ? (t.raw(`ext.methods.${method}.pros`) as string[]) : (copy?.benefits ?? []).map((line) => line.split("→")[0].trim());
  // Farbscheiben der übrigen lieferbaren Packungen für „Ihre Farbe ist nicht dabei?“ (nur gemessene Echtfarben)
  const swatches = isExtension ? byCategory("extensions").flatMap((item) => (item.slug !== product.slug && available(item) && item.swatch?.length ? [item.swatch] : [])) : [];

  const productJson = productJsonLd({
    images,
    isSold,
    labels: {
      base: t("product.spec.base"),
      category: t(`categories.${product.category}.label`),
      hair: t("product.schemaHair"),
      length: t("product.spec.length"),
      texture: t("product.spec.texture"),
    },
    locale,
    product,
    text,
  });

  return (
    <main className="af-page af-page--zoned af-page--pdp" data-zone="light">
      <JsonLd data={productJson} />
      {objections.length ? <JsonLd data={faqJsonLd(objections)} /> : null}
      <JsonLd
        data={breadcrumbJsonLd([
          { name: t("common.home"), path: `/${locale}` },
          { name: t("collection.title"), path: `/${locale}/kollektion` },
          { name: t(`categories.${product.category}.label`), path: `/${locale}/kollektion?kategorie=${product.category}` },
          { name: text.name, path: `/${locale}/produkt/${product.slug}` },
        ])}
      />
      <ViewTracker slug={product.slug} />
      <div className="af-wrap">
        {/* Handy: Brotkrume steht unter dem Kaufbereich (nur per CSS, im DOM bleibt sie vorn), damit Bild, Name, Preis und Kaufknopf in den ersten Bildschirm passen */}
        <div className="pdp-top">
          <nav aria-label={t("common.breadcrumb")} className="af-crumb af-crumb--pdp">
            <ol>
              <li>
                <Link href="/kollektion">{t("collection.title")}</Link>
              </li>
              <li>
                <Link href={{ pathname: "/kollektion", query: { kategorie: product.category } }}>{t(`categories.${product.category}.label`)}</Link>
              </li>
              <li aria-current="page">{text.name}</li>
            </ol>
          </nav>

          <div className="af-pdp">
            <div className="af-pdp__gallery">
              <Gallery
                labels={{
                  close: t("product.zoomClose"),
                  film: t("pdp.film"),
                  hint: t("product.zoomHint"),
                  loupe: hair ? t("pdp.loupe") : undefined,
                  loupeOff: t("pdp.loupeOff"),
                  next: t("pdp.next"),
                  pause: t("pdp.pause"),
                  play: t("pdp.play"),
                  prev: t("pdp.prev"),
                  zoom: t("product.zoom"),
                }}
                shots={shots}
              />
            </div>

            <div className="af-pdp__info af-zone-light">
              {/* Am Handy löst sich dieser Block auf (display: contents): Name und Untertitel oben, Überzeile und Leitsatz nach dem Kaufknopf */}
              <div className="pdp-head">
                {/* Überzeile: Herkunft statt Kategorie (die steht schon in der Brotkrume, die Technik im Namen) */}
                <p className={product.manufacturer === "atelier" ? "af-mono pdp-eyebrow" : "af-mono"}>
                  {product.manufacturer === "atelier" ? t("product.handmade", { city: company.address.city }) : t(`categories.${product.category}.label`)}
                </p>
                <h1 className="pdp-title">
                  {/* Umbruch nur zwischen Wörtern (Desktop), Zahl und Einheit bleiben zusammen: „Clip-in-Extensions / 55 cm“ */}
                  {tieUnits(text.name)
                    .split(" ")
                    .map((word, i, all) => (
                      <Fragment key={`${i}-${word}`}>
                        <span className="pdp-word">{word}</span>
                        {i < all.length - 1 ? " " : null}
                      </Fragment>
                    ))}
                </h1>
                {/* Untertitel nur, wenn er etwas Neues sagt (nicht schon im Namen steht) */}
                {text.subtitle.trim() && !text.name.toLowerCase().includes(text.subtitle.trim().toLowerCase()) ? <p className="af-lead pdp-sub">{tieUnits(text.subtitle)}</p> : null}
                {/* Schlagzeile nur, wenn sie mehr sagt als Untertitel und Eigenschaften */}
                {copy?.headline && !repeatsSubtitle(copy.headline, text.subtitle) ? <p className="af-headline">{copy.headline}</p> : null}
              </div>

              {/* Preis flach unter dem Namen: Betrag, echte Knappheit als Textzeile, darunter Einheit, Grundpreis, Steuer und Versand (PAngV) */}
              <div className="af-pdp__price pdp-plate">
                <p className="pdp-plate__top">
                  <span className="pdp-plate__price">{price}</span>
                  {!isSold && unique ? <span className="pdp-seal">{t("product.uniqueSeal")}</span> : null}
                </p>
                <PriceNote locale={locale} priceCents={product.priceCents} split unit={unitInfo(product)} />
                {/* Kostenlose Kassen-Option schon hier ankündigen (Wortlaut der Bedingungen: shop.videoHint, gewählt wird in der Kasse) */}
                {!isSold && !product.madeToOrder && product.category !== "pflege" ? (
                  <p className="pdp-videonote">
                    {t("pdp.videoNote")} {t("shop.videoHint")}
                  </p>
                ) : null}
              </div>

              <SpecChips colorKnown={Boolean(localizedColor(product, text))} extra={extraChips} hideMethod={Boolean(method)} locale={locale} product={product} />
              {hair ? <ColorRow isExtension={isExtension} locale={locale} product={product} text={text} /> : null}
              {hair && !isExtension ? <MicroHelpers base={baseCm} clips={hasClips} colors={product.swatch ?? null} lengthCm={lengthCm} /> : null}

              {isSold ? (
                <p className="af-msg">{t("product.soldMsg")}</p>
              ) : product.madeToOrder ? (
                <p className="af-only">{t("product.customMsg", delivery)}</p>
              ) : null}

              {copy?.story ? null : <p className="af-text">{text.description}</p>}
              <QuickBenefits items={quick} locale={locale} />

              {isSold ? (
                <Link className="af-cta-band af-glass af-glass--gold" href={{ pathname: "/anfrage", query: { ref: String(product.id), thema: "massanfertigung" } }}>
                  {t("product.similar")} <Arrow />
                </Link>
              ) : (
                <div className="af-buyrow" id="buy-anchor">
                  <div className="af-buyrow__main">
                    <AddToCart price={price} slug={product.slug} unique={unique} />
                    {company.social.whatsapp ? (
                      <AskWhatsApp
                        ctx={{ base: product.base || null, length: product.length ? `${product.length} cm` : null, name: text.name, price, subtitle: text.subtitle, url: pageUrl }}
                        icon
                        phoneHref={company.phoneHref}
                      />
                    ) : null}
                  </div>
                  <Assurance locale={locale} madeToOrder={product.madeToOrder} />
                </div>
              )}

              {/* Nur am Handy: ruhiger Nebenweg direkt unter dem Kaufknopf (die Beratungszeile weiter unten zeigt dort nur noch Merkliste und Teilen) */}
              <div className="pdp-ask">
                <p>{t(isExtension ? "pdp.consultShort" : "pdp.consultShortHair")}</p>
                {company.social.whatsapp ? (
                  <AskWhatsApp
                    ctx={{ base: product.base || null, length: product.length ? `${product.length} cm` : null, name: text.name, price, subtitle: text.subtitle, url: pageUrl }}
                    phoneHref={company.phoneHref}
                    short
                  />
                ) : (
                  <Link className="af-chip" href={{ pathname: "/anfrage", query: { produkt: `${text.name}, ${text.subtitle}`, thema: "beratung" } }}>
                    {t("product.ask")}
                  </Link>
                )}
              </div>

              <div className="pdp-consult">
                <p>{t(isExtension ? "pdp.consultShort" : "pdp.consultShortHair")}</p>
                <div className="pdp-consult__actions">
                  {company.social.whatsapp ? (
                    <AskWhatsApp
                      ctx={{ base: product.base || null, length: product.length ? `${product.length} cm` : null, name: text.name, price, subtitle: text.subtitle, url: pageUrl }}
                      phoneHref={company.phoneHref}
                      short
                    />
                  ) : (
                    <Link className="af-chip" href={{ pathname: "/anfrage", query: { produkt: `${text.name}, ${text.subtitle}`, thema: "beratung" } }}>
                      {t("product.ask")}
                    </Link>
                  )}
                  <WishlistButton slug={product.slug} />
                  <ShareButton name={text.name} url={pageUrl} />
                </div>
              </div>


              {product.manufacturer === "atelier" ? (
                <p className="af-note pdp-maker">
                  {t("product.manufacturer", {
                    address: `${company.address.street}, ${company.address.postalCode} ${company.address.city}`,
                    email: company.email,
                    name: company.ownerFullName ?? company.brandName,
                  })}
                </p>
              ) : null}

              {product.category === "pflege" ? (
                <section aria-labelledby="safety-title" className="af-safety">
                  <h2 id="safety-title">{t("product.safetyTitle")}</h2>
                  <p className="af-note">{product.safety ?? t("product.safetyPending")}</p>
                </section>
              ) : null}
            </div>
          </div>
        </div>

        <PdpDetails
          copy={copy}
          faq={objections}
          locale={locale}
          method={method}
          product={product}
          swatches={swatches}
          text={text}
          trust={
            <>
              <TrustFacts compact locale={locale} />
              {hair ? <ReturnPreview madeToOrder={product.madeToOrder} /> : null}
              <p>{t("objections.payA")}</p>
            </>
          }
        />
      </div>
      <div className="af-zone-light af-zone-fade-top af-zone-band af-pdp__after">
        <div className="af-wrap">
          {hair && !isExtension ? <PartingCompass colors={product.swatch ?? null} extraAlt="" extraImage={null} /> : null}
          {hair && !isExtension ? <CustomStrip refId={product.id} /> : null}
          <RecentlyViewed exclude={product.slug} />
          {more.length > 0 ? (
            <section aria-labelledby="more-title" className="pd-more">
              <h2 className="pd-title pd-title--m" id="more-title">
                {t(isExtension ? "product.moreExtensions" : "product.more")}
              </h2>
              <div className="af-grid">
                {more.map((item) => (
                  <ProductCard key={item.slug} locale={locale} product={item} />
                ))}
              </div>
            </section>
          ) : null}
          {accessories.length > 0 ? (
            <section aria-labelledby="acc-title" className="pd-more">
              <h2 className="pd-title pd-title--m" id="acc-title">
                {t("product.accessories")}
              </h2>
              <p className="af-note" style={{ marginTop: 12 }}>
                {t("product.accessoriesNote")}
              </p>
              <div className="af-grid">
                {accessories.map((item) => (
                  <ProductCard key={item.slug} locale={locale} product={item} />
                ))}
              </div>
            </section>
          ) : null}
        </div>
      </div>
      {!isSold ? <StickyBuyBar
          ask={
            company.social.whatsapp ? (
              <AskWhatsApp
                ctx={{ base: product.base || null, length: product.length ? `${product.length} cm` : null, name: text.name, price, subtitle: text.subtitle, url: pageUrl }}
                icon
                phoneHref={company.phoneHref}
              />
            ) : undefined
          }
          available
          name={text.name} price={price} slug={product.slug} unique={unique} unitLine={unitInfo(product) ? unitText(t, unitInfo(product)!, locale) : undefined} /> : null}
    </main>
  );
}
