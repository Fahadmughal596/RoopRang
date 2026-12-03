import { useRef } from 'react';
import { Picture } from '../components/ui';
import { closing } from '../data/content';
import { useMotionStyle, useScroll, useTransform, useSpring } from '../motion';

/**
 * Section 11 — Cinematic closing. While the section is pinned (CSS sticky),
 * the photograph opens from a narrow window to its full frame and the two
 * lines of the statement part around it.
 */
export function Closing() {
  const section = useRef<HTMLElement | null>(null);
  const clip = useRef<HTMLDivElement | null>(null);
  const img = useRef<HTMLDivElement | null>(null);
  const l1 = useRef<HTMLSpanElement | null>(null);
  const l2 = useRef<HTMLSpanElement | null>(null);
  const { scrollYProgress } = useScroll({ target: section, offset: ['start start', 'end end'] });
  const p = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });

  const insetX = useTransform(p, [0, 0.7], [30, 0]);
  const insetY = useTransform(p, [0, 0.7], [16, 0]);
  const radius = useTransform(p, [0, 0.7], [220, 0]);
  const scale = useTransform(p, [0, 1], [1.22, 1]);
  const x1 = useTransform(p, [0, 1], [8, -4]);
  const x2 = useTransform(p, [0, 1], [-8, 4]);
  const o = useTransform(p, [0.05, 0.3], [0, 1]);

  useMotionStyle(clip, {
    '--ix': insetX, '--iy': insetY, '--r': radius,
  });
  useMotionStyle(img, { scale });
  useMotionStyle(l1, { xPercent: x1, opacity: o });
  useMotionStyle(l2, { xPercent: x2, opacity: o });

  return (
    <section id="closing" ref={section} className="closing" aria-labelledby="closing-title">
      <div className="closing-sticky">
        <div className="closing-clip" ref={clip}>
          <div className="closing-img" ref={img}>
            <Picture src={closing.image} sizes="(max-width: 900px) 100vw, 60vw" />
          </div>
        </div>
        <h2 id="closing-title" className="closing-title">
          <span className="closing-l1" ref={l1}>{closing.line1}</span>
          <span className="closing-l2" ref={l2}><em>{closing.line2}</em></span>
        </h2>
      </div>
    </section>
  );
}
