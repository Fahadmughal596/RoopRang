import { useEffect, useRef, useState } from 'react';
import type { PointerEvent, KeyboardEvent } from 'react';
import { LuChevronLeft, LuChevronRight } from 'react-icons/lu';
import { collections, collectionsSection, pad } from '../data/content';
import { Picture, SectionHead, Arrow, EdgeCaption } from '../components/ui';
import { Reveal } from '../motion';

/**
 * Section 5 — New Collections. Arched editorial cards on a native horizontal
 * scroller (scroll-snap) with numbered pager, arrow keys, mouse drag and touch swipe.
 */
export function Collections() {
  const track = useRef<HTMLUListElement | null>(null);
  const [active, setActive] = useState(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const onScroll = () => {
      const max = el.scrollWidth - el.clientWidth;
      setProgress(max > 0 ? el.scrollLeft / max : 0);
      const cards = [...el.children] as HTMLElement[];
      const mid = el.scrollLeft + 1;
      let idx = 0;
      cards.forEach((c, i) => {
        if (c.offsetLeft - el.offsetLeft <= mid) idx = i;
      });
      setActive(max > 0 && el.scrollLeft >= max - 2 ? cards.length - 1 : idx);
    };
    onScroll();
    el.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      el.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const go = (i: number) => {
    const el = track.current;
    if (!el) return;
    const n = Math.max(0, Math.min(collections.length - 1, i));
    const card = el.children[n] as HTMLElement;
    el.scrollTo({ left: card.offsetLeft - el.offsetLeft, behavior: 'smooth' });
  };

  /* mouse drag-to-scroll (touch already scrolls natively) */
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null);
  const onDown = (e: PointerEvent<HTMLUListElement>) => {
    if (e.pointerType !== 'mouse' || !track.current) return;
    drag.current = { x: e.clientX, left: track.current.scrollLeft, moved: false };
    track.current.classList.add('is-dragging');
  };
  const onMove = (e: PointerEvent<HTMLUListElement>) => {
    const d = drag.current;
    if (!d || !track.current) return;
    const dx = e.clientX - d.x;
    if (Math.abs(dx) > 4) d.moved = true;
    track.current.scrollLeft = d.left - dx;
  };
  const onUp = () => {
    const el = track.current;
    if (!el || !drag.current) return;
    const moved = drag.current.moved;
    drag.current = null;
    el.classList.remove('is-dragging');
    if (moved) {
      // snap to the nearest card after a drag
      const cards = [...el.children] as HTMLElement[];
      let best = 0;
      cards.forEach((c, i) => {
        if (Math.abs(c.offsetLeft - el.offsetLeft - el.scrollLeft) < Math.abs(cards[best].offsetLeft - el.offsetLeft - el.scrollLeft)) best = i;
      });
      go(best);
      const block = (ev: Event) => { ev.preventDefault(); ev.stopPropagation(); };
      el.addEventListener('click', block, { capture: true, once: true });
      window.setTimeout(() => el.removeEventListener('click', block, { capture: true }), 50);
    }
  };

  return (
    <section id="collections" className="collections" aria-labelledby="collections-title">
      <Reveal>
        <SectionHead eyebrow={collectionsSection.eyebrow} title={collectionsSection.title} line={collectionsSection.subtitle} titleId="collections-title" />
      </Reveal>

      <Reveal className="col-rail" amount={0.15}>
        <ul
          className="col-track"
          ref={track}
          tabIndex={0}
          aria-label="Collections — use arrow keys to browse"
          onKeyDown={(e: KeyboardEvent) => {
            if (e.key === 'ArrowRight') { e.preventDefault(); go(active + 1); }
            if (e.key === 'ArrowLeft') { e.preventDefault(); go(active - 1); }
          }}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerLeave={onUp}
        >
          {collections.map((c, i) => (
            <li key={c.title + i} className="col-card" data-anim="rise" style={{ '--i': i * 1.4 }}>
              <a href={c.link || '#collections'} className="col-link" draggable={false}>
                <div className="col-arch" data-anim="clip-up" style={{ '--i': i * 1.4 + 1 }}>
                  <Picture src={c.image} alt={c.title} sizes="(max-width: 700px) 80vw, (max-width: 1200px) 40vw, 28vw" />
                </div>
                <div className="col-meta">
                  <span className="col-n">{pad(i + 1)}</span>
                  <p className="eyebrow">Collection</p>
                  <h3 className="col-title">{c.title}</h3>
                  <p className="col-line">{c.line}</p>
                  <span className="col-cta">Explore <Arrow /></span>
                </div>
              </a>
            </li>
          ))}
        </ul>
      </Reveal>

      <div className="col-pager">
        <button className="circle-btn" aria-label="Previous collection" onClick={() => go(active - 1)} disabled={active === 0}>
          <LuChevronLeft />
        </button>
        <span className="col-count" aria-live="polite">
          <b>{pad(active + 1)}</b>
          <span className="col-progress"><span style={{ transform: `scaleX(${0.25 + progress * 0.75})` }} /></span>
          {pad(collections.length)}
        </span>
        <button className="circle-btn" aria-label="Next collection" onClick={() => go(active + 1)} disabled={active === collections.length - 1}>
          <LuChevronRight />
        </button>
      </div>
      <EdgeCaption side="left">Festive · Embroidered · Pret</EdgeCaption>
      <EdgeCaption side="right">Made to measure</EdgeCaption>
    </section>
  );
}
