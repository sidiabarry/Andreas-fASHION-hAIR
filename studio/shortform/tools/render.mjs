// Rendert ein Reel ohne Ton (vorher tools/bundle.mjs): node tools/render.mjs <reel> [von] [bis]
// Laengere Reels laufen in Abschnitten parallel: zwei Aufrufe mit von/bis, danach tools/master.py
import {renderMedia, selectComposition} from '@remotion/renderer';
import {existsSync, mkdirSync} from 'node:fs';
const [, , id, von, bis] = process.argv;
const exe = existsSync('/opt/pw-browsers/chromium_headless_shell') ? '/opt/pw-browsers/chromium_headless_shell' : undefined;
const serveUrl = new URL('../out/bundle', import.meta.url).pathname, dir = new URL('../out/teile', import.meta.url).pathname;
mkdirSync(dir, {recursive: true});
const o = {browserExecutable: exe, chromiumOptions: {gl: 'swangle'}, logLevel: 'error'};
const composition = await selectComposition({serveUrl, id, ...o});
const a = Number(von ?? 0), b = Math.min(Number(bis ?? composition.durationInFrames - 1), composition.durationInFrames - 1), t = Date.now();
const out = `${dir}/${id}-${String(a).padStart(4, '0')}.mp4`;
let last = 0;
await renderMedia({
  serveUrl, composition, codec: 'h264', outputLocation: out, frameRange: [a, b], muted: true, imageFormat: 'jpeg', jpegQuality: 96, crf: 12, x264Preset: 'veryfast', pixelFormat: 'yuv420p', colorSpace: 'bt709',
  concurrency: Number(process.env.KERNE ?? 2), offthreadVideoThreads: 1, offthreadVideoCacheSizeInBytes: 700 * 1024 * 1024, timeoutInMilliseconds: 90000, ...o,
  onProgress: ({renderedFrames}) => { if (renderedFrames - last >= 40) { last = renderedFrames; console.log(id, a + renderedFrames, `${((Date.now() - t) / 1000 / renderedFrames).toFixed(2)} s/Bild`); } },
});
console.log('fertig', out, b - a + 1, 'Bilder', Math.round((Date.now() - t) / 1000), 's');
process.exit(0);
