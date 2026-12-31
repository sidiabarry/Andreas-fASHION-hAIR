import { company } from "@/config/company";
import { deliveryParams, EU_COUNTRIES, EU_DELIVERY_DAYS, SHIPPING_ZONES } from "@/config/shipping";
import { byCategory, isCategoryId, products, productText, unitInfo, VISIBLE_CATEGORY_IDS } from "@/data/catalog";
import { faqGroups, GUIDE_TERMS, GUIDE_TOPICS, GUIDE_UPDATED, guidePriceValues, guideTopic, interpolateGuide, priceRanges } from "@/data/guide";
import { METHOD_FACTS } from "@/data/methods";
import { isLocale, LOCALES } from "@/i18n/locales";
import type { Locale } from "@/i18n/locales";
import { METHOD_IDS, methodOf } from "@/lib/collection";
import { formatPrice } from "@/lib/money";
import de from "@/messages/de.json";
import en from "@/messages/en.json";
import es from "@/messages/es.json";
import pt from "@/messages/pt.json";

const MESSAGES: Record<Locale, typeof de> = { de, en, es, pt };

function lookup(messages: unknown, key: string): unknown {
  return key.split(".").reduce<unknown>((node, part) => (node && typeof node === "object" ? (node as Record<string, unknown>)[part] : undefined), messages);
}

function str(messages: unknown, key: string, values?: Record<string, string>): string {
  const raw = lookup(messages, key);
  if (typeof raw !== "string") return "";
  return values ? interpolateGuide(raw, values) : raw;
}

const stripStar = (s: string) => s.replace(/\*/g, "");

export type MarkdownResult = { body: string; canonical: string };

/**
 * Erzeugt sauberes, strukturiertes Markdown für bekannte Seitenpfade (inkl. Sprache, Katalog, Ratgeber, Atelier).
 * Unbekannte Pfade, ungültige Sprachen oder nicht existierende Produkte/Ratgeber liefern `null` → HTTP 404.
 */
export function renderMarkdown(input: { path: string; search?: string; base: string; sold: ReadonlySet<string> }): MarkdownResult | null {
  const cleanPath = input.path.replace(/\/+$/, "") || "/";
  const segments = cleanPath.split("/").filter(Boolean);
  const first = segments[0] ?? "";
  if (!isLocale(first)) return null;
  const locale: Locale = first;
  const m = MESSAGES[locale];
  const rest = segments.slice(1);
  const sub = rest.length ? `/${rest.join("/")}` : "";
  const base = input.base.replace(/\/$/, "");
  const pageUrl = (p: string) => `${base}/${locale}${p}`;
  const price = (cents: number) => formatPrice(cents, locale);
  const delivery = deliveryParams();
  const guideValues = guidePriceValues(input.sold, locale);
  const deZone = SHIPPING_ZONES.de;
  const eu = SHIPPING_ZONES.eu;
  const faqVars = {
    carrier: company.shippingCarrier ?? "DHL",
    custom: `${delivery.mFrom}–${delivery.mTo}`,
    euShip: eu.priceCents !== null ? price(eu.priceCents) : "",
    euStock: `${EU_DELIVERY_DAYS[0]}–${EU_DELIVERY_DAYS[1]}`,
    stock: `${delivery.from}–${delivery.to}`,
  };

  const footerMeta = (canonical: string) => [
    "---",
    `- Canonical: ${canonical}`,
    `- Brand: ${company.brandName} · ${company.address.street}, ${company.address.postalCode} ${company.address.city}`,
    `- Contact: ${company.phone} · ${company.email}`,
    `- Full index: ${base}/llms.txt · ${base}/llms-full.txt`,
    `- Languages: ${LOCALES.map((l) => `${l}: ${base}/${l}${sub}`).join(" | ")}`,
  ];

  // Startseite: /{locale}
  if (rest.length === 0) {
    const canonical = pageUrl("");
    const lines = [
      `# ${m.hero.h1}`,
      "",
      `> ${m.meta.defaultDescription}`,
      "",
      `## ${m.footer.collection}`,
      `- [${m.footer.extensionsHub}](${pageUrl("/extensions")})`,
    ];
    for (const id of VISIBLE_CATEGORY_IDS) {
      const open = byCategory(id).filter((p) => !p.sold && !input.sold.has(p.slug));
      const range = open.length
        ? `${price(Math.min(...open.map((p) => p.priceCents)))} – ${price(Math.max(...open.map((p) => p.priceCents)))}`
        : m.extensions.onRequest;
      lines.push(`- [${m.categories[id].label}](${pageUrl(`/kollektion?kategorie=${id}`)}): ${open.length} (${range})`);
    }
    lines.push(
      `- [${m.footer.custom}](${pageUrl("/massanfertigung")}): ${delivery.mFrom}–${delivery.mTo} Werktage`,
      "",
      `## ${m.footer.atelier}`,
      `- [${m.footer.atelierIserlohn}](${pageUrl("/atelier-iserlohn")}): ${m.atelier.metaDescription}`,
      `- [${m.nav.about}](${pageUrl("/ueber-andrea")}): ${m.about.lead}`,
      `- [${m.footer.guide}](${pageUrl("/ratgeber")}): ${m.guide.metaDescription}`,
      `- [${m.footer.faq}](${pageUrl("/fragen")}): ${m.faqPage.metaDescription}`,
      `- [${m.nav.contact}](${pageUrl("/kontakt")}): ${company.address.street}, ${company.address.postalCode} ${company.address.city} · ${company.phone}`,
      "",
      ...footerMeta(canonical),
    );
    return { body: `${lines.join("\n")}\n`, canonical };
  }

  // Kollektion: /{locale}/kollektion
  if (sub === "/kollektion") {
    const params = new URLSearchParams(input.search ?? "");
    const rawCat = params.get("kategorie");
    const category = rawCat && isCategoryId(rawCat) && VISIBLE_CATEGORY_IDS.includes(rawCat) ? rawCat : null;
    const canonical = category ? pageUrl(`/kollektion?kategorie=${category}`) : pageUrl("/kollektion");
    const list = (category ? byCategory(category) : products.filter((p) => VISIBLE_CATEGORY_IDS.includes(p.category))).filter(
      (p) => !p.sold && !input.sold.has(p.slug),
    );
    const title = category ? m.categories[category].label : m.collection.title;
    const lines = [`# ${title}`, "", category ? m.categories[category].metaDescription : m.collection.lead, ""];
    for (const item of list) {
      const text = productText(item, locale);
      const unit = unitInfo(item);
      const meta = [
        price(item.priceCents),
        unit?.baseCents ? `${price(unit.baseCents)} / 1 kg` : null,
        item.length || null,
        item.base ? `${item.base} cm` : null,
      ].filter(Boolean);
      lines.push(`- [${text.name} – ${text.subtitle}](${pageUrl(`/produkt/${item.slug}`)}): ${meta.join(" · ")}`);
    }
    lines.push("", ...footerMeta(canonical));
    return { body: `${lines.join("\n")}\n`, canonical };
  }

  // Produkt: /{locale}/produkt/{slug}
  if (rest.length === 2 && rest[0] === "produkt") {
    const product = products.find((p) => p.slug === rest[1]);
    if (!product) return null;
    const text = productText(product, locale);
    const canonical = pageUrl(`/produkt/${product.slug}`);
    const isSold = product.sold || input.sold.has(product.slug);
    const unit = unitInfo(product);
    const lines = [
      `# ${text.name} – ${text.subtitle}`,
      "",
      `- Price: ${price(product.priceCents)}${unit?.baseCents ? ` (${price(unit.baseCents)} / 1 kg)` : ""}`,
      `- Availability: ${isSold ? "Sold out" : product.madeToOrder ? `Made to order (${delivery.mFrom}–${delivery.mTo} days)` : `Available (${delivery.from}–${delivery.to} days)`}`,
      `- Category: ${m.categories[product.category].label}`,
      "",
      text.description,
      "",
      "## Specifications",
      ...text.specs.map((spec) => `- ${spec}`),
      "",
      ...footerMeta(canonical),
    ];
    return { body: `${lines.join("\n")}\n`, canonical };
  }

  // Extensions-Hub
  if (sub === "/extensions") {
    const canonical = pageUrl("/extensions");
    const lines = [`# ${m.extensions.heroTitle}`, "", m.extensions.heroLead, "", `## ${m.extensions.methodsTitle}`];
    for (const id of METHOD_IDS) {
      const slug = GUIDE_TOPICS.find((t) => t.method === id)?.slug;
      const facts = METHOD_FACTS[id];
      lines.push(
        `### ${m.ext.methods[id].name}`,
        m.ext.methods[id].tagline,
        `- ${m.ext.labels.who}: ${m.ext.methods[id].who}`,
        `- ${m.ext.labels.fix}: ${m.ext.methods[id].fix}`,
        `- ${m.ext.labels.wear}: ${m.ext.methods[id].wear}`,
        `- Heat: ${facts.heat ? m.ext.compare.yes : m.ext.compare.no}`,
        ...(slug ? [`- Guide: ${pageUrl(`/ratgeber/${slug}`)}`] : []),
        "",
      );
    }
    const extItems = byCategory("extensions").filter((p) => !p.sold && !input.sold.has(p.slug));
    if (extItems.length) {
      lines.push(`## ${m.extensions.productsTitle}`);
      for (const p of extItems) {
        const text = productText(p, locale);
        lines.push(`- [${text.name} – ${text.subtitle}](${pageUrl(`/produkt/${p.slug}`)}): ${price(p.priceCents)}`);
      }
      lines.push("");
    }
    lines.push(...footerMeta(canonical));
    return { body: `${lines.join("\n")}\n`, canonical };
  }

  // Maßanfertigung
  if (sub === "/massanfertigung") {
    const canonical = pageUrl("/massanfertigung");
    const lines = [
      `# ${m.custom.title}`,
      "",
      m.custom.lead,
      "",
      interpolateGuide(m.custom.timing, guideValues),
      "",
      `## ${m.custom.steps.system.title}`,
      ...Object.values(m.custom.systems).map((s) => `- ${s}`),
      ...Object.values(m.custom.methods).map((s) => `- ${s}`),
      "",
      ...footerMeta(canonical),
    ];
    return { body: `${lines.join("\n")}\n`, canonical };
  }

  // Atelier Iserlohn
  if (sub === "/atelier-iserlohn") {
    const canonical = pageUrl("/atelier-iserlohn");
    const lines = [
      `# ${stripStar(m.atelier.title)}`,
      "",
      m.atelier.lead,
      "",
      `## ${m.atelier.factsTitle}`,
      ...m.atelier.facts.map((f) => `- **${f.label}:** ${f.value}`),
      "",
      `## ${m.atelier.visitTitle}`,
      ...m.atelier.visitItems.flatMap((v) => [`### ${v.title}`, v.text, ""]),
      `## ${m.atelier.regionTitle}`,
      m.atelier.regionText,
      "",
      `## ${m.atelier.faqTitle}`,
      ...m.atelier.faqs.flatMap((f) => [`### ${f.q}`, f.a, ""]),
      ...footerMeta(canonical),
    ];
    return { body: `${lines.join("\n")}\n`, canonical };
  }

  // Ratgeber-Übersicht
  if (sub === "/ratgeber") {
    const canonical = pageUrl("/ratgeber");
    const topics = m.guide.topics as Record<string, { question: string; answer: string }>;
    const terms = m.guide.terms as Record<string, { term: string; text: string }>;
    const lines = [`# ${m.guide.title}`, "", m.guide.lead, "", `## ${m.guide.techniquesTitle}`];
    for (const topic of GUIDE_TOPICS) {
      const data = topics[topic.slug];
      lines.push(`- [${data.question}](${pageUrl(`/ratgeber/${topic.slug}`)}): ${interpolateGuide(data.answer, guideValues)}`);
    }
    lines.push("", `## ${m.guide.termsTitle}`);
    for (const { id } of GUIDE_TERMS) {
      lines.push(`- **${terms[id].term}:** ${interpolateGuide(terms[id].text, guideValues)}`);
    }
    lines.push("", ...footerMeta(canonical));
    return { body: `${lines.join("\n")}\n`, canonical };
  }

  // Ratgeber-Einzelseite: /{locale}/ratgeber/{thema}
  if (rest.length === 2 && rest[0] === "ratgeber") {
    const topic = guideTopic(rest[1]);
    if (!topic) return null;
    const canonical = pageUrl(`/ratgeber/${topic.slug}`);
    const topics = m.guide.topics as Record<
      string,
      {
        question: string;
        answer: string;
        facts?: { label: string; value: string }[];
        sections?: { title: string; text: string }[];
        faqs?: { q: string; a: string }[];
      }
    >;
    const data = topics[topic.slug];
    const lines = [`# ${data.question}`, "", interpolateGuide(data.answer, guideValues), "", `Updated: ${GUIDE_UPDATED}`, ""];
    if (topic.method) {
      const method = m.ext.methods[topic.method];
      lines.push(
        `## ${m.guide.factsTitle}`,
        `- ${m.ext.labels.who}: ${method.who}`,
        `- ${m.ext.labels.fix}: ${method.fix}`,
        `- ${m.ext.labels.wear}: ${method.wear}`,
        `- ${m.ext.labels.heatGlue}: ${method.heatGlue}`,
        `- ${m.ext.labels.best}: ${method.best}`,
        "",
        `### ${m.ext.labels.pros}`,
        ...method.pros.map((item) => `- ${item}`),
        "",
        `### ${m.ext.labels.consider}`,
        ...method.consider.map((item) => `- ${item}`),
        "",
      );
      const extMatches = byCategory("extensions").filter((p) => !p.sold && !input.sold.has(p.slug) && methodOf(p) === topic.method);
      if (extMatches.length) {
        lines.push(`## ${m.ext.labels.inShop}`);
        for (const p of extMatches) {
          const text = productText(p, locale);
          lines.push(`- [${text.name} – ${text.subtitle}](${pageUrl(`/produkt/${p.slug}`)}): ${price(p.priceCents)}`);
        }
        lines.push("");
      }
    } else if (data.facts?.length || data.sections?.length) {
      if (data.facts?.length) {
        lines.push(`## ${m.guide.factsTitle}`, ...data.facts.map((f) => `- **${f.label}:** ${interpolateGuide(f.value, guideValues)}`), "");
      }
      if (data.sections?.length) {
        for (const section of data.sections) lines.push(`## ${section.title}`, interpolateGuide(section.text, guideValues), "");
      }
      if (data.faqs?.length) {
        lines.push(`## ${m.guide.faqTitle}`, ...data.faqs.flatMap((f) => [`### ${interpolateGuide(f.q, guideValues)}`, interpolateGuide(f.a, guideValues), ""]));
      }
    } else {
      lines.push(
        `## ${m.pdp.endsTitle}`,
        m.pdp.endsLead,
        "",
        `### ${m.pdp.endsTaperedLabel}`,
        m.pdp.endsTaperedText,
        "",
        `### ${m.pdp.endsFullLabel}`,
        m.pdp.endsFullText,
        "",
      );
    }
    lines.push(...footerMeta(canonical));
    return { body: `${lines.join("\n")}\n`, canonical };
  }

  // Häufige Fragen
  if (sub === "/fragen") {
    const canonical = pageUrl("/fragen");
    const groups = faqGroups({
      prices: priceRanges(input.sold, locale),
      text: (key, values) => str(m, key, values),
      values: faqVars,
    });
    const lines = [`# ${m.faqPage.title}`, "", m.faqPage.lead, ""];
    for (const group of groups) {
      lines.push(`## ${m.faqPage.groups[group.id]}`);
      for (const item of group.items) lines.push(`### ${item.q}`, item.a, "");
    }
    lines.push(...footerMeta(canonical));
    return { body: `${lines.join("\n")}\n`, canonical };
  }

  // Über Andrea
  if (sub === "/ueber-andrea") {
    const canonical = pageUrl("/ueber-andrea");
    const lines = [
      `# ${m.about.metaTitle}`,
      "",
      m.about.lead,
      "",
      ...m.about.chapters.flatMap((chapter) => [`## ${chapter.title}`, chapter.text, ...(chapter.quote ? [`> ${chapter.quote}`] : []), ""]),
      ...footerMeta(canonical),
    ];
    return { body: `${lines.join("\n")}\n`, canonical };
  }

  // Kontakt
  if (sub === "/kontakt") {
    const canonical = pageUrl("/kontakt");
    const lines = [
      `# ${m.contact.title}`,
      "",
      m.contact.lead,
      "",
      `- ${m.contact.studio}: ${company.brandName}, ${company.address.street}, ${company.address.postalCode} ${company.address.city}`,
      `- ${m.contact.phone}: ${company.phone}`,
      `- ${m.contact.email}: ${company.email}`,
      `- ${m.footer.atelierIserlohn}: ${pageUrl("/atelier-iserlohn")}`,
      "",
      ...footerMeta(canonical),
    ];
    return { body: `${lines.join("\n")}\n`, canonical };
  }

  // Anfrage
  if (sub === "/anfrage") {
    const canonical = pageUrl("/anfrage");
    const lines = [
      `# ${m.inquiry.intro.beratung.title}`,
      "",
      m.inquiry.metaDescription,
      "",
      `- ${m.contact.phone}: ${company.phone}`,
      `- ${m.contact.email}: ${company.email}`,
      `- Web form: ${canonical}`,
      "",
      ...footerMeta(canonical),
    ];
    return { body: `${lines.join("\n")}\n`, canonical };
  }

  // Versand und Zahlung
  if (sub === "/versand-und-zahlung") {
    const canonical = pageUrl("/versand-und-zahlung");
    const lines = [
      `# ${m.legal.shipping}`,
      "",
      m.legal.shippingDescription,
      "",
      `- DE: ${deZone.priceCents !== null ? price(deZone.priceCents) : "–"}${deZone.freeFromCents !== null ? ` (free from ${price(deZone.freeFromCents)})` : ""} · ${delivery.from}–${delivery.to} days`,
      `- EU (${EU_COUNTRIES.length}): ${eu.priceCents !== null ? price(eu.priceCents) : "–"} · ${EU_DELIVERY_DAYS[0]}–${EU_DELIVERY_DAYS[1]} days`,
      `- Made to order: ${delivery.mFrom}–${delivery.mTo} days`,
      `- Carrier: ${company.shippingCarrier ?? "DHL"}`,
      "",
      ...footerMeta(canonical),
    ];
    return { body: `${lines.join("\n")}\n`, canonical };
  }

  // Rechtliche Seiten (Kurzfassung + Link auf die verbindliche HTML-Fassung)
  const legalTitles: Record<string, { title: string; description: string }> = {
    "/agb": { description: m.legal.termsDescription, title: m.legal.terms },
    "/datenschutz": { description: m.legal.privacyDescription, title: m.legal.privacy },
    "/impressum": { description: m.legal.imprintDescription, title: m.legal.imprint },
    "/widerruf": { description: m.legal.withdrawalDescription, title: m.legal.withdrawal },
    "/widerruf/erklaeren": { description: m.withdrawal.lead, title: m.withdrawal.title },
  };
  if (sub in legalTitles) {
    const entry = legalTitles[sub];
    const canonical = pageUrl(sub);
    const lines = [`# ${entry.title}`, "", entry.description, "", m.legal.germanBinding, "", `Full legal text (HTML): ${canonical}`, "", ...footerMeta(canonical)];
    return { body: `${lines.join("\n")}\n`, canonical };
  }

  return null;
}
