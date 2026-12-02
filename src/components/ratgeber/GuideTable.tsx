import type { ReactNode } from "react";

/**
 * Vergleichstabelle als echte Tabelle: Überschrift, Kopfzeile, erste Spalte als Zeilenkopf (bleibt beim Wischen stehen).
 * Der Rahmen scrollt waagerecht und ist per Tastatur erreichbar; die Seite selbst scrollt nie seitlich.
 * Werte stehen immer als Text da, nie nur als Farbe.
 */
export function GuideTable({ caption, region, columns, rows }: { caption: string; region: string; columns: string[]; rows: { key: string; head: ReactNode; cells: string[] }[] }) {
  return (
    <div aria-label={region} className="rg-table" role="region" tabIndex={0}>
      <table>
        <caption>{caption}</caption>
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column} scope="col">
                {column}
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
    </div>
  );
}
