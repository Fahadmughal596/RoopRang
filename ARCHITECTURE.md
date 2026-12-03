# Architecture

```
rooprang/
├── index.html                  # shell: fonts, hero image preload, `js` class, CSS/JS injected at build
├── src/
│   ├── main.tsx                # React root
│   ├── App.tsx                 # section order (mirrors the reference sequence)
│   ├── data/
│   │   ├── content.ts          # typed loader for /content/*.json + image helpers, nav, alt text
│   │   └── image-manifest.json # generated: intrinsic sizes + available widths per image
│   ├── state/store.ts          # wishlist, inquiry bag, open overlay, toast, preloader-ready (useSyncExternalStore)
│   ├── motion/                 # animation engine (see ANIMATION_SYSTEM.md)
│   │   ├── core.ts             #   MotionValue, rAF loop, scroll/viewport values, bezier, interpolate
│   │   ├── hooks.ts            #   useScroll, useTransform, useSpring, useMotionStyle, useInView, usePresence, useMagnetic
│   │   ├── components.tsx      #   Reveal, SplitText, ScrollWords, Parallax
│   │   └── easing.ts           #   silk / loom / drape / thread
│   ├── components/
│   │   ├── ui/index.tsx        # Picture, Logo, Button, Ornament, SectionHead, EdgeCaption
│   │   └── layout/             # Header, Overlays (menu, search, wishlist, bag, toast), Footer
│   ├── sections/               # Preloader, Hero, Statement, Collections, Explore, Craft,
│   │                           # Signature, CustomStitching, Story, Closing
│   ├── styles/index.css        # Tailwind v4 @theme tokens + component layers + reveal variants
│   └── types/react-shim.d.ts   # temporary React typings (offline build) — delete after installing @types/react
├── content/                    # ALL editable content (JSON) — edited by the /admin panel
├── public/images/              # generated AVIF/WebP variants (served as-is)
├── public/uploads/             # photos uploaded through /admin
├── public/admin/               # Decap CMS admin panel (index.html + config.yml)
├── netlify.toml                # Netlify build, caching headers
├── assets-src/                 # source crops of the supplied photographs + transparent logo
├── scripts/
│   ├── build-lib.mjs           # esbuild bundle + Tailwind compile (candidate scan) + hashed output
│   ├── build.mjs / dev.mjs     # production build / watch + static server
│   ├── optimize-images.mjs     # sharp → AVIF + WebP at 480/800/native, writes image-manifest.json
│   └── qa.mjs                  # Playwright: 4 viewports × 11 sections, overflow, CLS, console errors
└── docs/
    ├── reference-screens/      # reference captures used for analysis (internal, not shipped)
    ├── qa/                     # latest Rooprang screenshots
    └── comparison/             # reference vs Rooprang, side by side
```

## Data flow

- **Content** lives in `content/*.json` (edited through `/admin`); `src/data/content.ts` types it. Images uploaded through the admin are rendered as-is; optimised originals get AVIF/WebP srcsets.
- **Forms** post to Netlify Forms (`src/lib/forms.ts`); hidden form definitions in `index.html` enable detection.
- **Global UI state** (`state/store.ts`) is a ~60-line external store read with `useSyncExternalStore`. Wishlist and bag persist to `localStorage` (failure-tolerant). The bag is an *inquiry* bag: "Send inquiry" pre-fills the stitching form.
- **Motion values** never pass through React state. Scroll → `scrollY` (one passive listener, rAF-throttled) → derived values → `useMotionStyle` writes the DOM. React only re-renders on discrete changes (active craft chapter, hero slide, header scrolled flag).

## Build

`scripts/build-lib.mjs`:
1. **JS** — esbuild bundles `src/main.tsx` (TSX, automatic JSX runtime, ES2022, minified) → `assets/app-<hash>.js`.
2. **CSS** — Tailwind v4's `compile()` API processes `styles/index.css`; utility candidates are collected by scanning `src/**` (stand-in for the Oxide scanner), then esbuild minifies → `assets/app-<hash>.css`.
3. Copies `public/`, injects hashed tags into `index.html`.

Current output: JS ≈ 253 KB min (≈ 80 KB gzip; React DOM is most of it), CSS ≈ 45 KB, images 2.8 MB total across all sizes (a visitor downloads only the widths their screen needs).

## Responsive images

`<Picture>` emits `<source type="image/avif">` and `<source type="image/webp">` with `srcset` widths from the manifest and a per-use `sizes` string, plus intrinsic `width/height` (zero layout shift — measured CLS = 0 at all four viewports). The hero image is preloaded with `fetchpriority="high"`; everything else is `loading="lazy"`.

## Extending

- **New photo**: drop a PNG into `assets-src/`, run `npm run images`, add its key to `ImageKey` + `alts` in `content.ts`.
- **New section**: create `sections/X.tsx`, wrap animated blocks in `<Reveal>` and mark children with `data-anim`; add to `App.tsx` and (optionally) `nav`.
- **Real commerce later**: the store already separates wishlist/bag; swap the inquiry flow for a cart API without touching sections.
