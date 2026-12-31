import type { MetadataRoute } from "next";

import { galleryImages, products, VISIBLE_CATEGORY_IDS } from "@/data/catalog";
import { GUIDE_TOPICS, GUIDE_UPDATED } from "@/data/guide";
import { FALLBACK_LOCALE, LOCALES } from "@/i18n/locales";
import { siteUrl } from "@/lib/seo";

const SITE_UPDATED = "2026-12-31";
const STATIC_UPDATED = new Set(["", "/extensions", "/massanfertigung", "/kollektion", "/atelier-iserlohn", "/anfrage", "/ueber-andrea", "/kontakt", "/fragen", "/versand-und-zahlung"]);
const STATIC = [
  "",
  "/extensions",
  "/massanfertigung",
  "/kollektion",
  "/atelier-iserlohn",
  "/anfrage",
  "/ueber-andrea",
  "/kontakt",
  "/fragen",
  "/versand-und-zahlung",
  "/impressum",
  "/datenschutz",
  "/agb",
  "/widerruf",
  "/widerruf/erklaeren",
];

type Entry = { path: string; images?: string[]; lastModified?: string };

/**
 * Sitemap mit allen Sprachfassungen und hreflang-Alternativen je Eintrag (x-default → Englisch).
 * Produkte mit ihren Galeriebildern (ohne Film) für die Bildersuche. `lastModified` nur, wo ein gepflegtes Datum
 * existiert (Google wertet das Feld nur, wenn es stimmt); priority und changeFrequency ignoriert Google.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  const entries: Entry[] = [
    ...STATIC.map((path) => ({ ...(STATIC_UPDATED.has(path) ? { lastModified: SITE_UPDATED } : {}), path })),
    // Ratgeber mit dem sichtbaren Datum der letzten inhaltlichen Änderung (src/data/guide.ts)
    { lastModified: GUIDE_UPDATED, path: "/ratgeber" },
    ...GUIDE_TOPICS.map(({ slug }) => ({ lastModified: GUIDE_UPDATED, path: `/ratgeber/${slug}` })),
    ...VISIBLE_CATEGORY_IDS.map((id) => ({ path: `/kollektion?kategorie=${id}` })),
    ...products.map((p) => ({
      // wie die Galerie der Produktseite: Rohfotos nur, wo es keine Studiobilder gibt
      images: galleryImages(p)
        .filter((g, _, all) => g.kind !== "video" && (g.kind !== "original" || !all.some((x) => x.kind === "studio")))
        .map((g) => `${base}${g.src}`),
      path: `/produkt/${p.slug}`,
    })),
  ];
  return entries.flatMap(({ path, images, lastModified }) => {
    const languages = Object.fromEntries([...LOCALES.map((l) => [l, `${base}/${l}${path}`]), ["x-default", `${base}/${FALLBACK_LOCALE}${path}`]]);
    return LOCALES.map((locale) => ({
      alternates: { languages },
      changeFrequency: path.startsWith("/produkt") || path.startsWith("/kollektion") ? ("weekly" as const) : ("monthly" as const),
      ...(images?.length ? { images } : {}),
      ...(lastModified ? { lastModified } : {}),
      priority: path === "" ? 1 : path.startsWith("/produkt") ? 0.7 : 0.5,
      url: `${base}/${locale}${path}`,
    }));
  });
}
