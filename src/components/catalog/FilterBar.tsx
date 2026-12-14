import { getTranslations } from "next-intl/server";
import type { ComponentProps, ReactNode } from "react";

import { Link } from "@/i18n/navigation";

type Href = ComponentProps<typeof Link>["href"];

export type FilterOption = {
  id: string;
  label: string;
  /** null: mit den übrigen gewählten Filtern kein Stück, deshalb kein Link. */
  href: Href | null;
  selected: boolean;
  /** Stücke dieser Option mit den übrigen gewählten Filtern; fehlt bei „Alle“. */
  count?: number;
};

export type FilterGroup = {
  key: string;
  label: string;
  /** Beschriftung der gewählten Option, null ohne Wahl. */
  selected: string | null;
  /** Link auf „Alle“ dieser Gruppe (= Wahl lösen). */
  anyHref: Href;
  options: FilterOption[];
};

/**
 * Leiste „Verfeinern und Ergebnis“ (Strang G, 3.2). Server-Baustein, ohne JavaScript bedienbar:
 * Aufklapper und Blatt sind `<details>`, jede Option ist ein Link mit Adresse. `stateKey` lässt
 * Aufklapper und Blatt nach dem Seitenwechsel geschlossen neu entstehen. Zusatzverhalten
 * (Escape, Klick außerhalb, Fokus und Scrollsperre im Blatt) liefert `FilterEnhance`.
 */
export async function FilterBar({
  groups,
  resetHref,
  currentHref,
  results,
  resultsShort,
  showResults,
  available,
  stateKey,
  sort,
}: {
  groups: FilterGroup[];
  /** null, solange kein Filter gewählt ist. */
  resetHref: Href | null;
  /** Aktuelle Adresse: „Fertig“ im Blatt (ohne JavaScript lädt sie die Seite neu, mit schließt es nur). */
  currentHref: Href;
  results: string;
  /** Kurzform für die schmale Zeile: „62 Stücke“. */
  resultsShort: string;
  /** Beschriftung des Knopfes im Blatt: „9 Stücke zeigen“. */
  showResults: string;
  /** „59 Stücke verfügbar“, nur wenn verkaufte Stücke in der Auswahl sind. */
  available: string | null;
  stateKey: string;
  sort: ReactNode;
}) {
  const t = await getTranslations("collection");
  const chosen = groups.filter((group) => group.selected !== null);
  const count = (
    <>
      {results}
      {available ? (
        <>
          <span aria-hidden="true" className="kf-count__dot">
            {"\u00a0· "}
          </span>
          <span className="af-sr">, </span>
          {available}
        </>
      ) : null}
    </>
  );

  const option = (entry: { id: string; label: string; href: Href | null; selected: boolean; count?: number }, className: string) =>
    entry.href ? (
      <Link aria-current={entry.selected ? "true" : undefined} className={className} href={entry.href} scroll={false}>
        <Check />
        <span>{entry.label}</span>
        {entry.count ? <span className="kf-opt__n">{entry.count}</span> : null}
      </Link>
    ) : (
      <span aria-disabled="true" className={className} role="link" title={t("unavailableOption")}>
        <Check />
        <span>{entry.label}</span>
        <span className="kf-opt__n">0</span>
      </span>
    );

  const list = (group: FilterGroup, className: string) => (
    <ul className={className}>
      <li>{option({ href: group.anyHref, id: "", label: t("any"), selected: group.selected === null }, "kf-opt")}</li>
      {group.options.map((entry) => (
        <li key={entry.id}>{option(entry, "kf-opt")}</li>
      ))}
    </ul>
  );

  return (
    <>
      <div className="kf-bar" data-chosen={chosen.length}>
        <div className="kf-bar__skin">
          <div className="af-wrap kf-bar__in">
            {groups.length ? (
              <div aria-label={t("filterGroups")} className="kf-refine" role="group">
                <span aria-hidden="true" className="kf-micro kf-refine__label">
                  {t("refine")}
                </span>
                {groups.map((group) => (
                  <div className="kf-drop" data-group={group.key} data-on={group.selected !== null ? "" : undefined} key={group.key}>
                    <details className="kf-drop__d" key={`${group.key}|${stateKey}`} name="kf">
                      <summary className="kf-drop__sum" title={group.selected !== null ? `${group.label}: ${group.selected}` : undefined}>
                        {group.selected !== null ? <span aria-hidden="true" className="kf-dot" /> : null}
                        <span className="kf-drop__label">
                          {group.selected !== null ? (
                            <>
                              <span className="kf-drop__key">{group.label}: </span>
                              <span className="kf-drop__value">{group.selected}</span>
                            </>
                          ) : (
                            group.label
                          )}
                        </span>
                        <Chevron />
                      </summary>
                      <div className="kf-drop__panel">{list(group, "kf-opts")}</div>
                    </details>
                    {group.selected !== null ? (
                      <Link aria-label={t("remove", { label: group.selected })} className="kf-drop__x" href={group.anyHref} scroll={false}>
                        <Cross />
                      </Link>
                    ) : null}
                  </div>
                ))}
                {resetHref ? (
                  <Link className="kf-reset" href={resetHref} scroll={false}>
                    {t("reset")}
                  </Link>
                ) : null}
              </div>
            ) : null}

            {groups.length ? (
              <details className="kf-sheet">
                <summary className="kf-sheet__btn">
                  <FilterIcon />
                  <span>{t("filterButton")}</span>
                  {chosen.length ? (
                    <>
                      <span aria-hidden="true" className="kf-badge">
                        {chosen.length}
                      </span>
                      <span className="af-sr">{`: ${chosen.map((group) => group.selected).join(", ")}`}</span>
                    </>
                  ) : null}
                </summary>
                <div className="kf-sheet__scrim" />
                <div aria-labelledby="kf-sheet-title" className="kf-sheet__panel" role="dialog">
                  <h2 className="kf-sheet__title" id="kf-sheet-title" tabIndex={-1}>
                    {t("filterButton")}
                  </h2>
                  {groups.map((group) => (
                    <section aria-labelledby={`kf-sheet-${group.key}`} className="kf-sheet__group" key={group.key}>
                      <h3 className="kf-sheet__h" id={`kf-sheet-${group.key}`}>
                        {group.label}
                      </h3>
                      {list(group, "kf-opts kf-opts--sheet")}
                    </section>
                  ))}
                  <div className="kf-sheet__foot">
                    {resetHref ? (
                      <Link className="kf-reset" href={resetHref} scroll={false}>
                        {t("reset")}
                      </Link>
                    ) : (
                      <span />
                    )}
                    <Link className="kf-done" data-kf-done="" href={currentHref} scroll={false}>
                      {showResults}
                    </Link>
                  </div>
                </div>
              </details>
            ) : null}

            <p aria-live="polite" className="kf-count kf-count--bar">
              {count}
            </p>
            <div className="kf-sortslot">{sort}</div>
          </div>
        </div>
      </div>

      <div className="kf-chips">
        <div className="af-wrap kf-chips__in">
          <p aria-live="polite" className="kf-count">
            <span className="kf-count__short">{resultsShort}</span>
            <span className="af-sr kf-count__full">{count}</span>
          </p>
          {chosen.map((group) => (
            <Link aria-label={t("remove", { label: group.selected ?? "" })} className="kf-chip" href={group.anyHref} key={group.key} scroll={false}>
              <span>{group.selected}</span>
              <Cross />
            </Link>
          ))}
          {chosen.length > 1 && resetHref ? (
            <Link className="kf-reset kf-reset--chips" href={resetHref} scroll={false}>
              {t("reset")}
            </Link>
          ) : null}
        </div>
      </div>
    </>
  );
}

function Chevron() {
  return (
    <svg aria-hidden="true" className="kf-chev" focusable="false" height="10" viewBox="0 0 12 8" width="14">
      <path d="M1 1.5 6 6.5l5-5" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.4" />
    </svg>
  );
}

function Cross() {
  return (
    <svg aria-hidden="true" className="kf-cross" focusable="false" height="12" viewBox="0 0 12 12" width="12">
      <path d="M2 2l8 8M10 2 2 10" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.4" />
    </svg>
  );
}

function Check() {
  return (
    <svg aria-hidden="true" className="kf-check" focusable="false" height="12" viewBox="0 0 14 12" width="14">
      <path d="M1.5 6.5 5 10l7.5-8.5" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.6" />
    </svg>
  );
}

function FilterIcon() {
  return (
    <svg aria-hidden="true" className="kf-ficon" focusable="false" height="14" viewBox="0 0 18 14" width="18">
      <path d="M1 3h10M15 3h2M1 11h3M8 11h9" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.4" />
      <circle cx="13" cy="3" fill="none" r="2" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="6" cy="11" fill="none" r="2" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}
