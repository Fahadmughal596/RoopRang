// Shared build pipeline: esbuild (TS/TSX → ESM bundle) + Tailwind v4 compile API (CSS).
import * as esbuild from 'esbuild';
import { compile } from 'tailwindcss';
import { readFileSync, writeFileSync, mkdirSync, rmSync, cpSync, readdirSync, statSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const hash = (s) => createHash('sha256').update(s).digest('hex').slice(0, 10);

function walk(dir, out = []) {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    statSync(p).isDirectory() ? walk(p, out) : out.push(p);
  }
  return out;
}

/** Tailwind v4 without the Oxide scanner: collect candidate tokens from sources ourselves. */
export async function buildCss({ minify = true } = {}) {
  const entry = join(root, 'src/styles/index.css');
  const input = readFileSync(entry, 'utf8');
  const compiler = await compile(input, {
    base: dirname(entry),
    loadStylesheet: async (id, base) => {
      const path = id === 'tailwindcss' ? require.resolve('tailwindcss/index.css') : resolve(base, id);
      return { content: readFileSync(path, 'utf8'), base: dirname(path), path };
    },
  });
  const candidates = new Set();
  for (const f of walk(join(root, 'src')).filter((f) => /\.(tsx?|html)$/.test(f))) {
    for (const t of readFileSync(f, 'utf8').split(/[\s"'`{}()<>=,;]+/)) if (t && t.length < 80) candidates.add(t);
  }
  const css = compiler.build([...candidates]);
  const out = await esbuild.transform(css, { loader: 'css', minify, target: ['chrome111', 'safari16.4', 'firefox115'] });
  return out.code;
}

export async function buildJs({ minify = true } = {}) {
  const r = await esbuild.build({
    entryPoints: [join(root, 'src/main.tsx')],
    bundle: true, write: false, format: 'esm', splitting: false, minify, sourcemap: false,
    target: ['chrome111', 'safari16.4', 'firefox115'], jsx: 'automatic',
    define: { 'process.env.NODE_ENV': minify ? '"production"' : '"development"' },
    legalComments: 'none', logLevel: 'warning',
  });
  return r.outputFiles[0].text;
}

export async function buildSite({ outDir = join(root, 'dist'), minify = true } = {}) {
  const [js, css] = await Promise.all([buildJs({ minify }), buildCss({ minify })]);
  rmSync(outDir, { recursive: true, force: true });
  mkdirSync(join(outDir, 'assets'), { recursive: true });
  cpSync(join(root, 'public'), outDir, { recursive: true });
  const jsName = `assets/app-${hash(js)}.js`, cssName = `assets/app-${hash(css)}.css`;
  writeFileSync(join(outDir, jsName), js);
  writeFileSync(join(outDir, cssName), css);
  const html = readFileSync(join(root, 'index.html'), 'utf8')
    .replace('<!--CSS-->', `<link rel="stylesheet" href="${cssName}" />`)
    .replace('<!--JS-->', `<script type="module" src="${jsName}"></script>`);
  writeFileSync(join(outDir, 'index.html'), html);
  return { js: js.length, css: css.length, jsName, cssName };
}
