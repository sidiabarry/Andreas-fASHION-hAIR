import { getTranslations } from "next-intl/server";

import { productText, unitInfo } from "@/data/catalog";
import type { Product } from "@/data/catalog";
import type { Locale } from "@/i18n/locales";
import { Link } from "@/i18n/navigation";
import { methodOf } from "@/lib/collection";

const TEXTURES: Record<string, "glatt" | "leichtGewellt" | "wellig" | "lockig"> = { glatt: "glatt", "leicht gewellt": "leichtGewellt", lockig: "lockig", wellig: "wellig" };

/** Eigenschaften auf einen Blick (Definitionsliste): Methode, Länge, Gewicht, Struktur, Basis. Nur, was der Katalog wirklich kennt. */
export async function SpecChips({ product, locale, extra = [], hideMethod = false, colorKnown = true }: { product: Product; locale: Locale; extra?: { key: string; label: string; value: string }[]; hideMethod?: boolean; /** Farbe steht im Katalog (sonst Zeile „Auf Anfrage“) */ colorKnown?: boolean }) {
  const t = await getTranslations({ locale, namespace: "product.spec" });
  const te = await getTranslations({ locale, namespace: "extensions" });
  const unit = unitInfo(product);
  const method = methodOf(product);
  const texture = TEXTURES[product.texture.toLowerCase()];
  const cm = Number.parseInt(product.length, 10);
  // Haarteile ohne Basismaß oder Farbe im Katalog: ehrlich „Auf Anfrage“ mit Weg zur Beratung (nichts geschätzt)
  const gaps = product.category !== "pflege" && product.category !== "extensions" && !product.madeToOrder;
  const askBase = gaps && !product.base;
  const askColor = gaps && !colorKnown;
  const text = productText(product, locale);
  const items: { key: string; label: string; value: string; ask?: boolean }[] = [
    ...(method && !hideMethod ? [{ key: "method", label: t("method"), value: te(method) }] : []),
    ...(cm > 0 ? [{ key: "length", label: t("length"), value: t("lengthValue", { cm }) }] : []),
    ...(unit
      ? [
          {
            key: "weight",
            label: unit.kind === "set" ? t("set") : t("pack"),
            value: unit.kind === "set" ? t("setValue", { grams: unit.grams, pieces: unit.parts }) : t("packValue", { grams: unit.grams }),
          },
        ]
      : []),
    // Farbe steht als eigene Zeile mit Farbfeld darunter (ColorRow); bei Pflegeprodukten gibt es keine
    ...(texture ? [{ key: "texture", label: t("texture"), value: t(`textures.${texture}`) }] : []),
    ...(askColor ? [{ ask: true, key: "color", label: t("color"), value: t("onRequest") }] : []),
    ...(product.base ? [{ key: "base", label: t("base"), value: t("baseValue", { base: product.base }) }] : askBase ? [{ ask: true, key: "base", label: t("base"), value: t("onRequest") }] : []),
    ...extra,
  ];
  if (!items.length) return null;
  // Ruhige Definitionsliste mit Haarlinien (Atelier Royal): Begriff links, Wert rechts, ohne Zeichen und Kästen
  return (
    <dl aria-label={t("title")} className="pdp-specs">
      {items.map((item) => (
        <div data-key={item.key} key={item.key}>
          <dt>{item.label}</dt>
          <dd>
            {item.ask ? (
              <Link className="af-link" href={{ pathname: "/anfrage", query: { produkt: `${text.name}, ${text.subtitle}`, thema: "beratung" } }}>
                {item.value}
              </Link>
            ) : (
              item.value
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}
