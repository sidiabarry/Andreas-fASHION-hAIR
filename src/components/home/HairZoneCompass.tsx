"use client";

import Image from "next/image";
import { useId, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";

import { Arrow } from "@/components/Arrow";
import type { CategoryId } from "@/data/catalog";
import { Link } from "@/i18n/navigation";

/** Ein Bedarf: Text aus der Kategorie, Zone am Kopf, Bildbeschreibung; `only` = Adresse, wenn genau ein Stück offen ist */
export type CompassNeed = { id: CategoryId; need: string; caption: string; label: string; zone: string; alt: string; only: string | null };

const pad = (value: number) => String(value).padStart(2, "0");

/**
 * „Wonach suchen Sie?“: links vier ruhige Zeilen (Reiter), rechts als Antwort eine Tafel mit der Federzeichnung
 * (scripts/illustrationen/bedarf.mjs: Tusche = eigenes Haar, Gold = das Stück), darunter Kategorie, Zone und ein Link.
 * Aufbau gespiegelt zu „Kommen Sie näher.“. Am Handy: Tafel, Zeilen, Antworttext.
 * Wechsel nur über opacity/transform (CSS); bei reduzierter Bewegung und Pause ohne Übergang.
 */
export function HairZoneCompass({ needs, title, cta, ctaOne, legendOwn, legendPiece }: { needs: CompassNeed[]; title: string; cta: string; ctaOne: string; legendOwn: string; legendPiece: string }) {
  const [active, setActive] = useState<CategoryId>(needs[0]?.id ?? "topper");
  const uid = useId().replace(/:/g, "");
  const listRef = useRef<HTMLDivElement>(null);
  const plateRef = useRef<HTMLElement>(null);
  const index = Math.max(0, needs.findIndex((n) => n.id === active));
  if (!needs.length) return null;

  const onKey = (event: KeyboardEvent<HTMLDivElement>) => {
    const keys: Record<string, number> = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };
    let next = index;
    if (event.key in keys) next = (index + keys[event.key] + needs.length) % needs.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = needs.length - 1;
    else return;
    event.preventDefault();
    setActive(needs[next].id);
    listRef.current?.querySelectorAll<HTMLElement>("[role=tab]")[next]?.focus();
  };

  // Am Handy liegt die Tafel über den Zeilen: nach dem Tippen holen wir sie ins Bild, falls sie kaum zu sehen ist
  const reveal = (event: PointerEvent<HTMLButtonElement>) => {
    const plate = plateRef.current;
    if (event.pointerType === "mouse" || !plate || !window.matchMedia("(max-width: 900px)").matches) return;
    const box = plate.getBoundingClientRect();
    const seen = Math.min(box.bottom, window.innerHeight) - Math.max(box.top, 72);
    if (seen / box.height >= 0.6) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.motion === "paused";
    plate.scrollIntoView({ behavior: still ? "auto" : "smooth", block: "start" });
  };

  const plate = (
    <figure className="xe-plate nd__plate" ref={plateRef}>
      <div className="nd__art">
        {needs.map((n) => {
          const on = n.id === active;
          return (
            <Image
              alt={on ? n.alt : ""}
              className="nd__img"
              data-on={on || undefined}
              height={720}
              key={n.id}
              loading={on ? "eager" : "lazy"}
              src={`/assets/illustrations/bedarf-${n.id}.svg`}
              unoptimized
              width={720}
            />
          );
        })}
        <span aria-hidden="true" className="nd__counter">
          {pad(index + 1)} / {pad(needs.length)}
        </span>
      </div>
      <figcaption className="nd__legend">
        <span className="nd__key">{legendOwn}</span>
        <span className="nd__key nd__key--piece">{legendPiece}</span>
      </figcaption>
    </figure>
  );

  // Reihenfolge im Dokument: Frage (Überschrift, Reiter), dann Antwort (Tafel, Text). Am Handy stellt CSS die Tafel nach oben.
  return (
    <div className="nd h-in">
      <div className="nd__ask">
        <h3 className="h-subtitle nd__title" id={`${uid}-title`}>
          {title}
        </h3>
        <div aria-labelledby={`${uid}-title`} aria-orientation="vertical" className="nd__list" onKeyDown={onKey} ref={listRef} role="tablist">
          {needs.map((n) => {
            const selected = n.id === active;
            return (
              <button
                aria-controls={`${uid}-panel`}
                aria-selected={selected}
                className="nd__tab"
                id={`${uid}-tab-${n.id}`}
                key={n.id}
                onClick={() => setActive(n.id)}
                onFocus={() => setActive(n.id)}
                onPointerEnter={(event) => {
                  if (event.pointerType === "mouse") setActive(n.id);
                }}
                onPointerUp={reveal}
                role="tab"
                tabIndex={selected ? 0 : -1}
                type="button"
              >
                <span className="nd__need">
                  {n.need}
                </span>
                <span aria-hidden="true" className="nd__rule" />
                <span className="nd__caption">
                  {n.caption}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="nd__show">
        {plate}
        <div aria-labelledby={`${uid}-tab-${active}`} className="nd__answer" id={`${uid}-panel`} role="tabpanel">
          {needs.map((n) => {
            const on = n.id === active;
            const href = n.only ? `/produkt/${n.only}` : { pathname: "/kollektion" as const, query: { kategorie: n.id } };
            return (
              <div className="nd__text" data-on={on || undefined} key={n.id}>
                <p className="nd__label">
                  {n.label}
                  <span className="nd__zone">
                    <span aria-hidden="true"> · </span>
                    <span className="af-sr">, </span>
                    {n.zone}
                  </span>
                </p>
                <p className="nd__more">{n.caption}</p>
                <Link className="h-link" href={href} tabIndex={on ? undefined : -1}>
                  {n.only ? ctaOne : cta} <Arrow />
                </Link>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
