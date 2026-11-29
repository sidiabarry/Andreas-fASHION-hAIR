/**
 * Prüfbogen der Technik-Tafeln: rendert alle Tafeln und Siegel mit Playwright als <img> auf Elfenbein und Weiß,
 * in den Größen, in denen sie auf der Seite erscheinen, und stellt die alte Fassung (git) daneben.
 *
 * Ausgabe (nicht ins Repo einchecken): $COORD/findings/ bzw. --out <ordner>
 *   technik-tafeln-vorher-nachher.png  alle sieben Tafeln, alte und neue Fassung nebeneinander (360 px)
 *   technik-tafeln-groessen.png        neue Tafeln bei 590, 420, 300 und 150 px
 *   technik-siegel-klein.png           Siegel bei 160, 118, 96, 64, 62 und 44 px auf Elfenbein und Weiß
 *   technik-siegel-vorher-nachher.png  alte und neue Siegel bei 96, 62 und 44 px
 *   technik-<id>-720.png               einzelne Tafel groß (nur mit --gross)
 *
 * Aufruf: NODE_PATH=<playwright>/node_modules node scripts/illustrationen/technik-vorschau.mjs [--ref HEAD] [--out dir] [--gross]
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { METHODS } from "./technik.mjs";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const root = join(dirname(fileURLToPath(import.meta.url)), "../..");
const args = process.argv.slice(2);
const opt = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : fallback;
};
const ref = opt("--ref", "HEAD");
const out = opt("--out", join(process.env.COORD ?? join(root, ".coordination"), "findings"));
mkdirSync(out, { recursive: true });

const IVORY = "#fbf7f1";
const WHITE = "#ffffff";
const rel = (id, detail) => `public/assets/illustrations/technik-${id}${detail ? "-detail" : ""}.svg`;
const uri = (svg) => `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
const now = (id, detail) => uri(readFileSync(join(root, rel(id, detail)), "utf8"));
const before = (id, detail) => {
  try {
    return uri(execFileSync("git", ["show", `${ref}:${rel(id, detail)}`], { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }));
  } catch {
    return null;
  }
};

const css = `*{box-sizing:border-box;margin:0}body{font:12px/1.3 ui-monospace,monospace;color:#2b2119;padding:24px;width:max-content}
h1{font:600 15px/1.2 sans-serif;margin:0 0 16px}.row{display:flex;gap:20px;align-items:flex-end;margin-bottom:22px}
.cell{display:flex;flex-direction:column;gap:6px;align-items:center}.cell img{display:block}.lab{opacity:.75}
.band{padding:16px;display:flex;flex-direction:column;gap:6px}`;
const cell = (src, w, label) => `<div class="cell">${src ? `<img src="${src}" width="${w}" height="${w}" alt="">` : `<div style="width:${w}px;height:${w}px;border:1px dashed #999"></div>`}<span class="lab">${label}</span></div>`;

async function shoot(page, html, file, bg = IVORY) {
  await page.setContent(`<!doctype html><html><head><style>${css}</style></head><body style="background:${bg}">${html}</body></html>`);
  await page.waitForFunction(() => [...document.images].every((i) => i.complete));
  await page.screenshot({ fullPage: true, path: join(out, file) });
  console.log(join(out, file));
}

const browser = await chromium.launch();
const page = await browser.newPage({ deviceScaleFactor: 1, viewport: { height: 900, width: 1400 } });

// 1 Tafeln vorher/nachher
await shoot(
  page,
  `<h1>Technik-Tafeln: links ${ref}, rechts neu (360 px, Elfenbein)</h1>` +
    METHODS.map((id) => `<div class="row">${cell(before(id, false), 360, `${id} · vorher`)}${cell(now(id, false), 360, `${id} · nachher`)}</div>`).join(""),
  "technik-tafeln-vorher-nachher.png",
);

// 2 Tafeln in den Seitengrößen
await shoot(
  page,
  `<h1>Technik-Tafeln neu bei 590, 420, 300, 150 px</h1>` +
    METHODS.map((id) => `<div class="row">${[590, 420, 300, 150].map((w) => cell(now(id, false), w, `${id} ${w}`)).join("")}</div>`).join(""),
  "technik-tafeln-groessen.png",
);

// 3 Siegel klein, Elfenbein und Weiß
const sizes = [160, 118, 96, 64, 62, 44];
const sealRows = (bg) =>
  `<div class="band" style="background:${bg}">` +
  sizes.map((s) => `<div class="row" style="margin-bottom:6px">${METHODS.map((id) => cell(now(id, true), s, `${id.slice(0, 5)} ${s}`)).join("")}</div>`).join("") +
  `</div>`;
await shoot(page, `<h1>Siegel neu: oben Elfenbein ${IVORY}, unten Weiß</h1>${sealRows(IVORY)}${sealRows(WHITE)}`, "technik-siegel-klein.png", WHITE);

// 4 Siegel vorher/nachher
await shoot(
  page,
  `<h1>Siegel: obere Zeile je Größe ${ref}, untere neu</h1>` +
    [96, 62, 44]
      .map(
        (s) =>
          `<div class="row" style="margin-bottom:4px">${METHODS.map((id) => cell(before(id, true), s, `${id.slice(0, 5)} alt`)).join("")}</div>` +
          `<div class="row">${METHODS.map((id) => cell(now(id, true), s, `${id.slice(0, 5)} neu`)).join("")}</div>`,
      )
      .join(""),
  "technik-siegel-vorher-nachher.png",
);

// 5 einzelne Tafeln groß (Elfenbein und Weiß)
if (args.includes("--gross")) {
  for (const id of METHODS) {
    await shoot(page, `<div class="row">${cell(now(id, false), 720, `${id} 720 Elfenbein`)}</div>`, `technik-${id}-720.png`);
    await shoot(page, `<div class="row">${cell(now(id, false), 720, `${id} 720 Weiß`)}${cell(now(id, true), 280, `${id} Siegel 280`)}</div>`, `technik-${id}-720-weiss.png`, WHITE);
  }
}

await browser.close();
