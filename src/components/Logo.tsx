/**
 * Logo von Andrea’s Fashion Hair. EINZIGE Stelle, an der das Markenzeichen eingebunden wird.
 * Der Phönix ist ein Vektor (public/assets/brand/phoenix.svg), der Namenszug echter Text. Der Claim „HaarManufaktur“
 * ist die Zeile in Pinyon Script als Vektor (public/assets/brand/claim.svg, erzeugt mit scripts/brand/claim.py), damit
 * keine eigene Webschrift dafür laden muss; sein Text steckt im Alternativtext.
 *
 * Varianten:
 * - mark: nur der Phönix
 * - lockup: Phönix + Namenszug (+ optional Claim „HaarManufaktur“)
 * - wordmark: nur Namenszug (+ optional Claim)
 */
export const LOGO_SRC = "/assets/brand/phoenix.svg";
const CLAIM_SRC = "/assets/brand/claim.svg";

type Props = {
  variant?: "mark" | "lockup" | "wordmark";
  claim?: boolean;
  /** Kantenlänge des Phönix in px */
  size?: number;
  stacked?: boolean;
  /** Alternativtext, nur wenn der Phönix allein steht und Bedeutung trägt */
  label?: string;
  className?: string;
  priority?: boolean;
};

export function Logo({ variant = "lockup", claim = false, size = 40, stacked = false, label, className, priority }: Props) {
  const mark =
    variant === "wordmark" ? null : (
      // eslint-disable-next-line @next/next/no-img-element -- Vektor, wird nicht optimiert
      <img
        alt={variant === "mark" && label ? label : ""}
        className="af-logo__mark"
        decoding="async"
        fetchPriority={priority ? "high" : undefined}
        height={size}
        src={LOGO_SRC}
        width={size}
      />
    );
  if (variant === "mark") {
    return (
      <span className={["af-logo", className].filter(Boolean).join(" ")} style={{ "--logo-size": `${size}px` } as React.CSSProperties}>
        {mark}
      </span>
    );
  }
  return (
    <span
      className={["af-logo", stacked ? "af-logo--stack" : "", className].filter(Boolean).join(" ")}
      style={{ "--logo-size": `${size}px` } as React.CSSProperties}
    >
      {mark}
      <span className="af-logo__text">
        <span className="af-logo__name">Andrea’s Fashion Hair</span>
        {claim ? (
          <span className="af-logo__claim">
            {/* Niedrige Priorität: Am Handy ist der Claim im Kopf ausgeblendet und darf dem Titelbild keine Leitung nehmen. */}
            <span className="af-sr">{" HaarManufaktur"}</span>
            {/* eslint-disable-next-line @next/next/no-img-element -- Vektor; das Wort steht als Text daneben (kein doppelter Alt-Text) */}
            <img
              alt=""
              aria-hidden="true"
              className="af-logo__claim-art"
              decoding="async"
              fetchPriority="low"
              height={1167}
              loading={priority ? undefined : "lazy"}
              src={CLAIM_SRC}
              width={6661}
            />
          </span>
        ) : null}
      </span>
    </span>
  );
}
