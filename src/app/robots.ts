import type { MetadataRoute } from "next";

import { LOCALES } from "@/i18n/locales";
import { siteUrl } from "@/lib/seo";

/**
 * Eine einzige Gruppe für alle Crawler, auch für KI-Suche und -Training: Eine eigene Gruppe je Crawler würde für
 * diesen die Sperre von Warenkorb und Kasse aufheben. Keine `Host:`-Zeile (kein Standard).
 */
export default function robots(): MetadataRoute.Robots {
  const base = siteUrl();
  const privatePaths = LOCALES.flatMap((l) => [`/${l}/warenkorb`, `/${l}/kasse`, `/${l}/bestellung/`]);
  return {
    rules: [{ allow: "/", disallow: privatePaths, userAgent: "*" }],
    sitemap: `${base}/sitemap.xml`,
  };
}
