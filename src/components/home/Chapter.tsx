/**
 * Kapitelmarke des roten Fadens (I Extensions · II Topper und Perücken · III Maßanfertigung): römische Ziffer in
 * kursiver Antiqua, Haarlinie, Abschnittsname in gesperrten Versalien. Sie ist zugleich der einzige Kicker des
 * Abschnitts. Screenreader hören „Kapitel I: Extensions“.
 */
export function Chapter({ chapter, label, numeral }: { chapter: string; label: string; numeral: string }) {
  return (
    <p className="h-chapter h-in">
      <span aria-hidden="true" className="h-chapter__num">
        {numeral}
      </span>
      <span aria-hidden="true" className="h-chapter__line" />
      <span className="h-chapter__label">
        <span className="af-sr">
          {chapter} {numeral}:{" "}
        </span>
        {label}
      </span>
    </p>
  );
}
