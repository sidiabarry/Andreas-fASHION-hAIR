// Buendelt das Projekt nach out/bundle (public wird verlinkt, nicht kopiert)
import {bundle} from '@remotion/bundler';
import {rmSync} from 'node:fs';
const root = new URL('..', import.meta.url).pathname;
rmSync(`${root}out/bundle`, {recursive: true, force: true}); // entfernt nur die Verknuepfung, nicht public
await bundle({entryPoint: `${root}src/index.ts`, outDir: `${root}out/bundle`, symlinkPublicDir: true, onProgress: () => {}});
console.log('gebuendelt');
process.exit(0);
