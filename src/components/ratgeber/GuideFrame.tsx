import Image from "next/image";

import { FilmSwitch } from "@/components/extensions/FilmSwitch";
import { AmbientVideo } from "@/components/fx/AmbientVideo";
import { ATELIER_FILM_SKIP } from "@/components/fx/films";

/**
 * Fotorahmen 3:4 mit Bildunterschrift (eine der drei Flächen). Das Standbild ist immer das scharfe Produktfoto; hat das
 * Stück einen Film, blendet er darüber ein (AmbientVideo: lädt erst im Sichtfeld, stumm, bei reduzierter Bewegung oder
 * Pause gar nicht). Marke „Film“ oben links, Pause-Schalter unten rechts (WCAG 2.2.2).
 */
export function GuideFrame({
  src,
  alt,
  caption,
  sizes,
  priority,
  film,
  className,
}: {
  src: string;
  alt: string;
  caption: string;
  sizes: string;
  priority?: boolean;
  film?: { src: string; label: string; pause: string } | null;
  className?: string;
}) {
  return (
    <figure className={["rg-frame", className].filter(Boolean).join(" ")}>
      <div className="rg-frame__box rg-frame__box--photo" data-film={film ? "" : undefined}>
        <Image alt={alt} fill loading={priority ? undefined : "lazy"} priority={priority} sizes={sizes} src={src} />
        {film ? (
          <>
            <AmbientVideo desktop={film.src} mobile={film.src} skip={ATELIER_FILM_SKIP} />
            <span className="rg-micro rg-frame__badge">{film.label}</span>
            <FilmSwitch label={film.pause} />
          </>
        ) : null}
      </div>
      <figcaption className="rg-micro">{caption}</figcaption>
    </figure>
  );
}
