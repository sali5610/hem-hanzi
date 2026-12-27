// Bundle the exact npm-locked upstream browser distribution for offline use.
// No CDN or additional runtime network request is used by the scheduler.
import { readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
const require = createRequire(import.meta.url);
const root = dirname(dirname(require.resolve('ts-fsrs')));
const info = JSON.parse(await readFile(join(root,'package.json'),'utf8'));
if(info.version !== '5.4.1') throw Error('Unexpected ts-fsrs version: '+info.version);
const license = await readFile(join(root,'LICENSE'),'utf8');
const bundle = await readFile(join(root,'dist','index.umd.js'),'utf8');
await writeFile(new URL('../public/fsrs-vendor.js',import.meta.url),'/* ts-fsrs@5.4.1, MIT. See fsrs-vendor.LICENSE.txt */\n'+bundle.replace(/\/\/# sourceMappingURL=.*$/m,''));
await writeFile(new URL('../public/fsrs-vendor.LICENSE.txt',import.meta.url),license);

// Shell manifest includes the actual pinned vendor bundle, after it is generated.
await import('./prepare-pwa-shell.mjs').then(m=>m.preparePwaShell(new URL('../public/',import.meta.url),{standaloneOfflineNavigation:process.argv.includes('--standalone-offline-navigation')}));
