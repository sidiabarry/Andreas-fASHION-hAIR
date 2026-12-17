import "server-only";

import { formatPrice } from "@/lib/money";

import type { OrderRecord } from "./store";

/** Datum und Uhrzeit einer Bestellung in deutscher Zeit, für die Nachricht an die Inhaberin. */
function berlinGerman(date: Date) {
  return {
    date: new Intl.DateTimeFormat("de-DE", { dateStyle: "long", timeZone: "Europe/Berlin" }).format(date),
    time: new Intl.DateTimeFormat("de-DE", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Berlin" }).format(date),
  };
}

/**
 * E-Mail an die Inhaberin zu einer Bestellung (Betreff und Text, immer Deutsch).
 * Wird beim Bestellen und beim Nachsenden fehlgeschlagener Mails verwendet, damit beide identisch sind.
 */
export function ownerOrderMail(order: OrderRecord, options: { demo?: boolean; resent?: boolean } = {}) {
  const when = berlinGerman(new Date(order.createdAt));
  const c = order.customer;
  const address = `${c.name}, ${c.street}, ${c.postalCode} ${c.city}, ${c.country}`;
  const subject = `Neue Bestellung ${order.id}${options.demo ? " (DEMO)" : ""}${options.resent ? " (nachgesendet)" : ""}`;
  const text = [
    ...(options.resent ? ["Diese Nachricht wird nachgesendet: Beim Eingang der Bestellung konnte die E-Mail nicht versendet werden.", ""] : []),
    `Bestellung ${order.id} vom ${when.date}, ${when.time} Uhr`,
    `Sprache: ${order.locale}`,
    "",
    order.lines.map((l) => `- ${l.quantity} x ${l.name} (${l.slug}): ${formatPrice(l.totalCents)}`).join("\n"),
    `Versand: ${formatPrice(order.shippingCents)}`,
    `Gesamt: ${formatPrice(order.totalCents)}`,
    "",
    `Kundin: ${c.name}`,
    `E-Mail: ${c.email}`,
    `Telefon: ${c.phone || "–"}`,
    `Adresse: ${address}`,
    `Nachricht: ${c.note || "–"}`,
    "",
    "Bitte Verfügbarkeit prüfen und per Auftragsbestätigung annehmen oder ablehnen.",
  ].join("\n");
  return { replyTo: c.email, subject, text };
}
