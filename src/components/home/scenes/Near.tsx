import { Arrow } from "@/components/Arrow";
import { Link } from "@/i18n/navigation";

import { RealCycler, type Shot } from "../RealCycler";
import { Words } from "../Words";

/**
 * „Kommen Sie näher“: die einzige Stelle, an der die Methoden erklärt werden. Links die Detailaufnahme mit langsamer
 * Kamerafahrt, rechts das Register der Methoden mit Haarlinie und Fortschritt. Läuft von selbst, hält bei Zeiger,
 * Fokus und mit dem Pause-Schalter; ein Textlink führt zum Vergleich.
 */
export function Near({ t, shots, progress }: { t: { kicker: string; title: string; lead: string; cta: string }; shots: Shot[]; progress: string[] }) {
  return (
    <section aria-labelledby="near-title" className="near">
      <div className="af-wrap">
        <RealCycler
          head={
            <header className="near__head">
              <p className="h-eyebrow h-in">{t.kicker}</p>
              <h2 className="h-title h-in" id="near-title">
                <Words text={t.title} />
              </h2>
              <p className="h-lead h-in">{t.lead}</p>
            </header>
          }
          more={
            <Link className="h-link near__more" href="/extensions">
              {t.cta} <Arrow />
            </Link>
          }
          progress={progress}
          shots={shots}
        />
      </div>
    </section>
  );
}
