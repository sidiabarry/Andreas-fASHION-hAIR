/**
 * WhatsApp-Nachricht an Andréia mit Kontext (Modul 19). Es wird nichts gesendet: der Link öffnet
 * WhatsApp mit vorausgefülltem Text, Absenden macht die Kundin selbst. Die Nachricht steht in der Sprache
 * der Kundin (Wunsch der Inhaberin, 4.12.2026); die Bausteine kommen aus `product.waMessage`.
 */
export type WhatsAppLabels = {
  greeting: string;
  length: (value: string) => string;
  base: (value: string) => string;
  height: (value: number) => string;
  question: string;
};

/** Deutsche Bausteine als Rückfall (Tests, Server ohne Übersetzung). */
export const GERMAN_LABELS: WhatsAppLabels = {
  greeting: "Hallo Andréia, ich interessiere mich für dieses Stück:",
  length: (value) => `Länge ${value}`,
  base: (value) => `Basis ${value}`,
  height: (value) => `Meine Körpergröße: ${value} cm`,
  question: "Können Sie mir dazu etwas sagen?",
};
export type WhatsAppContext = {
  name: string;
  subtitle?: string;
  price?: string;
  length?: string | null;
  base?: string | null;
  heightCm?: number | null;
  url?: string;
};

export function whatsappNumber(phoneHref: string): string {
  return phoneHref.replace(/\D/g, "");
}

export function buildAndreaMessage(ctx: WhatsAppContext, labels: WhatsAppLabels = GERMAN_LABELS): string {
  const lines = [labels.greeting, `${ctx.name}${ctx.subtitle ? `, ${ctx.subtitle}` : ""}`];
  const facts = [ctx.price, ctx.length ? labels.length(ctx.length) : null, ctx.base ? labels.base(ctx.base) : null].filter(Boolean);
  if (facts.length) lines.push(facts.join(" · "));
  if (ctx.heightCm) lines.push(labels.height(ctx.heightCm));
  if (ctx.url) lines.push(ctx.url);
  lines.push(labels.question);
  return lines.join("\n");
}

export function buildAndreaWhatsAppUrl(phoneHref: string, ctx: WhatsAppContext, labels: WhatsAppLabels = GERMAN_LABELS): string {
  return `https://wa.me/${whatsappNumber(phoneHref)}?text=${encodeURIComponent(buildAndreaMessage(ctx, labels))}`;
}
