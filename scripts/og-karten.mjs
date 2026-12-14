#!/usr/bin/env node
/**
 * Vorschaubilder für geteilte Links (WhatsApp, iMessage, Telegram, Facebook) je Sprache:
 * public/assets/og/site-<sprache>.jpg, 1200 × 630, JPEG unter 200 KB.
 *
 * Gestaltet wie das Titelbild der Startseite: helle Leinenwand, links Spitzmarke, Schriftzug und Titelzeile,
 * rechts die Frau aus dem Titelbild, unten links der KI-Hinweis (das Titelbild ist ein Symbolbild).
 * Texte, Schriftzug und Schriften kommen von der laufenden Seite selbst – nichts wird doppelt gepflegt.
 * Das Gesicht steht knapp rechts der Mitte, damit es auch im quadratischen Ausschnitt (WhatsApp) sichtbar bleibt.
 *
 * Aufruf (Server muss laufen, z. B. nach `npm run build`: `AFH_DEMO=1 npx next start -p 3700`):
 *   BASE=http://localhost:3700 node scripts/og-karten.mjs
 */
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const sharp = require("sharp");

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const BASE = (process.env.BASE ?? "http://localhost:3700").replace(/\/$/, "");
const LOCALES = ["de", "en", "es", "pt"];
const W = 1200;
const H = 630;
const MAX_BYTES = 200 * 1024;

const browser = await chromium.launch();
// Die Seite erlaubt keine fremden Inline-Stile (CSP mit Nonce); für das Rendern hier ohne Bedeutung.
const context = await browser.newContext({ bypassCSP: true, deviceScaleFactor: 2, viewport: { height: H, width: W } });
const page = await context.newPage();

for (const locale of LOCALES) {
  const messages = JSON.parse(readFileSync(join(root, "src/messages", `${locale}.json`), "utf8"));
  const ways = [messages.nav.extensions, messages.nav.topper, messages.nav.peruecken, messages.nav.custom].join(" · ");

  await page.goto(`${BASE}/${locale}`, { waitUntil: "networkidle" });
  await page.evaluate(
    async ({ ways }) => {
      const pick = (sel) => {
        const el = document.querySelector(sel);
        if (!el) throw new Error(`fehlt auf der Seite: ${sel}`);
        return el;
      };
      const kicker = pick(".af-cover__kicker").textContent.trim();
      const mast = pick(".af-cover__mast svg").outerHTML;
      const title = pick(".af-cover__title").innerHTML;
      const note = pick(".af-cover__note").textContent.trim();
      const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

      const style = document.createElement("style");
      style.textContent = `
        html, body { margin: 0; width: 1200px; height: 630px; overflow: hidden; background: #d8cdc3; }
        body > :not(.og) { display: none !important; }
        .og { position: fixed; inset: 0; width: 1200px; height: 630px; overflow: hidden; background: #d8cdc3; color: #1e1813; }
        .og__img { position: absolute; top: 0; right: 0; height: 630px; width: auto; }
        /* Fensterlicht hinter dem Text wie auf der Startseite: die Wand wird dort eine Spur heller, nie dunkler */
        .og__light { position: absolute; inset: 0; background: radial-gradient(62% 78% at 22% 50%, rgb(250 246 240 / .42), rgb(250 246 240 / 0) 70%); }
        .og__copy { position: absolute; left: 78px; top: 50%; transform: translateY(-50%); width: 470px; }
        .og__kicker { display: flex; align-items: center; gap: 18px; margin: 0; font: 400 14.5px/1 var(--font-geist-mono), ui-monospace, monospace;
          letter-spacing: .26em; text-transform: uppercase; color: #4f4236; }
        .og__kicker::before { content: ""; width: 46px; height: 1px; background: #8c5e06; }
        .og__mast { display: block; width: 430px; height: auto; margin-top: 30px; color: #1e1813; }
        .og__title { margin: 30px 0 0; font: 500 70px/1.02 var(--font-serif), Georgia, serif; letter-spacing: -.005em; text-wrap: balance; }
        .og__title em { font-style: italic; color: #8c5e06; }
        .og__ways { margin: 30px 0 0; font: 400 18px/1.4 var(--font-geist-sans), Helvetica, Arial, sans-serif; letter-spacing: .01em; color: #3a3028; }
        .og__note { position: absolute; left: 78px; bottom: 30px; margin: 0; font: 400 12.5px/1 var(--font-geist-sans), Helvetica, Arial, sans-serif; color: rgb(30 24 19 / .66); }
      `;
      document.head.append(style);

      const card = document.createElement("div");
      card.className = "og";
      card.innerHTML =
        `<img class="og__img" alt="" src="/assets/world/hero-wand.jpg">` +
        `<div class="og__light"></div>` +
        `<div class="og__copy"><p class="og__kicker">${esc(kicker)}</p>${mast}<p class="og__title">${title}</p><p class="og__ways">${esc(ways)}</p></div>` +
        `<p class="og__note">${esc(note)}</p>`;
      card.querySelector(".og__copy svg").setAttribute("class", "og__mast");
      document.body.append(card);
      await card.querySelector("img").decode();
      await document.fonts.ready;
    },
    { ways },
  );
  await page.waitForTimeout(300);

  const shot = await page.screenshot({ type: "png" });
  let quality = 88;
  let data;
  do {
    data = await sharp(shot).resize(W, H, { kernel: "lanczos3" }).jpeg({ mozjpeg: true, progressive: true, quality }).toBuffer();
    quality -= 4;
  } while (data.length > MAX_BYTES && quality >= 60);
  const out = join(root, "public/assets/og", `site-${locale}.jpg`);
  writeFileSync(out, data);
  console.log(`public/assets/og/site-${locale}.jpg  ${Math.round(data.length / 1024)} KB  (Qualität ${quality + 4})`);
}

await browser.close();
