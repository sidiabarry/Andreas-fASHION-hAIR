// Standbilder zur Pruefung (vorher tools/bundle.mjs): node tools/shots.mjs <reel> <ordner> f1 f2 ...
import {renderStill, selectComposition, openBrowser} from '@remotion/renderer';
import {existsSync, mkdirSync} from 'node:fs';
const [, , id, dir, ...fr] = process.argv;
mkdirSync(dir, {recursive: true});
const exe = existsSync('/opt/pw-browsers/chromium_headless_shell') ? '/opt/pw-browsers/chromium_headless_shell' : undefined;
const serveUrl = new URL('../out/bundle', import.meta.url).pathname;
const o = {browserExecutable: exe, chromiumOptions: {gl: 'swangle'}, offthreadVideoThreads: 1, logLevel: 'error'};
const puppeteerInstance = await openBrowser('chrome', o);
const composition = await selectComposition({serveUrl, id, puppeteerInstance, ...o});
const scale = Number(process.env.SCALE ?? 0.4), t = Date.now();
for (const f of fr.map(Number)) await renderStill({serveUrl, composition, frame: f, output: `${dir}/${id}-${String(f).padStart(4, '0')}.jpg`, imageFormat: 'jpeg', jpegQuality: 90, scale, puppeteerInstance, ...o});
console.log(id, fr.length, 'Bilder', Date.now() - t, 'ms');
process.exit(0);
