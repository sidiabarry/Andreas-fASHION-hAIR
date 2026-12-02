"use client";

import Form from "next/form";

/**
 * Sortierung als GET-Formular: funktioniert ohne JavaScript (Knopf „Anwenden“),
 * mit JavaScript wird bei Auswahl sofort angewendet (ohne neues Laden der Seite).
 * Aussehen ohne Kasten: Mikro-Beschriftung neben dem Feld, Textstil mit Pfeil (Klassen `kf-sort`).
 */
export function SortSelect({
  action,
  label,
  apply,
  options,
  value,
  hidden = {},
}: {
  /** Adresse der Seite mit Sprachpräfix, z. B. „/de/kollektion“. */
  action: string;
  label: string;
  apply: string;
  options: { value: string; label: string }[];
  value: string;
  /** Weitere Parameter der Seite (Kategorie, Filter), die beim Sortieren erhalten bleiben. */
  hidden?: Record<string, string>;
}) {
  return (
    <Form action={action} className="kf-sort" scroll={false}>
      {Object.entries(hidden).map(([name, value]) => (
        <input key={name} name={name} type="hidden" value={value} />
      ))}
      <label className="kf-micro kf-sort__label" htmlFor="sortierung">
        {label}
      </label>
      <svg aria-hidden="true" className="kf-sort__icon" focusable="false" height="16" viewBox="0 0 16 16" width="16">
        <path d="M4.5 13V3M2 5.5 4.5 3 7 5.5M11.5 3v10M9 10.5l2.5 2.5 2.5-2.5" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.4" />
      </svg>
      <span className="kf-sort__field">
        <select className="kf-sort__select" defaultValue={value} id="sortierung" name="sortierung" onChange={(event) => event.currentTarget.form?.requestSubmit()}>
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <svg aria-hidden="true" className="kf-chev" focusable="false" height="10" viewBox="0 0 12 8" width="14">
          <path d="M1 1.5 6 6.5l5-5" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.4" />
        </svg>
      </span>
      <noscript>
        <button className="kf-sort__apply" type="submit">
          {apply}
        </button>
      </noscript>
    </Form>
  );
}
