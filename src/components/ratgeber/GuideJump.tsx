import { Link } from "@/i18n/navigation";

export type JumpItem = { key: string; href: string; label: string; num?: string; route?: boolean };

/**
 * Sprungleiste (Vorgabe J, 3.3 und 3.5): Pillen mit Goldrand in einer Zeile, die bei Platzmangel in sich rollt.
 * Variante `list` (Fragen-Seite): ab 1081 px senkrechte Liste mit Goldziffern, klebt beim Lesen links.
 * Sprungziele auf derselben Seite als <a href="#…">, andere Seiten über Link (Sprache bleibt).
 */
export function GuideJump({ label, items, variant = "pills" }: { label: string; items: JumpItem[]; variant?: "pills" | "list" }) {
  return (
    <nav aria-label={label} className={`rg-jump rg-jump--${variant}`}>
      <ul>
        {items.map((item) => {
          const inner = (
            <>
              {item.num ? (
                <span aria-hidden="true" className="rg-num">
                  {item.num}
                </span>
              ) : null}
              <span>{item.label}</span>
            </>
          );
          return (
            <li key={item.key}>
              {item.route ? <Link href={item.href}>{inner}</Link> : <a href={item.href}>{inner}</a>}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
