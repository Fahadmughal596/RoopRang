import { useState } from 'react';
import { LuHeart, LuPlus } from 'react-icons/lu';
import { products, explore, type Product } from '../data/content';
import { Picture, SectionHead } from '../components/ui';
import { Reveal, Parallax } from '../motion';
import { actions, useStore } from '../state/store';

type Slot = 'front' | 'seated' | 'back';

/** Every product's image stays mounted; only the active layer's clip-path opens (never a morph). */
function Layered({ slot, active, sizes, dir }: { slot: Slot; active: number; sizes: string; dir: 'up' | 'down' }) {
  return (
    <div className={`layered layered-${dir}`}>
      {products.map((p, i) => (
        <div key={p.id} className={`layer ${i === active ? 'is-active' : ''}`} aria-hidden={i !== active}>
          <Picture src={p[slot]} sizes={sizes} alt={`${p.name} — ${slot} view`} />
        </div>
      ))}
    </div>
  );
}

/** Section 6 — Explore. A shade switcher across every product in /content/products.json. */
export function Explore() {
  const [active, setActive] = useState(0);
  const piece: Product = products[active];
  const saved = useStore((s) => s.wishlist.includes(piece.id));

  return (
    <section id="explore" className={`explore ground-${piece.ground}`} aria-labelledby="explore-title">
      <Reveal>
        <SectionHead eyebrow={explore.eyebrow} title={[explore.titleLine1, explore.titleLine2]} titleId="explore-title" />
      </Reveal>

      <div className="shade-switch" role="radiogroup" aria-label="Choose a shade">
        {products.map((p, i) => (
          <button
            key={p.id}
            role="radio"
            aria-checked={i === active}
            className={`swatch ${i === active ? 'is-active' : ''}`}
            onClick={() => setActive(i)}
          >
            <span className="swatch-dot" aria-hidden="true" style={{ background: p.swatch }} />
            {p.shade}
          </button>
        ))}
      </div>

      <div className="explore-grid">
        <Reveal className="explore-panel explore-front" amount={0.15}>
          <div data-anim="clip-up" className="panel-clip">
            <Parallax distance={4} scaleFrom={1.1} scaleTo={1}>
              <Layered slot="front" active={active} dir="up" sizes="(max-width: 900px) 92vw, 34vw" />
            </Parallax>
          </div>
          <p className="caption">{piece.shade} · Front</p>
        </Reveal>

        <Reveal className="explore-info">
          <p className="eyebrow" data-anim="fade">Now viewing</p>
          <h3 className="explore-name" data-anim="rise" style={{ '--i': 1 }}>
            <span key={piece.id} className="swap-in">{piece.name}</span>
          </h3>
          {piece.price && (
            <p className="explore-price" data-anim="rise" style={{ '--i': 1.5 }}>
              <span key={piece.id} className="swap-in">{piece.price}</span>
            </p>
          )}
          <p className="explore-desc" data-anim="rise" style={{ '--i': 2 }}>
            <span key={piece.id} className="swap-in">{piece.description}</span>
          </p>
          <div className="explore-back" data-anim="clip-up" style={{ '--i': 3 }}>
            <Layered slot="back" active={active} dir="down" sizes="(max-width: 900px) 40vw, 14vw" />
            <span className="caption">Back view</span>
          </div>
          <div className="explore-actions" data-anim="rise" style={{ '--i': 4 }}>
            <button className={`text-link ${saved ? 'is-on' : ''}`} onClick={() => actions.toggleWish(piece.id)} aria-pressed={saved}>
              <LuHeart /> {saved ? 'Saved' : 'Save'}
            </button>
            <button className="text-link" onClick={() => actions.addToBag(piece.id)}>
              <LuPlus /> Add to inquiry
            </button>
          </div>
        </Reveal>

        <Reveal className="explore-panel explore-seated" amount={0.15}>
          <div data-anim="clip-down" className="panel-clip" style={{ '--i': 2 }}>
            <Parallax distance={6} scaleFrom={1.1} scaleTo={1}>
              <Layered slot="seated" active={active} dir="down" sizes="(max-width: 900px) 92vw, 34vw" />
            </Parallax>
          </div>
          <p className="caption">{piece.shade} · Editorial</p>
        </Reveal>
      </div>
    </section>
  );
}
