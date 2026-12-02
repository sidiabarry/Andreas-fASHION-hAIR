import { GUIDE_TOPICS } from "@/data/guide";
import { llmsText } from "@/lib/llms";
import type { LlmsGuideEntry } from "@/lib/llms";
import { siteUrl } from "@/lib/seo";
import de from "@/messages/de.json";
import { soldSlugs } from "@/server/sold";

/** Stündlich neu erzeugt, damit Anzahl und Preisspannen verkaufte Stücke berücksichtigen. */
export const revalidate = 3600;

/** Ratgeber: Übersicht und je Thema die Frage mit dem ersten Satz der Antwort (der Definition). */
function guideEntries(): LlmsGuideEntry[] {
  const topics = de.guide.topics as Record<string, { question: string; answer: string }>;
  return [
    { answer: de.guide.metaDescription, path: "/ratgeber", question: de.guide.title },
    ...GUIDE_TOPICS.map(({ slug }) => ({ answer: topics[slug].answer.split(/(?<=[.!?])\s+/)[0], path: `/ratgeber/${slug}`, question: topics[slug].question })),
  ];
}

export async function GET() {
  const body = llmsText({ base: siteUrl(), faqPath: "/fragen", guide: guideEntries(), sold: await soldSlugs() });
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
