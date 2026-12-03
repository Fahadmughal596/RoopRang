import { useEffect, useRef, useState } from 'react';
import type { PointerEvent } from 'react';
import { Picture, Button, EdgeCaption } from '../components/ui';
import { SplitText, useInView, useMotionStyle, useScroll, useTransform, useSpring, useReducedMotion } from '../motion';
import { useStore } from '../state/store';
import { hero, settings, pad } from '../data/content';

const campaigns = hero.slides;
const INTERVAL = Math.max(3, hero.intervalSeconds || 7) * 1000;

export function Hero() {
  const ready = useStore((s) => s.ready);
  const reduced = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const section = useRef<HTMLElement | null>(null);
  const stage = useRef<HTMLDivElement | null>(null);
  const copy = useRef<HTMLDivElement | null>(null);
  const visible = useInView(section, { once: false, amount: 0.35, margin: '0px' });

  /* scroll-out choreography: copy lifts & dissolves, photograph drifts deeper */
  const { scrollYProgress } = useScroll({ target: section, offset: ['start start', 'end start'] });
  const smooth = useSpring(scrollYProgress, { stiffness: 140, damping: 26 });
  const copyY = useTransform(smooth, [0, 1], [0, -140]);
  const copyO = useTransform(smooth, [0, 0.55], [1, 0]);
  const imgY = useTransform(smooth, [0, 1], [0, 10]);
  const imgS = useTransform(smooth, [0, 1], [1, 1.07]);
  useMotionStyle(copy, { y: copyY, opacity: copyO });
  useMotionStyle(stage, { yPercent: imgY, scale: imgS });

  /* campaigns alternate only while the hero is on screen and the tab is visible */
  useEffect(() => {
    if (!ready || !visible || paused || reduced) return;
    const t = window.setTimeout(() => {
      if (document.visibilityState === 'visible') setIndex((i) => (i + 1) % campaigns.length);
    }, INTERVAL);
    return () => clearTimeout(t);
  }, [index, ready, visible, paused, reduced]);

  /* swipe between campaigns on touch */
  const start = useRef<number | null>(null);
  const onDown = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') start.current = e.clientX;
  };
  const onUp = (e: PointerEvent) => {
    if (start.current == null) return;
    const dx = e.clientX - start.current;
    start.current = null;
    if (Math.abs(dx) > 45) setIndex((i) => (i + (dx < 0 ? 1 : campaigns.length - 1)) % campaigns.length);
  };

  const c = campaigns[index];
  return (
    <section
      id="top"
      ref={section}
      className={`hero ${ready ? 'is-in' : ''}`}
      style={{ backgroundColor: c.background }}
      aria-label="Rooprang campaign"
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="hero-stage-wrap" onPointerDown={onDown} onPointerUp={onUp}>
        <div className="hero-stage" ref={stage}>
          {campaigns.map((k, i) => (
            <div key={k.label + i} className={`hero-slide ${i === index ? 'is-active' : ''}`} aria-hidden={i !== index}>
              <Picture src={k.image} alt={k.alt} priority={i === 0} sizes="(max-width: 900px) 100vw, 52vw" position="60% 40%" />
            </div>
          ))}
        </div>
        <div className="hero-veil" aria-hidden="true" />
      </div>

      <div className="hero-copy" ref={copy}>
        <p className="eyebrow hero-eyebrow" data-anim="fade">{hero.eyebrow}</p>
        <h1 className="hero-title">
          <span className="display-line"><SplitText text={hero.titleLine1} start={1} /></span>
          <span className="display-line"><SplitText text={hero.titleLine2} start={1 + hero.titleLine1.split(' ').length} className="italic-gold" /></span>
        </h1>
        <p className="hero-sub" data-anim="rise" style={{ '--i': 6 }}>{hero.subtitle}</p>
        <div className="hero-ctas" data-anim="rise" style={{ '--i': 7 }}>
          <Button href="#collections" variant="solid">{hero.primaryCta}</Button>
          <Button href="#our-story" variant="outline">{hero.secondaryCta}</Button>
        </div>
        <div className="hero-pager" data-anim="fade" style={{ '--i': 9 }}>
          {campaigns.map((k, i) => (
            <button
              key={k.label + i}
              className={`hero-dot ${i === index ? 'is-active' : ''}`}
              onClick={() => setIndex(i)}
              aria-label={`Show ${k.label} campaign`}
              aria-pressed={i === index}
            >
              <span className="hero-dot-n">{pad(i + 1)}</span>
              <span className="hero-dot-bar"><span style={{ animationDuration: `${INTERVAL}ms`, animationPlayState: paused || !visible ? 'paused' : 'running' }} /></span>
              <span className="hero-dot-l">{k.label}</span>
            </button>
          ))}
        </div>
      </div>

      <EdgeCaption side="left">{hero.edgeLeft}</EdgeCaption>
      <EdgeCaption side="right">{settings.taglineUrduMeaning}</EdgeCaption>
      <a href="#statement" className="scroll-cue" aria-label="Scroll to continue">
        <span />
      </a>
    </section>
  );
}
