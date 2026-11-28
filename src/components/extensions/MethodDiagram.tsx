import Image from "next/image";

import type { MethodId } from "@/lib/collection";

/**
 * Technik-Illustration als statische SVG (erzeugt mit scripts/illustrationen/technik.mjs): Hinterkopf mit fallendem
 * Haar, Guckloch auf die Befestigung unter dem Deckhaar und Lupe mit der Befestigung im Detail.
 * variant "detail" zeigt nur die Lupe, für kleine Kacheln (Menü, Technik-Leiste, Vergleichstabelle, Finder).
 * Als Datei statt Inline-SVG: wird gecacht und erst geladen, wenn sie in die Nähe des Bildschirms kommt.
 */
export function MethodDiagram({ id, title, variant = "full" }: { id: MethodId; title: string; variant?: "full" | "detail" }) {
  const detail = variant === "detail";
  return <Image alt={title} className="xd" height={detail ? 320 : 600} src={`/assets/illustrations/technik-${id}${detail ? "-detail" : ""}.svg`} unoptimized width={detail ? 320 : 800} />;
}

/** Farbschlüssel unter großen Illustrationen: dunkles Haar = Ihr Haar, Honiggold = Extension, Metall = Befestigung */
export function MethodLegend({ own, ext, fix }: { own: string; ext: string; fix: string }) {
  return (
    <ul className="xd-legend">
      <li data-k="own">{own}</li>
      <li data-k="ext">{ext}</li>
      <li data-k="fix">{fix}</li>
    </ul>
  );
}
