import { llmsGuideEntries, llmsText } from "@/lib/llms";
import { siteUrl } from "@/lib/seo";
import { soldSlugs } from "@/server/sold";

/** Stündlich neu erzeugt, damit Anzahl und Preisspannen verkaufte Stücke berücksichtigen. */
export const revalidate = 3600;

export async function GET() {
  const sold = await soldSlugs();
  const body = llmsText({ base: siteUrl(), faqPath: "/fragen", guide: llmsGuideEntries(sold), sold });
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
