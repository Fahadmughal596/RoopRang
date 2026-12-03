// Visual + behavioural QA: screenshots per section at the four target viewports,
// horizontal-overflow check, console errors, cumulative layout shift.
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { join, extname, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const out = join(root, process.env.QA_OUT || 'docs/qa');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.webp': 'image/webp', '.avif': 'image/avif' };
const server = createServer(async (req, res) => {
  const p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  const f = join(dist, p.endsWith('/') ? p + 'index.html' : p);
  try { res.writeHead(200, { 'Content-Type': types[extname(f)] ?? 'application/octet-stream' }); res.end(await readFile(f)); }
  catch { res.writeHead(404); res.end(); }
}).listen(4317);
await mkdir(out, { recursive: true });

const viewports = (process.env.QA_VP || '1920x1080,1440x900,1280x800,390x844').split(',').map((v) => v.split('x').map(Number));
const sections = (process.env.QA_SECTIONS || 'top,statement,collections,explore,craft,signature,custom-stitching,inquiry,our-story,closing,footer').split(',');
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
const report = [];
for (const [w, h] of viewports) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: w < 600, hasTouch: w < 600 });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && !/fonts\.g/.test(m.text()) && errors.push(m.text()));
  await page.addInitScript(() => {
    window.__cls = 0;
    new PerformanceObserver((l) => l.getEntries().forEach((e) => { if (!e.hadRecentInput) window.__cls += e.value; })).observe({ type: 'layout-shift', buffered: true });
  });
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
  await page.goto('http://localhost:4317/', { waitUntil: 'load' });
  await page.waitForTimeout(3400);
  await page.screenshot({ path: join(out, `${w}-00-hero.png`) });
  // walk the page slowly so every reveal and scroll-linked effect fires
  const total = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < total; y += Math.round(h * 0.5)) { await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), y); await page.waitForTimeout(90); }
  let i = 1;
  for (const id of sections) {
    const y = await page.evaluate((id) => {
      if (id === 'footer') return document.querySelector('footer').getBoundingClientRect().top + scrollY;
      const el = document.getElementById(id); if (!el) return null;
      return el.getBoundingClientRect().top + scrollY;
    }, id);
    if (y == null) continue;
    const extra = id === 'craft' ? h * 2.2 : id === 'closing' ? h * 1.2 : id === 'statement' ? h * 0.45 : 0;
    await page.evaluate((t) => window.scrollTo({ top: t, behavior: 'instant' }), y + extra);
    await page.waitForTimeout(1900);
    await page.screenshot({ path: join(out, `${w}-${String(i++).padStart(2, '0')}-${id}.png`) });
  }
  const metrics = await page.evaluate(() => ({
    overflowX: document.documentElement.scrollWidth - window.innerWidth,
    wide: [...document.querySelectorAll('body *')].filter((e) => { const r = e.getBoundingClientRect(); return r.right > window.innerWidth + 1 && getComputedStyle(e).position !== 'fixed' && !e.closest('.col-track, .preloader, .overlay, .closing-sticky, .hero-stage-wrap'); }).slice(0, 5).map((e) => e.className),
    height: document.documentElement.scrollHeight, cls: Number(window.__cls.toFixed(4)),
  }));
  report.push({ viewport: `${w}x${h}`, ...metrics, errors });
  await page.close();
}
await browser.close();
server.close();
console.log(JSON.stringify(report, null, 2));
