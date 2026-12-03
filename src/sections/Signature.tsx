import { LuHeart, LuPlus } from 'react-icons/lu';
import { signature, pad } from '../data/content';
import { Picture, SectionHead, Button, EdgeCaption } from '../components/ui';
import { Reveal } from '../motion';
import { actions, useStore } from '../state/store';

function Tile({ t, i }: { t: (typeof signature.tiles)[number]; i: number }) {
  const span = i % 4 === 0 || i % 4 === 3 ? 'tall' : 'half';
  const saved = useStore((s) => s.wishlist.includes(t.product));
  return (
    <article className={`sig-tile sig-${span} sig-${(i % 4) + 1}`} data-anim="rise" style={{ '--i': i * 1.2 }}>
      <div className="sig-img" data-anim="clip-up" style={{ '--i': i * 1.2 + 0.6 }}>
        <Picture src={t.image} alt={t.title} sizes={span === 'tall' ? '(max-width: 900px) 92vw, 30vw' : '(max-width: 900px) 92vw, 34vw'} position="50% 30%" />
      </div>
      <div className="sig-body">
        <p className="sig-n"><span>{pad(i + 1)}</span><i /></p>
        <h3 className="sig-title">{t.title}</h3>
        <p className="sig-line">{t.line}</p>
        <div className="sig-actions">
          <button className={`circle-btn ${saved ? 'is-on' : ''}`} aria-label={saved ? `Remove ${t.title} from wishlist` : `Save ${t.title} to wishlist`} aria-pressed={saved} onClick={() => actions.toggleWish(t.product)}>
            <LuHeart />
          </button>
          <button className="sig-add" onClick={() => actions.addToBag(t.product)}>
            <LuPlus aria-hidden="true" /> Add to inquiry
          </button>
        </div>
      </div>
    </article>
  );
}

/** Section 8 — Signature Pieces (bento, numbered). No prices, ratings or sales claims. */
export function Signature() {
  return (
    <section id="signature" className="signature" aria-labelledby="signature-title">
      <Reveal>
        <SectionHead eyebrow={signature.eyebrow} title={signature.title} line={signature.subtitle} titleId="signature-title" />
      </Reveal>
      <Reveal className="sig-grid" amount={0.12}>
        {signature.tiles.map((t, i) => <Tile key={t.title + i} t={t} i={i} />)}
      </Reveal>
      <Reveal className="sig-foot">
        <div data-anim="rise">
          <Button href="#custom-stitching" variant="outline">{signature.ctaLabel}</Button>
        </div>
      </Reveal>
      <EdgeCaption side="left">Gold on emerald</EdgeCaption>
      <EdgeCaption side="right">Gold on pearl</EdgeCaption>
    </section>
  );
}
