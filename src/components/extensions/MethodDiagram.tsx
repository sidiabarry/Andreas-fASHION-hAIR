import Image from "next/image";

import type { MethodId } from "@/lib/collection";

/**
 * Technik-Tafel als statische SVG (erzeugt mit scripts/illustrationen/technik.mjs): Croquis des Hinterkopfs in Tusche,
 * Extension als Goldlinien, Detail-Medaille mit der Befestigung im Kupferstich-Stil, Ziffern I–III.
 * variant "detail" zeigt nur die Medaille, für kleine Kacheln (Menü, Technik-Leiste, Vergleichstabelle, Finder).
 * Als Datei statt Inline-SVG: wird gecacht und erst geladen, wenn sie in die Nähe des Bildschirms kommt.
 */
export function MethodDiagram({ id, title, variant = "full", loading }: { id: MethodId; title: string; variant?: "full" | "detail"; loading?: "eager" | "lazy" }) {
  const detail = variant === "detail";
  return (
    <Image
      alt={title}
      className="xd"
      height={detail ? 280 : 720}
      loading={loading}
      src={`/assets/illustrations/technik-${id}${detail ? "-detail" : ""}.svg`}
      // Alle Tafeln sind quadratisch. Ohne festes Seitenverhältnis (CSS: width 100 %, height auto) meldet Chrome die
      // träge geladenen Bilder als LazyLoadImageIssue (Platz erst nach dem Laden gewiss); so steht die Höhe von Anfang an fest.
      style={{ aspectRatio: "1 / 1" }}
      unoptimized
      width={detail ? 280 : 720}
    />
  );
}

/** Schlüssel unter den Tafeln: I eigenes Haar, II Befestigung, III Extension (wie die Ziffern in der Tafel) */
export function MethodLegend({ own, ext, fix }: { own: string; ext: string; fix: string }) {
  return (
    <ol className="xd-legend">
      <li>
        <b aria-hidden="true">I</b> {own}
      </li>
      <li>
        <b aria-hidden="true">II</b> {fix}
      </li>
      <li>
        <b aria-hidden="true">III</b> {ext}
      </li>
    </ol>
  );
}
