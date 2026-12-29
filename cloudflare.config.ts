import {defineConfig, exports} from 'cf/config';
import * as entrypoint from './servidor/index.js' with {type: 'cf-worker'};

// Lo que se aloja en Cloudflare: la web y, en /api, las salas del modo en línea.
// Es TypeScript porque la herramienta solo admite este nombre de archivo
export default defineConfig({
  worker: {
    name: 'gafe',
    compatibilityDate: '2026-12-01',
    entrypoint,
    assets: {runWorkerFirst: ['/api/*']},
    exports: {SalaDurable: exports.durableObject({storage: 'sqlite'})},
  },
});
