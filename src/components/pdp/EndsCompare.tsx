import { getTranslations } from "next-intl/server";

import { hatch, penLine, quadPoints, resample, rng, type Pt } from "@/components/pdp/hairDraw";

type Ends = "full" | "tapered";

/** Farben der Federzeichnungen (Leitlinie 30.11.2026): Tusche, Goldlinie, Papier */
const INK = "#2b2119";
const GOLD = "#94701f";
const PAPER = "#fffdf8";

/**
 * Schematisches Haarbündel als Federzeichnung (Hochformat 3:4): Band oben als Kontur, 28 Strähnen als an- und
 * abschwellende Federstriche in Tusche, die volle Länge als Goldlinie. Gleiche Zahl Haare, nur die Längenverteilung
 * unterscheidet sich (gleiche Formeln und Startwerte wie die erste Fassung: 434 Double Drawn, 428 natürlich auslaufend).
 */
function Bundle({ kind }: { kind: Ends }) {
  const seed = kind === "full" ? 434 : 428;
  const rnd = rng(seed);
  const pen = rng(seed * 7 + 1);
  const count = 28;
  const band = { bottom: 42, left: 30, right: 210, top: 28 };
  // Strähnen beginnen unter dem Band, damit sie mit voller Strichstärke aus ihm heraustreten
  const top = band.bottom - 6;
  const full = 252;
  const strands = Array.from({ length: count }, (_, i) => {
    const x = 38 + (i * 164) / (count - 1) + (rnd() - 0.5) * 2.4;
    // Double Drawn: fast alle Haare volle Länge. Natürlich auslaufend: viele kürzere Haare bleiben im Bündel.
    const share = kind === "full" ? 0.93 + rnd() * 0.07 : 0.4 + Math.pow(rnd(), 0.75) * 0.6;
    const length = full * share;
    const sway = (rnd() - 0.5) * 7;
    const pts = quadPoints([x, top], [x + sway, top + length / 2], [x + sway * 0.3, top + length], 6);
    return penLine(pts, 0.9 + pen() * 0.6, 0.04, 0.28);
  });
  // Band als Kontur: Lichtseite (links, oben) feiner, Schattenseite (rechts, unten) kräftiger; runde Enden
  const r = (band.bottom - band.top) / 2;
  const mid = band.top + r;
  const arc = (cx: number, from: number, to: number): Pt[] =>
    Array.from({ length: 9 }, (_, k) => {
      const a = from + ((to - from) * k) / 8;
      return [cx + r * Math.cos(a), mid + r * Math.sin(a)] as Pt;
    });
  const light = resample([...arc(band.left + r, Math.PI / 2, Math.PI * 1.5), [band.right - r, band.top]], 48);
  const dark = resample([...arc(band.right - r, -Math.PI / 2, Math.PI / 2), [band.left + r, band.bottom]], 48);
  const contour = [penLine(light, 1.7, 0.05, 0.12, 2), penLine(dark, 2.5, 0.05, 0.12, 2)];
  const shade = hatch(band.right - 44, band.top + 3.4, band.right - r, band.bottom - 2.4, 2.7, 0.5);
  const baseline = top + full;
  return (
    <svg aria-hidden="true" className="pd-ends__art" viewBox="0 0 240 320">
      <path d={strands.join("")} fill={INK} />
      <rect fill={PAPER} height={band.bottom - band.top} rx={r} width={band.right - band.left} x={band.left} y={band.top} />
      <path d={contour.join("")} fill={INK} />
      <path d={shade.join("")} fill={INK} />
      <path d={penLine([[16, baseline], [120, baseline], [224, baseline]], 1.1, 0.06, 0.2)} fill={GOLD} />
      <path d={`M16 ${baseline - 5}v10M224 ${baseline - 5}v10`} stroke={GOLD} strokeLinecap="round" strokeWidth="1.1" />
    </svg>
  );
}

/**
 * „Wie die Spitzen fallen“ (Abschnitt 3.6): natürlich auslaufend gegenüber Double Drawn. Zeigt nur, was der Katalog für
 * dieses Stück weiß (`ends`); die Zeichnung ist schematisch und ohne Zahlen. Zwei gleich große Tafeln, die Tafel des
 * eigenen Stücks trägt das Siegel und eine zweite Goldlinie.
 */
export async function EndsCompare({ locale, ends }: { locale: string; ends: Ends }) {
  const t = await getTranslations({ locale, namespace: "pdp" });
  const cards: { kind: Ends; label: string; text: string }[] = [
    { kind: "tapered", label: t("endsTaperedLabel"), text: t("endsTaperedText") },
    { kind: "full", label: t("endsFullLabel"), text: t("endsFullText") },
  ];
  return (
    <section aria-labelledby="pd-ends-title" className="pd-chapter pd-grid pd-ends">
      <div className="pd-ends__copy">
        <h3 className="pd-h3" id="pd-ends-title">
          {t("endsTitle")}
        </h3>
        <p className="pd-text">{t("endsLead")}</p>
        <p className="pd-micro">{t("endsNote")}</p>
      </div>
      <div className="pd-ends__plates">
        {cards.map((card) => (
          <figure className="xe-plate pd-ends__plate" data-this={card.kind === ends ? "" : undefined} key={card.kind}>
            <div className="pd-ends__seal">{card.kind === ends ? <span className="pdp-seal">{t("endsThis")}</span> : null}</div>
            <Bundle kind={card.kind} />
            <figcaption>
              <span className="pd-row">{card.label}</span>
              <span className="pd-text">{card.text}</span>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
