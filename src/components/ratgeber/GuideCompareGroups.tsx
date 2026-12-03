import { GuideMark } from "@/components/ratgeber/GuideTable";

export type CompareGroup = {
  key: string;
  title: string;
  /** Antworten in der Reihenfolge ihres ersten Auftretens; `mark` nur bei Ja/Nein-Kriterien */
  answers: { label: string; mark?: boolean; names: string[] }[];
};

/**
 * Vergleich am Handy (Vorgabe J, 3.4): je Kriterium ein Block mit den Antworten und den Techniken dazu, aus denselben
 * Daten wie die Tabelle. Passt in einen Bildschirm, ohne seitliches Rollen. Namen ohne Leerzeichen brechen nicht um.
 */
export function GuideCompareGroups({ groups }: { groups: CompareGroup[] }) {
  return (
    <div className="rg-cmp__groups">
      {groups.map((group) => (
        <div className="rg-cmp__group" key={group.key}>
          <h3 className="rg-micro">{group.title}</h3>
          <dl>
            {group.answers.map((answer) => (
              <div key={answer.label}>
                <dt>{answer.mark === undefined ? answer.label : <GuideMark on={answer.mark} text={answer.label} />}</dt>
                <dd>
                  {answer.names.map((name, index) => (
                    <span key={name}>
                      <span className={name.includes(" ") ? undefined : "rg-nowrap"}>{name}</span>
                      {index < answer.names.length - 1 ? ", " : null}
                    </span>
                  ))}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      ))}
    </div>
  );
}
