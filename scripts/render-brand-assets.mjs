#!/usr/bin/env node
/**
 * Rendert die Favicons (PNG) aus dem Vektor-Phönix.
 * Benötigt Playwright (z. B. NODE_PATH=/opt/node-tools/node_modules). Einmalig ausführen,
 * Ergebnis wird eingecheckt: src/app/apple-icon.png, public/icon-192.png, public/icon-512.png.
 * Die Vorschaubilder für geteilte Links entstehen in scripts/og-karten.mjs (je Sprache) und
 * scripts/produktbilder/og.py (je Stück).
 */
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const svg = readFileSync(join(root, "public/assets/brand/phoenix.svg"), "utf8");
const dataUrl = `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;

const browser = await chromium.launch();
const page = await browser.newPage();

async function icon(size, file, pad = 0.12) {
  await page.setViewportSize({ height: size, width: size });
  await page.setContent(
    `<html><body style="margin:0;background:#100e0d;display:grid;place-items:center;width:${size}px;height:${size}px">` +
      `<img src="${dataUrl}" style="width:${Math.round(size * (1 - pad * 2))}px;height:${Math.round(size * (1 - pad * 2))}px"></body></html>`,
  );
  await page.waitForTimeout(100);
  await page.screenshot({ path: join(root, file) });
}

await icon(180, "src/app/apple-icon.png");
await icon(192, "public/icon-192.png");
await icon(512, "public/icon-512.png");

await browser.close();
console.log("brand assets rendered");
