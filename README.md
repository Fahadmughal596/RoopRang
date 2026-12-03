# ROOPRANG — Premium Animated Fashion Website

Editorial, highly animated single-page website for **Rooprang**, a Pakistani women's clothing, embroidered festive wear and custom stitching house. Built from the brand's own logo and photographs; layout rhythm and motion grammar studied from the reference site (see `REFERENCE_ANALYSIS.md`).

## Quick start

```bash
npm install          # React, react-icons, esbuild, Tailwind v4, TypeScript, Playwright, sharp
npm run dev          # http://localhost:5173 — rebuilds on save
npm run build        # production build → dist/
npm run typecheck    # strict TypeScript
npm run qa           # Playwright screenshots at 1920/1440/1280/390 + overflow/CLS/console checks → docs/qa/
npm run images       # regenerate AVIF/WebP variants from assets-src/
```

`dist/` is a static site: upload it to Netlify, Vercel, Cloudflare Pages or any host. All asset paths are relative, so it also works from a sub-folder.

## Admin panel & backend

- **Admin panel:** `https://<your-site>/admin`. Edit products, every section's text and photos, WhatsApp, phone, email and social links without touching code (Decap CMS + Netlify Identity).
- **Backend:** content is saved to GitHub, Netlify rebuilds automatically, and stitching inquiries and newsletter sign-ups are stored by **Netlify Forms** (email notifications available).
- **Setup steps (Roman Urdu + English): see `ADMIN_GUIDE.md`.**
- All content lives in `content/*.json`. Empty contact fields simply hide their features — nothing is faked.

## What's in the page (12 sections)

1. **Preloader** — official logo on its native wine ground, light sweep through the mark, panels part. ≤ 2.9 s first visit, 1.1 s on return, skippable, off for reduced motion.
2. **Split navigation** — Home · Collections · Festive Wear | logo | Custom Stitching · New Arrivals · Our Story; search, wishlist, inquiry bag. Full-screen menu on tablet/mobile.
3. **Hero** — Emerald campaign, alternating with Pearl; masked headline, magnetic CTAs, scroll-out parallax.
4. **Editorial statement** — "Rooted in Tradition. Designed for Today." lights word-by-word with scroll; photographs travel past at two speeds.
5. **New Collections** — arched cards on a native scroll-snap carousel (drag, swipe, arrow keys, numbered pager).
6. **Explore** — "Two Shades. One Timeless Story." Emerald ⇄ Pearl switcher with synchronised clip-path wipes and ground change.
7. **The Art of Stitching** — sticky photograph that zooms to the neckline, motifs, borders and dupatta as each chapter scrolls in.
8. **Signature Pieces** — numbered bento; save to wishlist / add to inquiry. No prices, ratings or sales claims.
9. **Custom Stitching** — four-step process (self-drawing icons) + validated inquiry form.
10. **Our Story** — framed portrait revealed left→right, Urdu tagline from the logo.
11. **Cinematic closing** — the photograph opens from a window to full bleed while the statement parts around it.
12. **Footer** — closing lines, link columns, newsletter, back-to-top.

## Assets

- `assets-src/` — straight crops of the supplied photographs (collage panels separated; four embroidery close-ups). No pixels are generated, retouched, recoloured or stretched.
- `assets-src/logo-white.png` — the official logo with only its maroon background removed (luminance → alpha). Shape, proportions and lettering are untouched.
- `public/images/` — AVIF + WebP at 480 / 800 / native widths. Images always render with `object-fit`, never distorted.

## Environment notes (honest list)

This project was produced in an offline workspace — package installs were blocked. Consequences:

| Requested | What was used instead | Why |
|---|---|---|
| **Motion.dev** | `src/motion/` — an in-house engine with Motion's API shape (`useScroll`, `useTransform`, `useSpring`, `useInView`, presence, variants-via-`data-anim`) | Motion could not be installed. See `ANIMATION_SYSTEM.md` for the migration path. |
| **Vite** | esbuild (the engine Vite uses) + a 40-line dev server | Vite not installable. Project layout is Vite-compatible (`index.html`, `src/main.tsx`). |
| **Lucide icons** | `react-icons/lu` — the Lucide set | `lucide-react` not installable; same icons. |
| **Lenis** | Native scrolling | The reference itself uses native scroll; not needed. |
| **@types/react** | `src/types/react-shim.d.ts` | Delete it after `npm i -D @types/react @types/react-dom`. |
| Google Fonts in local screenshots | System fallbacks | Workspace had no internet; fonts load normally in a browser. |
| Higgsfield, Magic UI, Watermelon UI, UI UX Pro Max, ECC, Superpowers, Vercel Agent Skills | Not available in this session | Equivalent judgement applied by hand; no AI-generated imagery used. |
| Playwright | ✅ used — screenshots, overflow/CLS checks and interaction tests at all four viewports | |
| Browser automation | ✅ used — the reference site was inspected live (DOM, computed styles, ScrollTrigger registry) | |

Docs: `REFERENCE_ANALYSIS.md` · `DESIGN_SYSTEM.md` · `ANIMATION_SYSTEM.md` · `ARCHITECTURE.md`
