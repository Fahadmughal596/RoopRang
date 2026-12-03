import { useEffect, useRef, useState } from 'react';
import { craft, pad } from '../data/content';

const craftSteps = craft.steps;
import { Picture, SectionHead } from '../components/ui';
import { Reveal, useSpring, useMotionValue, useMotionStyle, scrollY } from '../motion';

/**
 * Section 7 — The Art of Stitching. A sticky photograph zooms (scale +
 * translate only, the photo itself is never altered) to each detail as its
 * chapter scrolls into place.
 */
export function Craft() {
  const section = useRef<HTMLElement | null>(null);
  const frame = useRef<HTMLDivElement | null>(null);
  const list = useRef<HTMLOListElement | null>(null);
  const [step, setStep] = useState(-1);

  const tx = useMotionValue(0), ty = useMotionValue(0), ts = useMotionValue(1);
  const opts = { stiffness: 60, damping: 18 };
  const xPercent = useSpring(tx, opts), yPercent = useSpring(ty, opts), scale = useSpring(ts, opts);
  useMotionStyle(frame, { xPercent, yPercent, scale });

  /* the active chapter is the last one whose top has crossed 55% of the viewport */
  useEffect(() => {
    const pick = () => {
      const items = list.current ? [...list.current.children] : [];
      let s = -1;
      items.forEach((li, i) => {
        if (li.getBoundingClientRect().top < window.innerHeight * 0.55) s = i;
      });
      setStep(s);
    };
    pick();
    return scrollY.on(pick);
  }, []);

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 900px)').matches;
    if (step < 0 || !desktop) {
      tx.set(0); ty.set(0); ts.set(1);
      return;
    }
    const { focusX: x, focusY: y } = craftSteps[step];
    const s = Math.max(1, craftSteps[step].zoom || 1);
    const lim = (s - 1) * 50;
    const c = (v: number) => Math.max(-lim, Math.min(lim, v));
    tx.set(c(-s * (x - 50)));
    ty.set(c(-s * (y - 50)));
    ts.set(s);
  }, [step, tx, ty, ts]);

  return (
    <section id="craft" ref={section} className="craft" aria-labelledby="craft-title">
      <div className="craft-sticky">
        <div className="craft-frame">
          <div className="craft-zoom" ref={frame}>
            <Picture src={craft.image} sizes="(max-width: 900px) 92vw, 44vw" />
          </div>
          <div className="craft-hud" aria-hidden="true">
            <span>{step < 0 ? 'Overview' : craftSteps[step].title}</span>
            <span className="craft-hud-n">{step < 0 ? '00' : pad(step + 1)} / {pad(craftSteps.length)}</span>
          </div>
        </div>
      </div>

      <div className="craft-copy">
        <Reveal className="craft-intro">
          <SectionHead
            eyebrow={craft.eyebrow}
            title={[craft.titleLine1, craft.titleLine2]}
            line={craft.subtitle}
            align="left"
            titleId="craft-title"
          />
        </Reveal>
        <ol className="craft-steps" ref={list}>
          {craftSteps.map((s, i) => (
            <li key={s.title + i} className={`craft-step ${i === step ? 'is-active' : ''}`}>
              <Reveal>
                <span className="craft-n" data-anim="fade">{pad(i + 1)}</span>
                <h3 data-anim="rise" style={{ '--i': 1 }}>{s.title}</h3>
                <p data-anim="rise" style={{ '--i': 2 }}>{s.text}</p>
                <div className="craft-detail" data-anim="clip-up" style={{ '--i': 3 }}>
                  <Picture src={s.detail} alt={`${s.title} — close-up`} sizes="(max-width: 900px) 92vw, 180px" />
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
