#!/usr/bin/env node
/**
 * SEO-Prüfung gegen einen laufenden Server (ohne Abhängigkeiten):
 *
 *   npm run build && AFH_DEMO=1 npx next start -p <PORT>
 *   BASE=http://localhost:<PORT> npm run seo:check
 *
 * Liest BASE/sitemap.xml, ruft jede Adresse ab und prüft Titel, Beschreibung, Canonical, hreflang, robots, <h1> und
 * die strukturierten Daten je Seitentyp; dazu Sonderfälle (Filter, leere Kategorie, Manifest, Favicon, robots.txt,
 * llms.txt, 404). Ausgabe: eine Zeile je Fehler, am Ende der Stand. Exit-Code 1 bei Fehlern.
 *
 * Die Seiten nennen die Live-Domain (SITE_URL bzw. company.siteUrl); für den Abruf wird sie durch BASE ersetzt.
 */
const BASE = (process.env.BASE ?? "http://localhost:3000").replace(/\/$/, "");
const LIVE = (process.env.LIVE ?? "https://andreasfashionhair.com").replace(/\/$/, "");
const LOCALES = ["de", "en", "es", "pt"];
const FALLBACK = "en";
/** Rechtstexte: Beschreibung ohne Längenvorgabe. */
const LEGAL = ["/impressum", "/datenschutz", "/agb", "/widerruf", "/versand-und-zahlung"];
const CONCURRENCY = 8;

const errors = [];
const fail = (where, what) => errors.push(`${where}: ${what}`);
let checked = 0;

const toLocal = (url) => (url.startsWith(LIVE) ? BASE + url.slice(LIVE.length) : url);
const decode = (s) =>
  s
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;|&#160;|&#xa0;/gi, " ")
    .replace(/&amp;/g, "&");
const attr = (tag, name) => {
  const m = new RegExp(`\\s${name}="([^"]*)"`, "i").exec(tag);
  return m ? decode(m[1]) : null;
};
const tags = (html, re) => [...html.matchAll(re)].map((m) => m[0]);
const text = (html) =>
  decode(
    html
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<[^>]+>/g, " "),
  )
    .replace(/\s+/g, " ")
    .trim();

/** Ein Wiederholversuch bei Netz-Aussetzern, 429 und 5xx; danach zählt der Status als Befund. */
async function get(url, init = {}, attempt = 0) {
  try {
    const res = await fetch(toLocal(url), { redirect: "manual", ...init });
    const body = await res.text();
    if ((res.status === 429 || res.status >= 500) && attempt === 0) {
      await new Promise((r) => setTimeout(r, 1500));
      return get(url, init, 1);
    }
    return { body, headers: res.headers, status: res.status };
  } catch (error) {
    if (attempt === 0) {
      await new Promise((r) => setTimeout(r, 1500));
      return get(url, init, 1);
    }
    throw error;
  }
}

function head(html) {
  const end = html.indexOf("</head>");
  return end > 0 ? html.slice(0, end) : html;
}

/** Alle JSON-LD-Knoten (auch @graph und Arrays) als flache Liste; ungültiges JSON ist ein Fehler. */
function jsonLd(html, where) {
  const nodes = [];
  for (const m of html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) {
    try {
      const data = JSON.parse(m[1]);
      const list = Array.isArray(data) ? data : data["@graph"] ? data["@graph"] : [data];
      nodes.push(...list);
    } catch {
      fail(where, "JSON-LD ist kein gültiges JSON");
    }
  }
  return nodes;
}
const typeOf = (node) => (Array.isArray(node["@type"]) ? node["@type"] : [node["@type"]]);
const isA = (node, type) => typeOf(node).includes(type);

/** Seitentyp aus dem Pfad ohne Sprache. */
function kind(path) {
  if (path === "" || path === "/") return "start";
  if (path.startsWith("/produkt/")) return "product";
  if (path === "/ratgeber") return "guide";
  if (path.startsWith("/ratgeber/")) return "topic";
  if (path === "/fragen") return "faq";
  return path.split("?")[0];
}

const titles = new Map(); // Sprache → Map(Titel → Adresse)
const founders = new Set();
const aboutIds = new Set();

async function checkPage(url) {
  const where = url.replace(LIVE, "");
  const { body, status } = await get(url);
  checked++;
  if (status !== 200) return fail(where, `Status ${status}`);
  const h = head(body);
  const locale = where.split("/")[1];
  const path = where.slice(locale.length + 1);

  const titleTags = tags(h, /<title>[^<]*<\/title>/g);
  if (titleTags.length !== 1) fail(where, `${titleTags.length} <title>`);
  const title = titleTags[0] ? decode(titleTags[0].replace(/<\/?title>/g, "")) : "";
  if (!titles.has(locale)) titles.set(locale, new Map());
  const seen = titles.get(locale);
  if (seen.has(title)) fail(where, `Titel doppelt mit ${seen.get(title)}: „${title}“`);
  seen.set(title, where);

  const description = attr(tags(h, /<meta name="description"[^>]*>/g)[0] ?? "", "content");
  if (!description) fail(where, "keine Beschreibung");
  else if (!LEGAL.includes(path) && (description.length < 70 || description.length > 160)) fail(where, `Beschreibung ${description.length} Zeichen`);

  const canonical = attr(tags(h, /<link rel="canonical"[^>]*>/g)[0] ?? "", "href");
  if (canonical !== url) fail(where, `Canonical ${canonical ?? "fehlt"}`);
  const alternates = tags(h, /<link rel="alternate" hrefLang="[^"]+"[^>]*>/g).map((tag) => ({ href: attr(tag, "href"), lang: attr(tag, "hrefLang") }));
  if (alternates.length !== LOCALES.length + 1) fail(where, `${alternates.length} hreflang-Einträge`);
  for (const l of LOCALES) {
    const alt = alternates.find((a) => a.lang === l);
    if (alt?.href !== `${LIVE}/${l}${path}`) fail(where, `hreflang ${l} → ${alt?.href ?? "fehlt"}`);
  }
  const xDefault = alternates.find((a) => a.lang === "x-default");
  if (xDefault?.href !== `${LIVE}/${FALLBACK}${path}`) fail(where, `x-default → ${xDefault?.href ?? "fehlt"}`);
  const ogUrl = attr(tags(h, /<meta property="og:url"[^>]*>/g)[0] ?? "", "content");
  if (ogUrl !== url) fail(where, `og:url ${ogUrl}`);

  const robots = attr(tags(h, /<meta name="robots"[^>]*>/g)[0] ?? "", "content");
  if (robots && /noindex/.test(robots)) fail(where, "noindex auf einer Adresse der Sitemap");
  const h1 = (body.match(/<h1[\s>]/g) ?? []).length;
  if (h1 !== 1) fail(where, `${h1} <h1>`);

  const nodes = jsonLd(body, where);
  checkData(where, kind(path), nodes, body);
}

function checkData(where, type, nodes, html) {
  const visible = text(html);
  if (type === "product") {
    const products = nodes.filter((n) => isA(n, "Product"));
    if (products.length !== 1) return fail(where, `${products.length} Product`);
    const p = products[0];
    const offer = p.offers ?? {};
    if (!p.name) fail(where, "Product ohne name");
    if (!Array.isArray(p.image) || !p.image.length) fail(where, "Product ohne Bild");
    if (!(Number(offer.price) > 0)) fail(where, "Offer ohne Preis");
    if (offer.priceCurrency !== "EUR") fail(where, "Offer ohne priceCurrency");
    if (!offer.availability) fail(where, "Offer ohne availability");
    if (!/SoldOut$/.test(offer.availability ?? "") && !offer.shippingDetails) fail(where, "Offer ohne shippingDetails");
    if (!offer.hasMerchantReturnPolicy) fail(where, "Offer ohne hasMerchantReturnPolicy");
  }
  if (type === "start") {
    const business = nodes.find((n) => String(n["@id"] ?? "").endsWith("/#business"));
    if (!business) fail(where, "kein Unternehmen (#business)");
    else if (business.founder?.["@id"]) founders.add(business.founder["@id"]);
    if (!nodes.some((n) => isA(n, "WebSite"))) fail(where, "kein WebSite");
  }
  if (type === "/widerruf" && !nodes.some((n) => n.hasMerchantReturnPolicy)) fail(where, "kein hasMerchantReturnPolicy");
  if (type === "/versand-und-zahlung" && !nodes.some((n) => n.hasShippingService)) fail(where, "kein hasShippingService");
  if (type === "/ueber-andrea") {
    const about = nodes.find((n) => isA(n, "AboutPage"));
    if (!about || about.mainEntity?.["@type"] !== "Person") fail(where, "kein AboutPage mit Person");
    else aboutIds.add(about.mainEntity["@id"]);
  }
  if (type === "topic") {
    const article = nodes.find((n) => isA(n, "Article"));
    if (!article?.dateModified) fail(where, "kein Article mit dateModified");
    else {
      const shown = /<time[^>]*dateTime="([^"]+)"/.exec(html)?.[1];
      if (shown !== article.dateModified) fail(where, `sichtbares Datum ${shown} ≠ dateModified ${article.dateModified}`);
    }
  }
  if (type === "guide" && !nodes.some((n) => isA(n, "DefinedTermSet"))) fail(where, "kein DefinedTermSet");
  if (type === "faq") {
    const faq = nodes.find((n) => isA(n, "FAQPage"));
    if (!faq) return fail(where, "kein FAQPage");
    for (const q of faq.mainEntity ?? []) {
      // Leerraum wie im sichtbaren Text vereinheitlichen (Preise enthalten ein geschütztes Leerzeichen)
      const same = (s) => (s ?? "∅").replace(/\s+/g, " ").trim();
      if (!visible.includes(same(q.name))) fail(where, `Frage nicht wörtlich sichtbar: „${q.name}“`);
      if (!visible.includes(same(q.acceptedAnswer?.text))) fail(where, `Antwort nicht wörtlich sichtbar: „${q.name}“`);
    }
  }
}

async function checkSpecial() {
  const cat = `${BASE}/de/kollektion?kategorie=extensions`;
  {
    const { body } = await get(cat);
    const h = head(body);
    const canonical = attr(tags(h, /<link rel="canonical"[^>]*>/g)[0] ?? "", "href");
    if (!canonical?.endsWith("/de/kollektion?kategorie=extensions")) fail("/de/kollektion?kategorie=extensions", `Canonical ${canonical}`);
    const en = tags(h, /<link rel="alternate" hrefLang="en"[^>]*>/g)[0];
    if (!attr(en ?? "", "href")?.endsWith("/en/kollektion?kategorie=extensions")) fail("/de/kollektion?kategorie=extensions", "hreflang en ohne Parameter");
  }
  for (const path of ["/de/kollektion?kategorie=pflege", "/de/kollektion?kategorie=extensions&methode=clip", "/de/kollektion?farbe=blond"]) {
    const { body, status } = await get(BASE + path);
    const h = head(body);
    if (status !== 200) fail(path, `Status ${status}`);
    const robots = attr(tags(h, /<meta name="robots"[^>]*>/g)[0] ?? "", "content");
    if (robots !== "noindex, follow") fail(path, `robots „${robots}“ statt „noindex, follow“`);
    if (/<link rel="canonical"/.test(h)) fail(path, "Canonical vorhanden");
    if (/hrefLang=/.test(h)) fail(path, "hreflang vorhanden");
  }
  {
    const { headers, status } = await get(`${BASE}/manifest.webmanifest`);
    if (status !== 200 || !/manifest\+json/.test(headers.get("content-type") ?? "")) fail("/manifest.webmanifest", `Status ${status}, ${headers.get("content-type")}`);
  }
  {
    const { headers, status } = await get(`${BASE}/favicon.ico`);
    if (status !== 200 || !/image\/(x-icon|vnd\.microsoft\.icon)/.test(headers.get("content-type") ?? "")) fail("/favicon.ico", `Status ${status}, ${headers.get("content-type")}`);
  }
  {
    const { body, status } = await get(`${BASE}/robots.txt`);
    if (status !== 200) fail("/robots.txt", `Status ${status}`);
    if (/^host:/im.test(body)) fail("/robots.txt", "Host-Zeile");
    if (!/^sitemap: /im.test(body)) fail("/robots.txt", "keine Sitemap-Zeile");
  }
  {
    const { body, status } = await get(`${BASE}/llms.txt`);
    if (status !== 200) fail("/llms.txt", `Status ${status}`);
    if (/andreasfashionhair\.de/.test(body)) fail("/llms.txt", "Adresse der alten Domain");
    if (/Andrea's/.test(body)) fail("/llms.txt", "alter Name");
    const links = [...body.matchAll(/\]\(([^)]+)\)/g)].map((m) => m[1]);
    for (const link of links) {
      if (!link.startsWith(LIVE)) fail("/llms.txt", `Link außerhalb der Hauptdomain: ${link}`);
      const res = await get(link);
      if (res.status !== 200) fail("/llms.txt", `Link ${link} → ${res.status}`);
    }
  }
  {
    const { status } = await get(`${BASE}/de/gibtsnicht`);
    if (status !== 404) fail("/de/gibtsnicht", `Status ${status} statt 404`);
  }
  {
    // M15: IndexNow-Schlüssel öffentlich erreichbar, Inhalt = Dateiname
    const { readdirSync } = await import("node:fs");
    const keyFile = readdirSync(new URL("../public", import.meta.url)).find((name) => /^[0-9a-f]{32}\.txt$/.test(name));
    if (!keyFile) fail("/<schlüssel>.txt", "kein IndexNow-Schlüssel in public/");
    else {
      const { status, body } = await get(`${BASE}/${keyFile}`);
      if (status !== 200 || body.trim() !== keyFile.replace(/\.txt$/, "")) fail(`/${keyFile}`, `Status ${status}`);
    }
  }
  {
    const { status } = await get(`${BASE}/de/ratgeber/gibtsnicht`);
    if (status !== 404) fail("/de/ratgeber/gibtsnicht", `Status ${status} statt 404`);
  }
  {
    // M12: Frage als <h1>, Antwort als erster Absatz, sechs Angaben, mindestens ein Stück aus dem Shop
    const where = "/de/ratgeber/genius-weft";
    const { body } = await get(`${BASE}${where}`);
    const main = /<main[\s\S]*<\/main>/.exec(body)?.[0] ?? "";
    const h1 = text(/<h1[^>]*>([\s\S]*?)<\/h1>/.exec(main)?.[1] ?? "");
    if (h1 !== "Was ist ein Genius Weft?") fail(where, `<h1> „${h1}“`);
    const first = text(/<\/h1>\s*<p[^>]*>([\s\S]*?)<\/p>/.exec(main)?.[1] ?? "");
    if (!first.startsWith("Ein Genius Weft ist")) fail(where, `erster Absatz „${first.slice(0, 40)}…“`);
    const rows = (/<dl[\s\S]*?<\/dl>/.exec(main)?.[0].match(/<dt/g) ?? []).length;
    if (rows !== 6) fail(where, `${rows} statt 6 Angaben auf einen Blick`);
    if (!main.includes('href="/de/produkt/')) fail(where, "kein Link auf ein Stück");
  }
  {
    // M13: 17 Fragen als <h3> (16, wenn eine Kategorie kein freies Stück hat)
    const { body } = await get(`${BASE}/de/fragen`);
    const main = /<main[\s\S]*<\/main>/.exec(body)?.[0] ?? "";
    const count = (main.match(/<h3/g) ?? []).length;
    if (count !== 17 && count !== 16) fail("/de/fragen", `${count} Fragen statt 17`);
  }
  {
    // M14: Produktbilder der Startseite beschrieben, kein Alt-Text doppelt
    const { body } = await get(`${BASE}/de`);
    const alts = tags(body, /<img[^>]*>/g)
      .map((tag) => attr(tag, "alt"))
      .filter(Boolean);
    // Seit der Shopanalyse (14.12.2026) zeigt die Startseite drei ausgewählte Stücke statt ganzer Kapitel; die Bildchen
    // unter „Wonach suchen Sie?“ sind dekorativ (der Linktext trägt die Bedeutung). Beschrieben: Stücke, Andréia, Szenen.
    if (alts.length < 6) fail("/de", `nur ${alts.length} Bilder mit Alt-Text`);
    const twice = alts.filter((alt, i) => alts.indexOf(alt) !== i);
    if (twice.length) fail("/de", `Alt-Text doppelt: „${twice[0]}“`);
  }
}

async function main() {
  const sitemap = await get(`${BASE}/sitemap.xml`);
  if (sitemap.status !== 200) {
    console.error(`sitemap.xml: Status ${sitemap.status}`);
    process.exit(1);
  }
  const urls = [...sitemap.body.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => decode(m[1]));
  // Leere Kategorien fallen bei der Seitenprüfung auf (noindex auf einer Adresse der Sitemap)
  for (const url of urls) if (/[?&](methode|farbe|laenge|sortierung)=/.test(url)) fail("sitemap.xml", `Filteradresse ${url}`);
  const queue = [...urls];
  await Promise.all(
    Array.from({ length: CONCURRENCY }, async () => {
      while (queue.length) await checkPage(queue.shift());
    }),
  );
  await checkSpecial();
  if (founders.size && aboutIds.size && ![...aboutIds].every((id) => founders.has(id))) fail("/ueber-andrea", "Person-@id ≠ founder der Startseite");

  for (const line of errors) console.log(`✗ ${line}`);
  console.log(`\n${urls.length} Adressen der Sitemap, ${checked} geprüft, ${errors.length} Fehler`);
  process.exit(errors.length ? 1 : 0);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
