/**
 * Übergabe der Firmendaten an die Rechtstexte (Schnittstelle des Rechtsagenten:
 * src/content/legal/company-type.ts). Hier wird nichts ergänzt, was nicht in company.ts steht;
 * unbekannte Werte bleiben null und erscheinen in den Texten als Marker.
 */
import type { Company as LegalCompany } from "@/content/legal/company-type";

import { company } from "./company";
import type { Company } from "./company";
import { DELIVERY_DAYS_IN_STOCK, EU_COUNTRIES, MADE_TO_ORDER_DAYS, SHIPPING_ZONES } from "./shipping";
import { formatIban } from "@/lib/payment";

/** Hosting und Auftragsverarbeiter (für die Datenschutzerklärung). Vor dem Launch mit den AV-Verträgen abgleichen. */
export const HOSTING = {
  address: "440 N Barranca Ave #4133, Covina, CA 91723, USA",
  name: "Vercel Inc.",
};

/** E-Mail-Versand (nur wenn RESEND_API_KEY gesetzt ist). Angaben vor dem Launch mit dem AV-Vertrag abgleichen. */
export const PROCESSORS = [
  {
    basis: "Art. 6 Abs. 1 lit. b DSGVO; Auftragsverarbeitung nach Art. 28 DSGVO",
    country: "USA",
    name: "Resend (Plus Five Five, Inc.)",
    purpose: "Versand von E-Mails (Bestell- und Eingangsbestätigungen, Antworten auf Anfragen)",
  },
  {
    basis: "Art. 6 Abs. 1 lit. b DSGVO; Auftragsverarbeitung nach Art. 28 DSGVO",
    country: "Irland (EU)",
    name: "Google Ireland Limited (Gmail)",
    purpose: "Versand von E-Mails (Bestell- und Eingangsbestätigungen, Benachrichtigung der Inhaberin)",
  },
  {
    basis: "Art. 6 Abs. 1 lit. b DSGVO; Auftragsverarbeitung nach Art. 28 DSGVO",
    country: "Irland (EU), Server in Irland",
    name: "Supabase Inc. (Datenbank)",
    purpose: "Speicherung von Bestellungen, Anfragen und Widerrufen",
  },
  {
    basis: "Art. 6 Abs. 1 lit. b und f DSGVO",
    country: "Vereinigte Arabische Emirate / weltweit",
    name: "Telegram (Telegram Messenger Inc. / Telegram FZ-LLC)",
    purpose: "Interne Benachrichtigung der Inhaberin über neue Bestellungen, Anfragen und Widerrufe",
  },
];

/** Angaben, die in übersetzten Rechtstexten in der Seitensprache stehen sollen (Deutsch bleibt Standard). */
const DAY_NAMES: Record<string, string[]> = {
  de: ["", "Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"],
  en: ["", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
  es: ["", "lun", "mar", "mié", "jue", "vie", "sáb", "dom"],
  pt: ["", "seg", "ter", "qua", "qui", "sex", "sáb", "dom"],
};
const HOURS_WORDS: Record<string, { suffix: string; closed: string }> = {
  de: { closed: "geschlossen", suffix: " Uhr" },
  en: { closed: "closed", suffix: "" },
  es: { closed: "cerrado", suffix: " h" },
  pt: { closed: "fechado", suffix: "" },
};
const LOCALIZED: Record<string, Record<string, string>> = {
  Deutschland: { en: "Germany", es: "Alemania", pt: "Alemanha" },
  Einzelunternehmen: { en: "sole proprietorship (Einzelunternehmen)", es: "empresa individual (Einzelunternehmen)", pt: "empresa individual (Einzelunternehmen)" },
  USA: { es: "EE. UU.", pt: "EUA" },
  "Irland (EU)": { en: "Ireland (EU)", es: "Irlanda (UE)", pt: "Irlanda (UE)" },
  "Irland (EU), Server in Irland": { en: "Ireland (EU), servers in Ireland", es: "Irlanda (UE), servidores en Irlanda", pt: "Irlanda (UE), servidores na Irlanda" },
  "Vereinigte Arabische Emirate / weltweit": { en: "United Arab Emirates / worldwide", es: "Emiratos Árabes Unidos / todo el mundo", pt: "Emirados Árabes Unidos / mundial" },
  "Art. 6 Abs. 1 lit. b DSGVO; Auftragsverarbeitung nach Art. 28 DSGVO": {
    en: "Art. 6(1)(b) GDPR; data processing on our behalf under Art. 28 GDPR",
    es: "art. 6, apdo. 1, letra b, del RGPD; encargo del tratamiento conforme al art. 28 del RGPD",
    pt: "art. 6º, parágrafo 1, alínea b, do RGPD; tratamento por operador nos termos do art. 28 do RGPD",
  },
  "Art. 6 Abs. 1 lit. b und f DSGVO": { en: "Art. 6(1)(b) and (f) GDPR", es: "art. 6, apdo. 1, letras b y f, del RGPD", pt: "art. 6º, parágrafo 1, alíneas b e f, do RGPD" },
  "Versand von E-Mails (Bestell- und Eingangsbestätigungen, Antworten auf Anfragen)": {
    en: "Sending emails (order and receipt confirmations, replies to enquiries)",
    es: "Envío de correos electrónicos (confirmaciones de pedido y de recepción, respuestas a consultas)",
    pt: "Envio de e-mails (confirmações de pedido e de recebimento, respostas a solicitações)",
  },
  "Versand von E-Mails (Bestell- und Eingangsbestätigungen, Benachrichtigung der Inhaberin)": {
    en: "Sending emails (order and receipt confirmations, notifying the owner)",
    es: "Envío de correos electrónicos (confirmaciones de pedido y de recepción, aviso a la titular)",
    pt: "Envio de e-mails (confirmações de pedido e de recebimento, aviso à titular)",
  },
  "Speicherung von Bestellungen, Anfragen und Widerrufen": { en: "Storing orders, enquiries and withdrawals", es: "Almacenamiento de pedidos, consultas y desistimientos", pt: "Armazenamento de pedidos, solicitações e desistências" },
  "Interne Benachrichtigung der Inhaberin über neue Bestellungen, Anfragen und Widerrufe": {
    en: "Internal notification of the owner about new orders, enquiries and withdrawals",
    es: "Aviso interno a la titular sobre nuevos pedidos, consultas y desistimientos",
    pt: "Aviso interno à titular sobre novos pedidos, solicitações e desistências",
  },
  "Supabase Inc. (Datenbank)": { en: "Supabase Inc. (database)", es: "Supabase Inc. (base de datos)", pt: "Supabase Inc. (banco de dados)" },
};
const localized = (value: string, locale: string) => LOCALIZED[value]?.[locale] ?? value;

function hoursText(c: Company, locale = "de"): string {
  const names = DAY_NAMES[locale] ?? DAY_NAMES.de;
  const words = HOURS_WORDS[locale] ?? HOURS_WORDS.de;
  return c.openingHours
    .map((h) => {
      const days = h.days.length > 1 ? `${names[h.days[0]]}–${names[h.days[h.days.length - 1]]}` : names[h.days[0]];
      return h.opens && h.closes ? `${days} ${h.opens}–${h.closes}${words.suffix}` : `${days} ${words.closed}`;
    })
    .join(", ");
}

/** Firmendaten für die Rechtstexte; `locale` übersetzt nur Land, Rechtsform, Öffnungszeiten und Länder der Dienstleister. */
export function toLegalCompany(c: Company = company, locale = "de"): LegalCompany {
  return {
    bank: c.bank ? { bic: c.bank.bic, holder: c.bank.holder, iban: formatIban(c.bank.iban) } : null,
    brandName: c.brandName,
    carrier: c.shippingCarrier,
    city: c.address.city,
    country: localized(c.address.country, locale),
    disputeResolution: c.disputeResolution,
    effectiveDate: c.legalEffectiveDate,
    email: c.email,
    hostingProvider: HOSTING,
    hours: hoursText(c, locale),
    legalForm: c.legalForm ? localized(c.legalForm, locale) : null,
    madeToOrderDays: `${MADE_TO_ORDER_DAYS[0]}–${MADE_TO_ORDER_DAYS[1]}`,
    ownerFullName: c.ownerFullName,
    paypalEmail: c.paypal,
    payments: {
      bankTransfer: c.paymentMethods.includes("rechnung"),
      paypalInstallments: c.paymentMethods.includes("paypal-raten"),
      paypal: c.paymentMethods.includes("paypal"),
      prepayment: c.paymentMethods.includes("ueberweisung"),
    },
    phone: c.phone,
    deliveryDays: `${DELIVERY_DAYS_IN_STOCK[0]}–${DELIVERY_DAYS_IN_STOCK[1]}`,
    processors: locale === "de" ? PROCESSORS : PROCESSORS.map((p) => ({ basis: localized(p.basis, locale), country: localized(p.country, locale), name: localized(p.name, locale), purpose: localized(p.purpose, locale) })),
    returnCosts: c.returnCosts,
    shippingCountries: ["DE", ...EU_COUNTRIES],
    shippingRates: {
      domesticCents: SHIPPING_ZONES.de.priceCents ?? 0,
      euCents: SHIPPING_ZONES.eu.priceCents,
      freeFromCents: SHIPPING_ZONES.de.freeFromCents,
    },
    siteUrl: c.siteUrl,
    smallBusiness: c.smallBusiness,
    social: c.social,
    street: c.address.street,
    taxNumber: c.taxNumber,
    tradeRegister: c.register ? `${c.register.court}, ${c.register.number}` : null,
    vatId: c.vatId,
    withdrawalEmail: c.email,
    withdrawalUrl: `${c.siteUrl}/de/widerruf/erklaeren`,
    zip: c.address.postalCode,
  };
}
