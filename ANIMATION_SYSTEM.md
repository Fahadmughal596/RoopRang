# Rooprang Animation System

Motion follows the grammar measured on the reference (see `REFERENCE_ANALYSIS.md`): entrance timelines that play once at ~70–85 % viewport, slow scrubbed depth on photographs, custom easing, and no gimmicks.

## Engine: `src/motion/`

Motion.dev could not be installed in the offline build workspace, so `src/motion` implements the same mental model with zero dependencies (≈ 6 KB):

| Motion.dev | Rooprang equivalent | Notes |
|---|---|---|
| `MotionValue` | `MotionValue` | `get / set / on`; updates bypass React renders |
| `useScroll({ target, offset })` | same signature | Offsets `"<target edge> <viewport edge>"`, e.g. `['start end','end start']`; rects cached, re-measured on resize / body ResizeObserver / font load |
| `useTransform(v, input, output)` / `(v, fn)` | same | Piecewise-linear, clamped, optional easing |
| `useSpring(v, { stiffness, damping, mass })` | same | Semi-implicit Euler integrator on a shared rAF loop; sleeps when at rest |
| `useInView(ref, { once, amount, margin })` | same | IntersectionObserver |
| `AnimatePresence` | `usePresence(open, exitMs)` | `entering → open → exiting → closed` keeps overlays mounted through exit |
| `style={{ x, y, scale }}` on `motion.div` | `useMotionStyle(ref, { x, y, xPercent, yPercent, scale, rotate, opacity, clipPath, '--var' })` | Writes transform/opacity/clip-path/CSS vars directly, batched per frame |
| variants + `staggerChildren` | `<Reveal>` + `data-anim` + `--i` | CSS transitions, compositor-only |
| `useReducedMotion` | same | |
| — | `useMagnetic(ref, strength)` | Spring-follow on fine pointers |
| — | `<SplitText>`, `<ScrollWords>`, `<Parallax>` | Masked word rise, scroll-linked word lighting, scrubbed depth |

**Migrating to Motion.dev later** (`npm i motion`): the hooks map 1:1 (`import { useScroll, useTransform, useSpring, useInView } from 'motion/react'`); replace `useMotionStyle(ref, {...})` with `<motion.div style={{...}}>`, and `usePresence` with `<AnimatePresence>`. `<Reveal>`'s CSS variants can stay — they are cheaper than JS variants.

## Easing vocabulary (`easing.ts` ↔ CSS `--ease-*`)

| Name | Curve | Measured on reference as | Used for |
|---|---|---|---|
| `silk` | `cubic-bezier(.16,.68,.26,.94)` | `luxOut` | Text + image reveals |
| `loom` | `cubic-bezier(.62,0,.16,1)` | `luxIO` | Panels, slides, wipes, drawers |
| `drape` | `cubic-bezier(.45,.02,.12,1)` | `drape` | Preloader rise, clip reveals, image settle |
| `thread` | `cubic-bezier(.22,1,.36,1)` | `power2.out` | Hovers, arrows, magnetic |

## Durations & stagger

| Kind | Duration | Stagger |
|---|---|---|
| Hover | 0.4–0.55 s | — |
| Text rise | 0.95 s | 85 ms (`--stagger`) |
| Masked word rise | 1.05 s | 70 ms per word |
| Image clip reveal | 1.8 s + inner scale 1.18 → 1 over 2.2 s | per card |
| Panel / slide wipe | 1.25–1.3 s | — |
| Drawer / menu | 0.8–0.9 s | items 60–70 ms |

## Variants (`data-anim`)

| Value | From → to |
|---|---|
| `fade` | opacity 0 → 1 |
| `rise` | opacity 0, translateY 42 px → rest |
| `clip-up` | `inset(100% 0 0 0)` → `inset(0)` (+ inner image 1.18 → 1) |
| `clip-down` | `inset(0 0 100% 0)` → `inset(0)` |
| `clip-left` | `inset(0 100% 0 0)` → `inset(0)` — left-to-right reveal |
| `line` | ornament hairlines scaleX 0 → 1, lozenge rotates in |

## Section choreography

| Section | Time-based | Scroll-linked |
|---|---|---|
| Preloader | Logo clip-rises 1.15 s → light sweep 1.25 s (starts 0.55 s) → mark settles at 1.75 s → panels part 1.05 s at 1.9 s | — |
| Header | Fades/drops in after preloader, links stagger 60 ms | Solid ground after 40 px; hides on scroll-down past the hero, returns on scroll-up |
| Hero | Stage wipes in L→R 1.7 s; headline words rise; campaigns alternate every 7 s with a 1.3 s wipe (only while visible + tab focused; paused on hover/focus; swipe on touch) | Copy lifts −140 px and fades; photo drifts 10 % and scales 1 → 1.07 (spring-smoothed) |
| Statement | Eyebrow/body rise | Words light from 16 % → 100 % opacity in reading order; two photos travel at different speeds (+180 → −260 px / +320 → −120 px) |
| Collections | Cards rise + arch images clip up, staggered | Native horizontal scroll-snap; pager progress bar follows scroll |
| Explore | Panels clip up/down; on shade change all layers wipe (1.25 s) with the ground | Panels: 4–6 % parallax + 1.1 → 1 scale |
| Art of Stitching | Chapter text rises | Sticky photo springs (stiffness 60, damping 18) to each detail's focus point — scale + translate only, clamped so the frame never shows an edge |
| Signature | Tiles rise + images clip up, 1.2-step stagger | — |
| Custom Stitching | Icons draw (stroke-dashoffset 1 → 0, 1.8 s drape) | Image parallax |
| Story | Frame fades, portrait reveals L→R | Small portrait drifts ±90 px |
| Closing | — | Clip opens from `inset(16% 30% round 220px)` to full bleed by 70 % progress; image 1.22 → 1; lines part ±8 % and fade in |

## Performance rules

- Only `transform`, `opacity`, `clip-path` and CSS variables are animated; no layout properties.
- One shared rAF loop; scroll read once per frame; springs sleep at rest.
- Rects measured on resize, not per frame (except the four craft chapters).
- `will-change` only on elements that move continuously.
- Hero auto-advance pauses off-screen and in background tabs.

## Reduced motion

`prefers-reduced-motion: reduce` → preloader skipped, all reveals rendered in their final state, transitions ≈ 0, scroll-linked transforms dropped (opacity/clip kept so content stays readable), springs jump to target, hero does not auto-advance.
