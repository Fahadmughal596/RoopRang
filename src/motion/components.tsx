import { Fragment, useRef } from 'react';
import type { CSSProperties, ElementType, ReactNode } from 'react';
import { useInView, useMotionStyle, useScroll, useTransform } from './hooks';

/**
 * <Reveal> — variant-driven entrance. Adds `is-in` once the element enters the
 * viewport; children opt in with `data-anim="rise|fade|clip-up|clip-left|scale|line"`
 * and stagger via the `--i` custom property. All keyframes live in CSS so they
 * run on the compositor and honour prefers-reduced-motion in one place.
 */
export function Reveal({
  as: Tag = 'div', className = '', children, amount = 0.2, delay = 0, style, id, ...rest
}: {
  as?: ElementType; className?: string; children?: ReactNode; amount?: number; delay?: number;
  style?: CSSProperties; id?: string; [k: string]: any;
}) {
  const ref = useRef<HTMLElement | null>(null);
  const inView = useInView(ref, { amount });
  return (
    <Tag
      ref={ref}
      id={id}
      className={`reveal ${inView ? 'is-in' : ''} ${className}`}
      style={{ ...style, '--d': `${delay}ms` }}
      {...rest}
    >
      {children}
    </Tag>
  );
}

/**
 * <SplitText> — masked word-by-word rise. Must sit inside a <Reveal> (or any
 * ancestor that gains `is-in`). `start` offsets the stagger index so several
 * lines can chain.
 */
export function SplitText({ text, start = 0, className = '' }: { text: string; start?: number; className?: string }) {
  const words = text.split(' ');
  return (
    <span className={`split ${className}`} aria-label={text} role="text">
      {words.map((w, i) => (
        <Fragment key={i}>
          <span className="split-w" aria-hidden="true">
            <span className="split-i" style={{ '--i': start + i }}>
              {w}
            </span>
          </span>
          {i < words.length - 1 ? ' ' : ''}
        </Fragment>
      ))}
    </span>
  );
}

/**
 * <ScrollWords> — each word brightens as the passage scrolls through the
 * viewport (scroll-linked, not time-based).
 */
export function ScrollWords({ lines, className = '' }: { lines: string[]; className?: string }) {
  const ref = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 85%', 'end 45%'] });
  const total = lines.reduce((n, l) => n + l.split(' ').length, 0);
  const p = useTransform(scrollYProgress, [0, 1], [0, total]);
  useMotionStyle(ref, { '--p': p });
  let k = 0;
  return (
    <span ref={ref} className={`scroll-words ${className}`} aria-label={lines.join(' ')} role="text">
      {lines.map((line, li) => (
        <span className="sw-line" key={li} aria-hidden="true">
          {line.split(' ').map((w, wi) => (
            <span className="sw-word" key={wi} style={{ '--k': k++ }}>
              {w}{' '}
            </span>
          ))}
        </span>
      ))}
    </span>
  );
}

/**
 * <Parallax> — moves its child along Y while the wrapper crosses the viewport.
 * `distance` is in % of the child's own height (yPercent).
 */
export function Parallax({
  children, distance = 10, scaleFrom, scaleTo, className = '',
}: { children: ReactNode; distance?: number; scaleFrom?: number; scaleTo?: number; className?: string }) {
  const wrap = useRef<HTMLDivElement | null>(null);
  const inner = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({ target: wrap });
  const yPercent = useTransform(scrollYProgress, [0, 1], [-distance, distance]);
  const scale = useTransform(scrollYProgress, [0, 1], [scaleFrom ?? 1, scaleTo ?? 1]);
  useMotionStyle(inner, scaleFrom ? { yPercent, scale } : { yPercent });
  return (
    <div ref={wrap} className={`parallax ${className}`}>
      <div ref={inner} className="parallax-inner">
        {children}
      </div>
    </div>
  );
}
