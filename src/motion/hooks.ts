import { useEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';
import {
  MotionValue, everyFrame, nextFrame, interpolate, reducedMotion,
  scrollY, viewportH, layoutEpoch, type Easing,
} from './core';

/* ------------------------------------------------------------ useMotionValue */

export function useMotionValue<T>(initial: T): MotionValue<T> {
  const ref = useRef<MotionValue<T> | null>(null);
  if (!ref.current) ref.current = new MotionValue(initial);
  return ref.current;
}

/* ----------------------------------------------------------------- useScroll */

type Edge = 'start' | 'center' | 'end' | number;
type OffsetPair = `${string} ${string}`;
const edge = (e: string): number => (e === 'start' ? 0 : e === 'center' ? 0.5 : e === 'end' ? 1 : parseFloat(e));
const parsePair = (p: OffsetPair): [number, number] => {
  const [a, b] = p.split(' ');
  return [edge(a as Edge & string), edge(b as Edge & string)];
};

/**
 * Motion-compatible useScroll. With a target, scrollYProgress runs 0→1 between
 * the two offsets, each written "<target edge> <viewport edge>" — e.g. the
 * default ['start end', 'end start'] runs from the target's top touching the
 * viewport bottom until its bottom leaves the viewport top.
 */
export function useScroll(opts: { target?: RefObject<HTMLElement | null>; offset?: [OffsetPair, OffsetPair] } = {}) {
  const progress = useMotionValue(0);
  const { target, offset = ['start end', 'end start'] } = opts;
  const key = offset.join('|');

  useEffect(() => {
    let top = 0, height = 0;
    const [[t0, v0], [t1, v1]] = offset.map(parsePair);
    const measure = () => {
      const el = target?.current;
      if (el) {
        const r = el.getBoundingClientRect();
        top = r.top + window.scrollY;
        height = r.height;
      } else {
        top = 0;
        height = document.documentElement.scrollHeight;
      }
      update();
    };
    const update = () => {
      const vh = viewportH.get();
      if (!target) {
        const max = height - vh;
        progress.set(max > 0 ? Math.min(1, Math.max(0, scrollY.get() / max)) : 0);
        return;
      }
      const start = top + height * t0 - vh * v0;
      const end = top + height * t1 - vh * v1;
      const p = end === start ? 0 : (scrollY.get() - start) / (end - start);
      progress.set(Math.min(1, Math.max(0, p)));
    };
    measure();
    const offs = [scrollY.on(update), layoutEpoch.on(measure)];
    return () => offs.forEach((o) => o());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target, key]);

  return { scrollY, scrollYProgress: progress };
}

/* -------------------------------------------------------------- useTransform */

export function useTransform(
  source: MotionValue<number>,
  input: number[] | ((v: number) => number),
  output?: number[],
  opts?: { clamp?: boolean; ease?: Easing },
): MotionValue<number> {
  const fn = typeof input === 'function' ? input : interpolate(input, output!, opts);
  const fnRef = useRef(fn);
  fnRef.current = fn;
  const out = useMotionValue(fn(source.get()));
  useEffect(() => {
    out.set(fnRef.current(source.get()));
    return source.on((v) => out.set(fnRef.current(v)));
  }, [source, out]);
  return out;
}

/* ----------------------------------------------------------------- useSpring */

export type SpringOptions = { stiffness?: number; damping?: number; mass?: number; restDelta?: number };

/** Physically-based follower: the returned value springs toward `source`. */
export function useSpring(source: MotionValue<number> | number, opts: SpringOptions = {}): MotionValue<number> {
  const { stiffness = 110, damping = 22, mass = 1, restDelta = 0.0005 } = opts;
  const initial = typeof source === 'number' ? source : source.get();
  const out = useMotionValue(initial);
  const state = useRef({ target: initial, velocity: 0, stop: null as null | (() => void), last: 0 });

  useEffect(() => {
    const s = state.current;
    const step = (time: number) => {
      const dt = Math.min(0.064, s.last ? (time - s.last) / 1000 : 1 / 60);
      s.last = time;
      const x = out.get();
      const force = -stiffness * (x - s.target) - damping * s.velocity;
      s.velocity += (force / mass) * dt;
      const nx = x + s.velocity * dt;
      if (Math.abs(s.velocity) < restDelta * 10 && Math.abs(nx - s.target) < restDelta) {
        out.set(s.target);
        s.velocity = 0;
        s.stop?.();
        s.stop = null;
        s.last = 0;
        return;
      }
      out.set(nx);
    };
    const go = (target: number) => {
      s.target = target;
      if (reducedMotion.get()) {
        out.set(target);
        return;
      }
      if (!s.stop) s.stop = everyFrame(step);
    };
    if (typeof source === 'number') {
      go(source);
      return;
    }
    go(source.get());
    const off = source.on(go);
    return () => {
      off();
      s.stop?.();
      s.stop = null;
    };
  }, [source, out, stiffness, damping, mass, restDelta]);

  return out;
}

/* ------------------------------------------------------------ useMotionStyle */

type StyleInput = MotionValue<number> | MotionValue<string> | number | string;
export type MotionStyle = {
  x?: StyleInput; y?: StyleInput; xPercent?: StyleInput; yPercent?: StyleInput;
  scale?: StyleInput; rotate?: StyleInput; opacity?: StyleInput; clipPath?: StyleInput;
  [cssVar: `--${string}`]: StyleInput;
};

const read = (v: StyleInput | undefined) => (v instanceof MotionValue ? v.get() : v);

/**
 * Binds motion values to an element's style without React renders.
 * Only compositor-friendly properties are supported on purpose.
 */
export function useMotionStyle(ref: RefObject<HTMLElement | null>, style: MotionStyle) {
  const styleRef = useRef(style);
  styleRef.current = style;
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const render = () => {
      const s = styleRef.current;
      const parts: string[] = [];
      const x = read(s.x), y = read(s.y), xp = read(s.xPercent), yp = read(s.yPercent);
      if (x !== undefined || y !== undefined) parts.push(`translate3d(${x ?? 0}px, ${y ?? 0}px, 0)`);
      if (xp !== undefined || yp !== undefined) parts.push(`translate(${xp ?? 0}%, ${yp ?? 0}%)`);
      const sc = read(s.scale);
      if (sc !== undefined) parts.push(`scale(${sc})`);
      const r = read(s.rotate);
      if (r !== undefined) parts.push(`rotate(${r}deg)`);
      // reduced motion: keep layout-meaningful values (opacity, clip, vars) but drop movement
      if (parts.length) el.style.transform = reducedMotion.get() ? '' : parts.join(' ');
      const o = read(s.opacity);
      if (o !== undefined) el.style.opacity = String(o);
      const c = read(s.clipPath);
      if (c !== undefined) el.style.clipPath = String(c);
      for (const k of Object.keys(s)) if (k.startsWith('--')) el.style.setProperty(k, String(read(s[k as `--${string}`])));
    };
    const schedule = () => nextFrame(render);
    render();
    const offs = Object.values(styleRef.current)
      .filter((v): v is MotionValue<number> => v instanceof MotionValue)
      .map((mv) => mv.on(schedule));
    return () => offs.forEach((o) => o());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ref, ...Object.values(style)]);
}

/* ----------------------------------------------------------------- useInView */

export function useInView(
  ref: RefObject<Element | null>,
  opts: { once?: boolean; amount?: number; margin?: string } = {},
): boolean {
  const { once = true, amount = 0.2, margin = '0px 0px -8% 0px' } = opts;
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          if (once) io.disconnect();
        } else if (!once) setInView(false);
      },
      { threshold: amount, rootMargin: margin },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, once, amount, margin]);
  return inView;
}

/* ---------------------------------------------------------- useReducedMotion */

export function useReducedMotion(): boolean {
  const [rm, setRm] = useState(reducedMotion.get());
  useEffect(() => reducedMotion.on(setRm), []);
  return rm;
}

/* --------------------------------------------------------------- usePresence */

export type PresenceState = 'entering' | 'open' | 'exiting' | 'closed';

/**
 * AnimatePresence equivalent for a single element: keeps it mounted through
 * its exit transition. Render when `mounted`, style by `state`.
 */
export function usePresence(open: boolean, exitMs = 600) {
  const [state, setState] = useState<PresenceState>(open ? 'open' : 'closed');
  useEffect(() => {
    if (open) {
      setState('entering');
      // two frames so the 'entering' styles paint before transitioning to 'open'
      const id = requestAnimationFrame(() => requestAnimationFrame(() => setState('open')));
      return () => cancelAnimationFrame(id);
    }
    setState((s) => (s === 'closed' ? 'closed' : 'exiting'));
    const t = window.setTimeout(() => setState('closed'), reducedMotion.get() ? 0 : exitMs);
    return () => clearTimeout(t);
  }, [open, exitMs]);
  return { mounted: state !== 'closed', state };
}

/* --------------------------------------------------------------- useMagnetic */

/** Refined magnetic pull for buttons (pointer: fine only). */
export function useMagnetic(ref: RefObject<HTMLElement | null>, strength = 0.22) {
  const tx = useMotionValue(0);
  const ty = useMotionValue(0);
  const x = useSpring(tx, { stiffness: 170, damping: 16 });
  const y = useSpring(ty, { stiffness: 170, damping: 16 });
  useMotionStyle(ref, { x, y });
  useEffect(() => {
    const el = ref.current;
    if (!el || !window.matchMedia('(pointer: fine)').matches) return;
    const move = (e: PointerEvent) => {
      if (reducedMotion.get()) return;
      const r = el.getBoundingClientRect();
      tx.set((e.clientX - (r.left + r.width / 2)) * strength);
      ty.set((e.clientY - (r.top + r.height / 2)) * strength);
    };
    const leave = () => {
      tx.set(0);
      ty.set(0);
    };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    return () => {
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerleave', leave);
    };
  }, [ref, strength, tx, ty]);
}
