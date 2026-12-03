/**
 * Rooprang Motion — core primitives.
 *
 * A small, dependency-free motion engine whose public API mirrors Motion
 * (motion.dev): MotionValue, useScroll, useTransform, useSpring, useInView,
 * presence. Values update outside React's render cycle and are written
 * straight to the DOM (transform / opacity / clip-path / CSS variables only),
 * so scrolling never triggers React re-renders.
 */

export type Subscriber<T> = (v: T) => void;

export class MotionValue<T = number> {
  private current: T;
  private subs = new Set<Subscriber<T>>();
  constructor(initial: T) {
    this.current = initial;
  }
  get(): T {
    return this.current;
  }
  set(v: T): void {
    if (Object.is(v, this.current)) return;
    this.current = v;
    this.subs.forEach((fn) => fn(v));
  }
  on(fn: Subscriber<T>): () => void {
    this.subs.add(fn);
    return () => this.subs.delete(fn);
  }
}

/* ---------------------------------------------------------------- frame loop */

type Job = (time: number) => void;
const once = new Set<Job>();
const loop = new Set<Job>();
let rafId = 0;

function tick(time: number) {
  rafId = 0;
  const jobs = [...once];
  once.clear();
  jobs.forEach((j) => j(time));
  loop.forEach((j) => j(time));
  if (once.size || loop.size) rafId = requestAnimationFrame(tick);
}
function wake() {
  if (!rafId) rafId = requestAnimationFrame(tick);
}
/** Run once on the next animation frame (deduplicated per job reference). */
export function nextFrame(job: Job) {
  once.add(job);
  wake();
}
/** Run every frame until the returned function is called. */
export function everyFrame(job: Job): () => void {
  loop.add(job);
  wake();
  return () => loop.delete(job);
}

/* ------------------------------------------------------- reduced motion flag */

const rmQuery = typeof window !== 'undefined' ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
export const reducedMotion = new MotionValue<boolean>(!!rmQuery?.matches);
rmQuery?.addEventListener('change', (e) => reducedMotion.set(e.matches));

/* --------------------------------------------------------- global scroll/vh */

export const scrollY = new MotionValue(typeof window !== 'undefined' ? window.scrollY : 0);
export const viewportH = new MotionValue(typeof window !== 'undefined' ? window.innerHeight : 800);
/** Bumped whenever layout may have shifted (resize, fonts, images) so cached rects re-measure. */
export const layoutEpoch = new MotionValue(0);

if (typeof window !== 'undefined') {
  const readScroll = () => scrollY.set(window.scrollY);
  window.addEventListener('scroll', () => nextFrame(readScroll), { passive: true });
  const relayout = () => {
    viewportH.set(window.innerHeight);
    layoutEpoch.set(layoutEpoch.get() + 1);
    readScroll();
  };
  let t = 0;
  window.addEventListener('resize', () => {
    clearTimeout(t);
    t = window.setTimeout(() => nextFrame(relayout), 120);
  });
  const ro = new ResizeObserver(() => nextFrame(relayout));
  // observe body height changes (lazy images, fonts, accordions)
  window.addEventListener('DOMContentLoaded', () => ro.observe(document.body));
  if (document.readyState !== 'loading') ro.observe(document.body);
  document.fonts?.ready.then(() => nextFrame(relayout));
}

/* ------------------------------------------------------------- interpolation */

export type Easing = (t: number) => number;

export function cubicBezier(x1: number, y1: number, x2: number, y2: number): Easing {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const sx = (t: number) => ((ax * t + bx) * t + cx) * t;
  const sy = (t: number) => ((ay * t + by) * t + cy) * t;
  const dx = (t: number) => (3 * ax * t + 2 * bx) * t + cx;
  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 6; i++) {
      const err = sx(t) - x;
      const d = dx(t);
      if (Math.abs(err) < 1e-5 || Math.abs(d) < 1e-6) break;
      t -= err / d;
    }
    return sy(Math.min(1, Math.max(0, t)));
  };
}

export const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));

export function interpolate(input: number[], output: number[], opts: { clamp?: boolean; ease?: Easing } = {}) {
  const doClamp = opts.clamp ?? true;
  return (v: number) => {
    if (v <= input[0]) return doClamp ? output[0] : output[0] + ((v - input[0]) / (input[1] - input[0])) * (output[1] - output[0]);
    const last = input.length - 1;
    if (v >= input[last]) return doClamp ? output[last] : output[last - 1] + ((v - input[last - 1]) / (input[last] - input[last - 1])) * (output[last] - output[last - 1]);
    let i = 1;
    while (i < last && v > input[i]) i++;
    let p = (v - input[i - 1]) / (input[i] - input[i - 1]);
    if (opts.ease) p = opts.ease(p);
    return output[i - 1] + p * (output[i] - output[i - 1]);
  };
}
