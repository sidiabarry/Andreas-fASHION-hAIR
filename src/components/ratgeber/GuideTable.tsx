import type { ReactNode } from "react";

import { SwipeRegion } from "@/components/extensions/SwipeRegion";

/**
 * Vergleich als echte Tabelle auf der Tafel (Vorgabe J, 3.4): Kopfzeile in Mikroschrift, erste Spalte als Zeilenkopf
 * (Siegel und Name), bleibt beim Wischen stehen. Nur der eigene Rahmen rollt waagerecht und ist per Tastatur erreichbar;
 * die Seite selbst rollt nie seitlich. Ja/Nein steht immer als Zeichen und Wort, nie nur als Farbe.
 */
export function GuideTable({ caption, region, columns, rows }: { caption: string; region: string; columns: string[]; rows: { key: string; head: ReactNode; cells: ReactNode[] }[] }) {
  return (
    <div className="xe-plate rg-cmp__plate">
      <SwipeRegion className="rg-table" label={region}>
        <table>
          <caption className="af-sr">{caption}</caption>
          <thead>
            <tr>
              {columns.map((column, index) => (
                <th className="rg-micro" key={column} scope="col">
                  {index === 0 ? <span className="af-sr">{column}</span> : column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.key}>
                <th scope="row">{row.head}</th>
                {row.cells.map((cell, index) => (
                  <td key={index}>{cell}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </SwipeRegion>
    </div>
  );
}

/** Ja/Nein-Markierung: Häkchen oder Strich plus Wort. */
export function GuideMark({ on, text }: { on: boolean; text: string }) {
  return (
    <span className="rg-mark" data-on={on || undefined}>
      <svg aria-hidden="true" height="14" viewBox="0 0 24 24" width="14">
        {on ? <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="2" /> : <path d="M6 12h12" fill="none" stroke="currentColor" strokeWidth="2" />}
      </svg>
      {text}
    </span>
  );
}
