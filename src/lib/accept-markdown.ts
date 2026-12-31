/**
 * Prüft einen HTTP-Accept-Header nach RFC 9110: gibt nur `true` zurück, wenn `text/markdown`
 * ausdrücklich verlangt wird (q > 0) und mindestens genauso hoch gewichtet ist wie `text/html`.
 * Normale Browser-Header und Wildcards ergeben `false`.
 */
export function prefersMarkdown(accept: string | null): boolean {
  if (!accept) return false;
  let mdQ = -1;
  let htmlQ = -1;
  for (const raw of accept.split(",")) {
    const parts = raw.trim().split(";").map((part) => part.trim().toLowerCase());
    const type = parts[0];
    if (!type) continue;
    let q = 1;
    for (let i = 1; i < parts.length; i++) {
      if (parts[i].startsWith("q=")) {
        const parsed = Number.parseFloat(parts[i].slice(2));
        q = Number.isFinite(parsed) && parsed >= 0 && parsed <= 1 ? parsed : 0;
      }
    }
    if (type === "text/markdown") mdQ = Math.max(mdQ, q);
    else if (type === "text/html" || type === "application/xhtml+xml") htmlQ = Math.max(htmlQ, q);
  }
  if (mdQ <= 0) return false;
  return htmlQ < 0 || mdQ >= htmlQ;
}
