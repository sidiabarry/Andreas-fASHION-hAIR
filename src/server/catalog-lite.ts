import { createHash } from "node:crypto";

import { products, toLite } from "@/data/catalog";
import type { ProductLite } from "@/data/catalog";
import type { Locale } from "@/i18n/locales";
import { LOCALES } from "@/i18n/locales";

/**
 * Kurzfassung des Katalogs für Warenkorb, Merkliste und „Zuletzt angesehen“ im Browser (src/components/cart/CartProvider.tsx).
 * Wird nicht mehr in jede Seite eingebettet (rund 14 KB), sondern bei Bedarf einmal von /api/katalog/<sprache> geladen
 * und vom Browser zwischengespeichert. Preise darin sind nur Anzeige; die Bestellung rechnet serverseitig (src/lib/order.ts).
 */
export function liteCatalog(locale: Locale): ProductLite[] {
  return products.map((product) => toLite(product, locale));
}

/** Kennung des Katalogstands: ändert sich mit jedem geänderten Stück, damit der Browser keine alte Liste behält. */
export const LITE_CATALOG_VERSION = createHash("sha256")
  .update(JSON.stringify(LOCALES.map((locale) => liteCatalog(locale))))
  .digest("hex")
  .slice(0, 12);

export const liteCatalogUrl = (locale: Locale) => `/api/katalog/${locale}?v=${LITE_CATALOG_VERSION}`;
