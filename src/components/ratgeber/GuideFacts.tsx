/** „Auf einen Blick“: die wichtigsten Angaben einer Technik als Begriffsliste (Beschriftung links, Wert rechts; am Handy untereinander). */
export function GuideFacts({ title, rows }: { title: string; rows: { label: string; value: string }[] }) {
  return (
    <section aria-labelledby="rg-facts-title" className="rg-facts">
      <h2 className="rg-h2" id="rg-facts-title">
        {title}
      </h2>
      <dl className="rg-facts__list">
        {rows.map((row) => (
          <div className="rg-facts__row" key={row.label}>
            <dt>{row.label}</dt>
            <dd>{row.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
