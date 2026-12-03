export { MotionValue, cubicBezier, interpolate, clamp, nextFrame, everyFrame, scrollY, viewportH, reducedMotion } from './core';
export { ease, duration } from './easing';
export {
  useMotionValue, useScroll, useTransform, useSpring, useMotionStyle,
  useInView, useReducedMotion, usePresence, useMagnetic,
} from './hooks';
export type { PresenceState, MotionStyle, SpringOptions } from './hooks';
export { Reveal, SplitText, ScrollWords, Parallax } from './components';
