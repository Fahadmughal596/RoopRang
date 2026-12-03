# Reference Analysis — mahira2.netlify.app

Inspected live on 2 Dec 2026 in a real browser (Claude desktop built-in browser) at 1440 × 900 and 390 × 844. Measurements below come from `getComputedStyle`, `getBoundingClientRect` and the page's live ScrollTrigger registry. Screenshots are in `docs/reference-screens/` (internal comparison only — never shipped).

Rooprang reproduces the **composition, rhythm and motion grammar** below. No Mahira branding, copy, photography or source code is reused.

## Stack observed
- GSAP 3.13 + ScrollTrigger + CustomEase (no Lenis — native scroll).
- Fonts: Playfair Display (display), Cormorant Garamond (italic accents), Montserrat (UI caps), Great Vibes (script sign-off).
- Total height at 1440 × 900: **7 677 px** (≈ 8.5 viewports).

## Section map (1440 × 900)
| # | Section | Top (px) | Height | Background | Notes |
|---|---|---|---|---|---|
| 0 | Preloader | fixed | 100vh | Velvet curtains, wine red | Gold emblem + wordmark, light sweep across mark, curtains part. "Skip intro" button. |
| 1 | Header | fixed | 108 | transparent → solid on scroll | **Split nav**: 3 links left, emblem centred, 3 links right, icons far right (search, account, wishlist, bag). |
| 2 | Hero | 0 | 900 (100vh) | deep green `#0F1D15` | Full-bleed campaign photo; text block left-third: eyebrow caps → 62 px serif H1 (2 lines) → italic line → gold solid CTA + outline CTA. Vertical caps captions at far left/right edges. Two campaigns auto-alternate. |
| 3 | New collections | 900 | 1 589 | dark green with leaf-shadow photo | Centred head ("NEW ARRIVALS" eyebrow, 49 px uppercase serif H2, diamond ornament, italic line). Three **arched-top** cards (≈ 1:1.5) with label/title/sub/"Explore →". Pager `← 01 — 03 →`. Vertical captions on both edges. |
| 4 | Explore | 2 489 | 927 | room photo | Centred H2 + italic line, **two large split panels** side by side, each: H3, short line, outline CTA. Rounded 16 px, clip-path reveal `inset(12% 0 0 0) → inset(0)`. |
| 5 | Signature collection | 3 415 | 950 | `#16240F` | Large portrait left (≈ 40%), three tall cards right with circular arrow buttons, outline CTA centred bottom. |
| 6 | Best sellers | 4 365 | 950 | `#223018` | **Bento grid**: tall left card, two stacked middle cards, tall right card. Each numbered `01`–`04` with hairline rule, serif title, small line, "Shop now" + circle arrow. |
| 7 | Craft seal | 5 315 | 328 | green | Four line-icons in a row divided by hairlines, framed top/bottom by rules with a diamond. Icons draw themselves. |
| 8 | Story | 5 643 | 948 | green | Offset framed portrait left (image revealed left→right `inset(0 100% 0 0) → inset(0)`), text right: eyebrow, serif H2 with italic gold 2nd line, short rule, body, italic line, outline CTA. |
| 9 | Footer | 6 591 | 1 085 | green | Closing statement (ornament, caps statement, vertical hairline, two italic lines) → 5-col grid: brand + script sign-off / Shop / About / Help / newsletter + socials → diamond rule → legal row + circular back-to-top. |

## Typography (1440 px)
| Role | Font | Size | Tracking | Other |
|---|---|---|---|---|
| H1 hero | Playfair Display 400 | 62.6 px | 0.25 px | lh 1.06, ivory `#F0E5C6` |
| H2 section | Playfair Display 500 | 49 px | 1.96 px (0.04em) | uppercase |
| Nav | Montserrat 400 | 10.9 px | 2.19 px (0.2em) | uppercase |
| Eyebrow | Montserrat 500 | 10.4 px | 3.5 px (0.34em) | uppercase, sand `#D6C496` |
| Button | Montserrat 500 | 10.8 px | 2.16 px | uppercase; gold fill w/ dark text or 1 px gold outline |
| Accent | Cormorant Garamond italic | ~20 px | — | used for second lines and taglines |

Sizes scale fluidly with viewport (the values are non-integers → `clamp()`/vw based).

## Motion grammar (from live ScrollTrigger registry + source inspection)
- **Easings** (custom cubic-béziers):
  - `luxOut` = `cubic-bezier(0.16, 0.68, 0.26, 0.94)` → most reveals (14 uses)
  - `luxIO`  = `cubic-bezier(0.62, 0, 0.16, 1)` → panel/slide transitions (11 uses)
  - `drape`  = slow start, long settle → curtain + image rises
  - `power2.out`, `sine.inOut` for parallax/drift.
- **Durations**: text 0.8–1.0 s; images 1.84–2.0 s; full section timelines 1.95–2.65 s; hovers 0.38–0.5 s.
- **Stagger**: 0.07–0.14 s between siblings (lines, cards).
- **Triggers**: entrance timelines start at `top 68–84%`, play once. Each major section also has a **scrubbed** background tween (`scrub: 0.7–0.8`, start `top bottom` → end of section) — the "room breathes" (slow scale 1.08 → 1 and small y drift).
- **No pinned sections** — continuous flowing scroll; depth comes from scrubbed parallax.
- Properties animated: opacity (97×), y (62×), scale (35×), xPercent (25×), clip-path (4×), filter blur (1×).
- Clip reveals: `inset(12% 0 0 0 round 16px) → inset(0 round 16px)` (panels), `inset(0 100% 0 0) → inset(0)` (story image).
- Hero campaigns alternate on a timer only while hero is visible and tab is focused; swipe on touch.
- Craft icons "draw" (SVG stroke).
- Header: transparent over hero, gains solid dark background + shrinks after scroll.

## Interaction patterns
- Header icon buttons with counters (wishlist / bag) → side drawers.
- Mobile drawer navigation (hamburger) with "Back" step-levels and X.
- Keyboard: Esc closes overlays; focus kept in drawers.
- Cards: image zoom (scale ~1.05) on hover, arrow nudges right.
- Wishlist tap gives a small "heart" response.
- Back-to-top circular button in footer.

## Mobile (390 × 844)
- Header becomes: hamburger left · emblem centre · search + bag right.
- Hero stacks; text over image lower half.
- Collection cards become a one-up swipe carousel with pager.
- Explore panels stack vertically; bento grid becomes single column.
- Vertical edge captions hidden; ornaments drift slightly on scroll.

## How Rooprang maps onto it
| Reference | Rooprang |
|---|---|
| Curtain preloader + emblem | Wine-red ground (from the logo's own colour) + logo reveal with light sweep, two panels part. Skippable, ≤ 2.4 s, once per session. |
| Split header | Home · Collections · Festive Wear — **logo** — Custom Stitching · New Arrivals · Our Story |
| Hero campaign | Emerald dress (seated, window) as main campaign, pearl-white as second campaign |
| *(new)* | Editorial statement "Rooted in Tradition. Designed for Today." |
| New collections arches | Festive Wear / Embroidered Suits / Luxury Pret / Custom Stitching with pager |
| Explore split panels | "Two Shades. One Timeless Story." Emerald ⇄ Pearl switcher |
| Signature collection | The Art of Stitching (sticky image + scroll zoom on detail crops) |
| Best-sellers bento | Signature Pieces bento — numbered, no prices or sales claims |
| Craft seal | Folded into Custom Stitching process steps |
| Story | Our Story — "Every Thread Tells a Story." |
| Footer statement | Cinematic closing "More Than a Dress. An Expression of You." → footer |
