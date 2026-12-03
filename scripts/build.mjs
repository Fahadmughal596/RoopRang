import { buildSite } from './build-lib.mjs';
const t = Date.now();
const r = await buildSite();
console.log(`✓ built dist/ in ${Date.now() - t}ms — ${r.jsName} ${(r.js / 1024).toFixed(1)} KB · ${r.cssName} ${(r.css / 1024).toFixed(1)} KB`);
