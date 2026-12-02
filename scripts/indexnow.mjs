/**
 * IndexNow (Strang H, M15): meldet alle Adressen der Live-Sitemap an Bing und die übrigen IndexNow-Partner
 * (Copilot, Yandex, Seznam, Naver …). Google nimmt nicht teil; dort zählt die Sitemap.
 *
 *   npm run indexnow             # sendet einmal alle Adressen
 *   npm run indexnow -- --dry    # zeigt nur, was gesendet würde
 *
 * Nur nach einem Livegang mit neuen oder geänderten Seiten ausführen, nicht bei jedem Build (Dauerfeuer wertet Bing als Spam).
 * Der Schlüssel liegt öffentlich unter public/<schlüssel>.txt (kein Geheimnis: IndexNow prüft damit nur, dass die Meldung
 * vom Inhaber der Domain kommt). SITE_URL überschreibt die Adresse (Standard: die Hauptdomain aus src/config/company.ts).
 */
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const ROOT = new URL("..", import.meta.url).pathname;
const SITE = (process.env.SITE_URL ?? "https://andreasfashionhair.com").replace(/\/$/, "");
const DRY = process.argv.includes("--dry");
const ENDPOINT = "https://api.indexnow.org/indexnow";

const keyFile = readdirSync(join(ROOT, "public")).find((name) => /^[0-9a-f]{32}\.txt$/.test(name));
if (!keyFile) {
  console.error("Kein IndexNow-Schlüssel in public/ (Datei <32 Hex-Zeichen>.txt).");
  process.exit(1);
}
const key = readFileSync(join(ROOT, "public", keyFile), "utf8").trim();
if (`${key}.txt` !== keyFile) {
  console.error(`Inhalt von public/${keyFile} stimmt nicht mit dem Dateinamen überein.`);
  process.exit(1);
}

const sitemapUrl = `${SITE}/sitemap.xml`;
const sitemap = await fetch(sitemapUrl);
if (!sitemap.ok) {
  console.error(`${sitemapUrl}: Status ${sitemap.status}`);
  process.exit(1);
}
const xml = await sitemap.text();
const decode = (s) => s.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'");
const host = new URL(SITE).host;
const urlList = [...new Set([...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => decode(m[1].trim())))].filter((url) => new URL(url).host === host);
if (!urlList.length) {
  console.error("Die Sitemap enthält keine Adressen dieser Domain.");
  process.exit(1);
}

const payload = { host, key, keyLocation: `${SITE}/${keyFile}`, urlList: urlList.slice(0, 10000) };
if (DRY) {
  console.log(`Würde ${payload.urlList.length} Adressen an ${ENDPOINT} senden (Schlüssel ${payload.keyLocation}).`);
  console.log(payload.urlList.slice(0, 5).join("\n"), payload.urlList.length > 5 ? "\n…" : "");
  process.exit(0);
}

const response = await fetch(ENDPOINT, { body: JSON.stringify(payload), headers: { "Content-Type": "application/json; charset=utf-8" }, method: "POST" });
// 200 = angenommen, 202 = angenommen, Schlüssel wird noch geprüft; 403 = Schlüssel nicht gefunden; 422 = Adressen passen nicht zur Domain
console.log(`IndexNow: Status ${response.status} für ${payload.urlList.length} Adressen`);
process.exit(response.status === 200 || response.status === 202 ? 0 : 1);
