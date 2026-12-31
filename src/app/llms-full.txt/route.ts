import { llmsFullText } from "@/lib/llms";
import { siteUrl } from "@/lib/seo";
import { soldSlugs } from "@/server/sold";

/** Stündlich neu erzeugt, damit Bestand und Preisspannen immer aktuell bleiben. */
export const revalidate = 3600;

export async function GET() {
  const body = llmsFullText({ base: siteUrl(), sold: await soldSlugs() });
  return new Response(body, {
    headers: {
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
      "Content-Type": "text/plain; charset=utf-8",
    },
  });
}
