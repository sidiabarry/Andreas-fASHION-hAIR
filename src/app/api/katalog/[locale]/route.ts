import { hasLocale } from "next-intl";

import { LOCALES } from "@/i18n/locales";
import { liteCatalog } from "@/server/catalog-lite";

/**
 * Kurzfassung des Katalogs je Sprache als JSON, beim Build erzeugt (keine Anfrage erreicht den Server).
 * Die Adresse trägt die Katalogkennung als Parameter (?v=…), daher darf der Browser lange zwischenspeichern.
 */
export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!hasLocale(LOCALES, locale)) return new Response("Not found", { status: 404 });
  return Response.json(liteCatalog(locale), { headers: { "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800" } });
}
