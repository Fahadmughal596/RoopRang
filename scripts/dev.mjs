// Dev server: rebuilds on any change in src/ or index.html, serves dist/ on http://localhost:5173
import { watch } from 'node:fs';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { join, extname, resolve, dirname } from 'node:path';
import { buildSite } from './build-lib.mjs';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.webp': 'image/webp', '.avif': 'image/avif', '.json': 'application/json' };
let timer;
const rebuild = () => { clearTimeout(timer); timer = setTimeout(async () => { try { await buildSite({ minify: false }); console.log('↻ rebuilt'); } catch (e) { console.error(e.message); } }, 80); };
await buildSite({ minify: false });
watch(join(root, 'src'), { recursive: true }, rebuild);
watch(join(root, 'index.html'), rebuild);
createServer(async (req, res) => {
  const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  const file = join(dist, path.endsWith('/') ? path + 'index.html' : path);
  try { res.writeHead(200, { 'Content-Type': types[extname(file)] ?? 'application/octet-stream' }); res.end(await readFile(file)); }
  catch { res.writeHead(404); res.end('Not found'); }
}).listen(5173, () => console.log('Rooprang dev server → http://localhost:5173'));
