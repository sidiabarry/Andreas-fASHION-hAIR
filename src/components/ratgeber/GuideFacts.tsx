/**
 * „Auf einen Blick“: die sechs Angaben einer Technik als Begriffsliste (Beschriftung klein links, Wert groß rechts;
 * am Handy untereinander). Muss die erste `dl` in `main` bleiben und genau sechs `dt` haben (scripts/seo-check.mjs).
 */
export function GuideFacts({ id, title, rows }: { id: string; title: string; rows: { label: string; value: string }[] }) {
  return (
    <div className="rg-glance__facts">
      <h2 className="rg-h2" id={id}>
        {title}
      </h2>
      <dl className="rg-facts">
        {rows.map((row) => (
          <div className="rg-facts__row" key={row.label}>
            <dt className="rg-micro">{row.label}</dt>
            <dd>{row.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
