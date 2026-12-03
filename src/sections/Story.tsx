import { useRef } from 'react';
import { Picture, Button, Ornament } from '../components/ui';
import { Reveal, SplitText, useMotionStyle, useScroll, useTransform } from '../motion';
import { story, settings } from '../data/content';

/** Section 10 — Our Story. Offset framed portrait revealed left→right, a second image drifting over it. */
export function Story() {
  const section = useRef<HTMLElement | null>(null);
  const small = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({ target: section });
  const y = useTransform(scrollYProgress, [0, 1], [90, -90]);
  useMotionStyle(small, { y });

  return (
    <section id="our-story" ref={section} className="story" aria-labelledby="story-title">
      <Reveal className="story-media" amount={0.2}>
        <span className="story-frame" aria-hidden="true" data-anim="fade" />
        <div className="story-main" data-anim="clip-left">
          <Picture src={story.imageMain} sizes="(max-width: 900px) 80vw, 34vw" />
        </div>
        <div className="story-small" ref={small}>
          <div data-anim="clip-up" style={{ '--i': 5 }}>
            <Picture src={story.imageSmall} sizes="(max-width: 900px) 36vw, 14vw" />
          </div>
        </div>
      </Reveal>

      <Reveal className="story-copy">
        <p className="eyebrow" data-anim="fade">{story.eyebrow}</p>
        <h2 id="story-title" className="display display-left">
          <span className="display-line"><SplitText text={story.titleLine1} start={1} /></span>
          <span className="display-line"><SplitText text={story.titleLine2} start={1 + story.titleLine1.split(' ').length} className="italic-gold" /></span>
        </h2>
        <Ornament className="ornament-left" />
        <p data-anim="rise" style={{ '--i': 6 }}>
          {story.paragraph1}
        </p>
        <p data-anim="rise" style={{ '--i': 7 }}>
          {story.paragraph2}
        </p>
        <blockquote className="story-quote" data-anim="rise" style={{ '--i': 8 }}>
          <span className="urdu" lang="ur" dir="rtl">{settings.taglineUrdu}</span>
          <span className="story-quote-en">{settings.taglineUrduMeaning}.</span>
        </blockquote>
        <div data-anim="rise" style={{ '--i': 9 }}>
          <Button href="#custom-stitching" variant="outline">{story.ctaLabel}</Button>
        </div>
      </Reveal>
    </section>
  );
}
