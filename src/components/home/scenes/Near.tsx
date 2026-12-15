import { Arrow } from "@/components/Arrow";
import { MethodLegend } from "@/components/extensions/MethodDiagram";
import { Link } from "@/i18n/navigation";

import { RealCycler, type Shot } from "../RealCycler";
import { Words } from "../Words";

/**
 * „Welche Technik passt zu Ihnen?“: die einzige Stelle, an der die Methoden kurz gezeigt werden. Links die
 * Kupferstich-Tafel der Methode (dieselben Tafeln wie auf /extensions, mit Schlüssel I–III) im Passepartout, mit
 * langsamer Kamerafahrt auf die Lupe; rechts das Register der Methoden mit Haarlinie und Fortschritt. Läuft von
 * selbst, hält bei Zeiger, Fokus und mit dem Pause-Schalter. Die ausführliche Hilfe steht auf der Extensions-Seite:
 * ein Hauptknopf zum Technik-Finder (#finder), ein Textlink zum Methodenvergleich (#vergleich).
 */
type NearTexts = { kicker: string; title: string; lead: string; cta: string; finder: string; pause: string; legend: { own: string; fix: string; ext: string } };

export function Near({ t, shots, progress }: { t: NearTexts; shots: Shot[]; progress: string[] }) {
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
            <div className="h-actions near__more">
              <Link className="h-btn h-btn--gold" href={{ hash: "finder", pathname: "/extensions" }}>
                <span>{t.finder}</span> <Arrow />
              </Link>
              <Link className="h-link" href={{ hash: "vergleich", pathname: "/extensions" }}>
                {t.cta}
              </Link>
            </div>
          }
          legend={<MethodLegend ext={t.legend.ext} fix={t.legend.fix} own={t.legend.own} />}
          pause={t.pause}
          progress={progress}
          shots={shots}
        />
      </div>
    </section>
  );
}
