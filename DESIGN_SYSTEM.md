# Rooprang Design System

Tokens live in `src/styles/index.css` inside Tailwind v4's `@theme` block, so each is both a CSS variable (`var(--color-emerald)`) and a Tailwind utility (`bg-emerald`, `font-display`, `ease-silk`).

## Colour

| Token | Hex | Use |
|---|---|---|
| `emerald` | `#12372A` | Lead brand colour — Explore, Story |
| `emerald-deep` | `#0E2B21` | Statement, Signature |
| `emerald-night` | `#0A1F18` | Hero, Collections, Closing, Footer, header when scrolled |
| `ivory` | `#F8F5EE` | Text on dark; Craft chapter ground; drawers |
| `paper` | `#F3EEE4` | Custom Stitching ground |
| `gold` | `#B99B64` | Antique gold — hairlines, solid CTA, counters |
| `gold-soft` | `#D8C08E` | Gold *text* on dark grounds (AA contrast) |
| `gold-ink` | `#7E6438` | Gold *text* on light grounds (AA contrast) |
| `sand` | `#D6C5B2` | Italic accents, captions on dark |
| `ink` | `#191919` | Soft black — text on light |
| `wine` | `#3A0711` | The logo's own ground; preloader only |
| `pearl-room` | `#2B2621` | Hero ground while the Pearl campaign shows |

Rules: one accent (gold) per view; gold never used as a large fill except the solid CTA; no gradients except functional legibility scrims over photographs; no glass, no neon.

## Type

| Role | Family | Size | Notes |
|---|---|---|---|
| Hero H1 | Bodoni Moda 400 | `clamp(2.5rem, 3.9vw + .4rem, 5.2rem)` (62 px @1440) | lh 1.04; second line italic gold-soft |
| Section H2 | Bodoni Moda 400 | `clamp(2rem, 3vw + .45rem, 4rem)` (50 px @1440) | Title case, balanced wrap |
| H3 | Bodoni Moda 400 | `clamp(1.35rem, 1vw + .85rem, 1.9rem)` | |
| Accent | Cormorant Garamond italic | `clamp(1.15rem, .55vw + .95rem, 1.5rem)` | Taglines, numbering |
| Eyebrow / nav / buttons | Jost 400–500 | 0.66–0.7 rem | Uppercase, 0.2–0.34 em tracking |
| Body | Jost 300 | `clamp(.97rem, .2vw + .9rem, 1.07rem)` | lh 1.65, ≤ 70 ch |
| Urdu | Noto Nastaliq Urdu | 1.15–2 rem | `lang="ur" dir="rtl"`, lh 2.1 |

Bodoni Moda was chosen because its high-contrast capitals echo the "ROOP RANG" wordmark in the logo.

## Space & layout

- Gutter: `--gutter: clamp(20px, 6vw, 112px)`; content max 1320–1360 px.
- Section padding: `clamp(100px, 11vw, 170px)` top/bottom.
- Breakpoints: 600 (phone), 700 (carousel), 900 (layout stack), 1100 (edge captions, footer), 1180 (split nav ↔ menu).
- Radius: 2 px on photos; arches (`999px 999px 2px 2px`) for collection cards only; circles for icon buttons. No rounded cards.

## Components

| Component | File | Notes |
|---|---|---|
| `Picture` | `components/ui` | AVIF→WebP `<picture>`, intrinsic size, lazy/eager, `object-fit` |
| `Logo` | `components/ui` | Official lockup as a CSS mask, coloured by `currentColor` (ivory on dark) |
| `Button` | `components/ui` | `solid` / `outline`; gold sweep fill on hover; magnetic on fine pointers |
| `Ornament` | `components/ui` | Hairline–lozenge–hairline; draws itself on reveal |
| `SectionHead` | `components/ui` | Eyebrow → masked title → ornament → italic line |
| `EdgeCaption` | `components/ui` | Vertical caps at section edges (≥ 1100 px) |
| Drawers, menu, search, toast | `components/layout/Overlays` | Focus-trapped, Esc to close, scroll lock |

## Accessibility

- Skip link, landmarks, one `h1`, labelled sections, `aria-current` on the active nav link.
- All controls ≥ 44 px, visible `:focus-visible` ring in gold.
- Overlays trap focus and restore it on close; Esc closes.
- Carousel: keyboard arrows, buttons, live counter.
- Form: real labels, inline errors tied with `aria-describedby`, first invalid field focused.
- `prefers-reduced-motion`: preloader skipped, reveals shown instantly, no parallax/springs, no auto-advancing hero.
