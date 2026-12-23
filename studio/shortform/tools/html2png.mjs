// HTML als PNG in doppelter Aufloesung: node tools/html2png.mjs datei.html bild.png [breite] [faktor]
import {createRequire} from 'node:module';
const {chromium} = createRequire('/opt/node22/lib/node_modules/')('playwright');
const [, , html, png, breite = '1520', faktor = '2'] = process.argv;
const b = await chromium.launch(), p = await b.newPage({viewport: {width: Number(breite), height: 1000}, deviceScaleFactor: Number(faktor)});
await p.goto('file://' + html); await p.evaluate(() => document.fonts.ready); await p.screenshot({path: png, fullPage: true}); await b.close();
