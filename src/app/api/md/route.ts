import type { NextRequest } from "next/server";

import { renderMarkdown } from "@/lib/markdown";
import { siteUrl } from "@/lib/seo";
import { soldSlugs } from "@/server/sold";

/**
 * Liefert Markdown für KI-Agenten bei `Accept: text/markdown` (via Rewrite in src/proxy.ts).
 * Unbekannte Pfade erhalten einen echten HTTP-Status 404 (kein Soft-200).
 */
export async function GET(request: NextRequest) {
  const path = request.headers.get("x-md-path") ?? request.nextUrl.searchParams.get("path") ?? "";
  const search = request.headers.get("x-md-search") ?? request.nextUrl.searchParams.get("search") ?? "";
  const rendered = renderMarkdown({ base: siteUrl(), path, search, sold: await soldSlugs() });
  if (!rendered) {
    return new Response("# 404 Not Found\n\nThis page does not exist.\n", {
      headers: {
        "Cache-Control": "no-store",
        "Content-Type": "text/markdown; charset=utf-8",
        Vary: "Accept",
        "X-Content-Type-Options": "nosniff",
      },
      status: 404,
    });
  }
  return new Response(rendered.body, {
    headers: {
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
      "Content-Type": "text/markdown; charset=utf-8",
      Link: `<${rendered.canonical}>; rel="canonical"`,
      Vary: "Accept",
      "X-Content-Type-Options": "nosniff",
    },
    status: 200,
  });
}
