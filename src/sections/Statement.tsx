import { useRef } from 'react';
import { Picture, Ornament } from '../components/ui';
import { Reveal, ScrollWords, useMotionStyle, useScroll, useTransform } from '../motion';
import { statement } from '../data/content';

/**
 * Section 4 — Editorial statement. The words light up as you scroll while two
 * photographs travel past the sticky type at different speeds (depth without
 * any image warping).
 */
export function Statement() {
  const section = useRef<HTMLElement | null>(null);
  const left = useRef<HTMLDivElement | null>(null);
  const right = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({ target: section, offset: ['start end', 'end start'] });
  const ly = useTransform(scrollYProgress, [0, 1], [180, -260]);
  const ry = useTransform(scrollYProgress, [0, 1], [320, -120]);
  const lr = useTransform(scrollYProgress, [0, 1], [-2, 1.5]);
  useMotionStyle(left, { y: ly, rotate: lr });
  useMotionStyle(right, { y: ry });

  return (
    <section id="statement" ref={section} className="statement" aria-labelledby="statement-title">
      <div className="statement-sticky">
        <Reveal className="statement-copy">
          <p className="eyebrow" data-anim="fade">{statement.eyebrow}</p>
          <h2 id="statement-title" className="statement-title">
            <ScrollWords lines={[statement.line1, statement.line2]} />
          </h2>
          <Ornament />
          <p className="statement-body" data-anim="rise" style={{ '--i': 4 }}>
            {statement.body}
          </p>
        </Reveal>
      </div>
      <div className="statement-img statement-img-l" ref={left}>
        <div className="frame">
          <Picture src={statement.imageLeft} sizes="(max-width: 900px) 44vw, 22vw" alt={statement.captionLeft} />
        </div>
        <p className="caption">{statement.captionLeft}</p>
      </div>
      <div className="statement-img statement-img-r" ref={right}>
        <div className="frame">
          <Picture src={statement.imageRight} sizes="(max-width: 900px) 44vw, 24vw" alt={statement.captionRight} />
        </div>
        <p className="caption">{statement.captionRight}</p>
      </div>
    </section>
  );
}
