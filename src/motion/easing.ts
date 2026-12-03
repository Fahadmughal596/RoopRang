import { cubicBezier } from './core';

/**
 * Rooprang easing vocabulary. Each curve has an identical CSS custom property
 * in styles/index.css (--ease-*) so JS-driven and CSS-driven motion feel the same.
 */
export const ease = {
  /** silk — long, soft deceleration. Text and image reveals. (ref: luxOut) */
  silk: cubicBezier(0.16, 0.68, 0.26, 0.94),
  /** loom — symmetric, decisive in-out. Panels, slides, colour switches. (ref: luxIO) */
  loom: cubicBezier(0.62, 0, 0.16, 1),
  /** drape — slow lift then a long settle. Preloader + hero image. */
  drape: cubicBezier(0.45, 0.02, 0.12, 1),
  /** thread — gentle out for hovers. */
  thread: cubicBezier(0.22, 1, 0.36, 1),
  linear: (t: number) => t,
};

export const duration = {
  hover: 450,
  text: 900,
  image: 1800,
  panel: 1100,
  stagger: 90,
};
