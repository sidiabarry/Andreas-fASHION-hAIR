import { getTranslations } from "next-intl/server";

type Ends = "full" | "tapered";

/** Fester Zufall, damit die Zeichnung bei jedem Aufruf gleich aussieht. */
function seeded(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Schematisches Haarbündel: gleiche Zahl Haare, unterschiedliche Längenverteilung. */
function Bundle({ kind }: { kind: Ends }) {
  const rnd = seeded(kind === "full" ? 434 : 428);
  const count = 44;
  const top = 26;
  const full = 196;
  const strands = Array.from({ length: count }, (_, i) => {
    const x = 22 + (i * 176) / (count - 1) + (rnd() - 0.5) * 2.4;
    // Double Drawn: fast alle Haare volle Länge. Natürlich auslaufend: viele kürzere Haare bleiben im Bündel.
    const share = kind === "full" ? 0.93 + rnd() * 0.07 : 0.4 + Math.pow(rnd(), 0.75) * 0.6;
    const length = full * share;
    const sway = (rnd() - 0.5) * 7;
    return `M${x.toFixed(1)} ${top}q${sway.toFixed(1)} ${(length / 2).toFixed(1)} ${(sway * 0.3).toFixed(1)} ${length.toFixed(1)}`;
  });
  return (
    <svg aria-hidden="true" className="af-ends__art" fill="none" viewBox="0 0 220 250">
      <path className="af-ends__full" d={`M10 ${top + full}H210`} />
      <path className="af-ends__hair" d={strands.join("")} />
      <rect className="af-ends__band" height="7" rx="3.5" width="188" x="16" y={top - 7} />
    </svg>
  );
}

/**
 * „Wie die Spitzen fallen“: natürlich auslaufend gegenüber Double Drawn. Zeigt nur, was der Katalog für dieses Stück
 * weiß (`ends`); die Zeichnung ist schematisch und ohne Zahlen.
 */
export async function EndsCompare({ locale, ends }: { locale: string; ends: Ends }) {
  const t = await getTranslations({ locale, namespace: "pdp" });
  const cards: { kind: Ends; label: string; text: string }[] = [
    { kind: "tapered", label: t("endsTaperedLabel"), text: t("endsTaperedText") },
    { kind: "full", label: t("endsFullLabel"), text: t("endsFullText") },
  ];
  return (
    <section aria-labelledby="ends-title" className="af-ends">
      <h2 className="af-h3" id="ends-title">
        {t("endsTitle")}
      </h2>
      <p className="af-text">{t("endsLead")}</p>
      <ul className="af-ends__grid">
        {cards.map((card) => (
          <li data-this={card.kind === ends ? "" : undefined} key={card.kind}>
            <Bundle kind={card.kind} />
            <p className="af-ends__label">
              <b>{card.label}</b>
              {card.kind === ends ? <span className="pdp-seal">{t("endsThis")}</span> : null}
            </p>
            <p className="af-ends__text">{card.text}</p>
          </li>
        ))}
      </ul>
      <p className="af-note">{t("endsNote")}</p>
    </section>
  );
}
