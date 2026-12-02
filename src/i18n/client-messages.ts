/**
 * Texte, die Client-Komponenten (`"use client"`) über `useTranslations` lesen. Nur diese gehen mit jeder Seite als
 * eingebettete Daten an den Browser (NextIntlClientProvider in src/app/[locale]/layout.tsx); alles andere rendern
 * Server-Komponenten direkt ins HTML. Vorher lagen alle Texte (rund 66 KB) in jeder Seite.
 *
 * Neue Client-Komponente mit neuem Namensraum: hier ergänzen. tests/unit/client-messages.test.ts sucht in allen
 * Client-Dateien nach verwendeten Schlüsseln und schlägt fehl, wenn einer fehlt.
 */
type Messages = Record<string, unknown>;

/** Ganze Namensräume (von Client-Komponenten breit genutzt). */
export const CLIENT_NAMESPACES = [
  "cart",
  "cat",
  "checkout",
  "checkoutx",
  "common",
  "custom",
  "drawer",
  "error",
  "errors",
  "extensions",
  "inquiry",
  "locale",
  "nav",
  "newsletter",
  "pdp",
  "product",
  "recent",
  "shop",
  "wishlist",
  "withdrawal",
] as const;

const obj = (value: unknown): Messages => (value && typeof value === "object" ? (value as Messages) : {});

/** Auswahl für den Browser: ganze Namensräume oben, dazu einzelne Schlüssel aus `hero` und `ext` (Kopfzeile, Leerzustände). */
export function clientMessages(all: Messages): Messages {
  const picked: Messages = {};
  for (const ns of CLIENT_NAMESPACES) if (ns in all) picked[ns] = all[ns];
  const hero = obj(all.hero);
  picked.hero = { ctaCollection: hero.ctaCollection };
  const ext = obj(all.ext);
  const methods = obj(ext.methods);
  picked.ext = {
    labels: { onRequestBadge: obj(ext.labels).onRequestBadge },
    mega: ext.mega,
    methods: Object.fromEntries(Object.entries(methods).map(([id, method]) => [id, { name: obj(method).name, tagline: obj(method).tagline }])),
  };
  return picked;
}
