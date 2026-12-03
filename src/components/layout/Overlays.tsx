import { useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode, ChangeEvent } from 'react';
import { LuX, LuHeart, LuShoppingBag, LuSearch, LuTrash2 } from 'react-icons/lu';
import { nav, products, pieceById, collections, craft, settings } from '../../data/content';
import { actions, useStore, type Overlay } from '../../state/store';
import { usePresence } from '../../motion';
import { Logo, Picture, Arrow } from '../ui';

/** Focus trap + Esc + scroll lock + focus restore for any open overlay. */
function useDialog(open: boolean, ref: { current: HTMLElement | null }) {
  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    document.documentElement.classList.add('is-locked');
    const t = window.setTimeout(() => {
      ref.current?.querySelector<HTMLElement>('[data-autofocus], button, a, input')?.focus();
    }, 60);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') actions.close();
      if (e.key !== 'Tab' || !ref.current) return;
      const f = [...ref.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input, select, textarea')];
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      clearTimeout(t);
      document.removeEventListener('keydown', onKey);
      document.documentElement.classList.remove('is-locked');
      prev?.focus?.();
    };
  }, [open, ref]);
}

function Shell({ kind, label, children, className }: { kind: Exclude<Overlay, null>; label: string; children: ReactNode; className: string }) {
  const open = useStore((s) => s.overlay === kind);
  const { mounted, state } = usePresence(open, 800);
  const ref = useRef<HTMLDivElement | null>(null);
  useDialog(open, ref);
  if (!mounted) return null;
  return (
    <div className={`overlay ${className} is-${state}`} role="dialog" aria-modal="true" aria-label={label} ref={ref}>
      <div className="overlay-scrim" onClick={actions.close} />
      {children}
    </div>
  );
}

/* ---------------------------------------------------------------- full menu */

export function MenuOverlay() {
  const wish = useStore((s) => s.wishlist.length);
  return (
    <Shell kind="menu" label="Menu" className="menu-overlay">
      <div className="menu-panel">
        <div className="menu-top">
          <Logo className="menu-logo" />
          <button className="icon-btn" aria-label="Close menu" onClick={actions.close} data-autofocus>
            <LuX />
          </button>
        </div>
        <nav aria-label="Menu">
          <ol className="menu-list">
            {nav.map((n, i) => (
              <li key={n.href} style={{ '--i': i }}>
                <a href={n.href} onClick={actions.close}>
                  <span className="menu-n">{String(i + 1).padStart(2, '0')}</span>
                  <span className="menu-label">{n.label}</span>
                </a>
              </li>
            ))}
          </ol>
        </nav>
        <div className="menu-foot">
          <button className="text-link" onClick={() => actions.open('wishlist')}>
            <LuHeart /> Wishlist{wish ? ` (${wish})` : ''}
          </button>
          <p className="urdu" lang="ur" dir="rtl">{settings.taglineUrdu}</p>
        </div>
      </div>
    </Shell>
  );
}

/* ------------------------------------------------------------------- search */

type Hit = { title: string; sub: string; href: string };
const index: Hit[] = [
  ...products.map((p) => ({ title: p.name, sub: p.short, href: '#explore' })),
  ...collections.map((c) => ({ title: c.title, sub: c.line, href: c.link || '#collections' })),
  ...craft.steps.map((c) => ({ title: c.title, sub: 'The Art of Stitching', href: '#craft' })),
  ...nav.map((n) => ({ title: n.label, sub: 'Page section', href: n.href })),
  { title: 'Stitching inquiry', sub: 'Made for you, to your measurements', href: '#inquiry' },
];

export function SearchOverlay() {
  const [q, setQ] = useState('');
  const hits = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return index.slice(0, 6);
    return index.filter((h) => `${h.title} ${h.sub}`.toLowerCase().includes(s)).slice(0, 8);
  }, [q]);
  return (
    <Shell kind="search" label="Search" className="search-overlay">
      <div className="search-panel">
        <div className="search-row">
          <LuSearch aria-hidden="true" />
          <label htmlFor="site-search" className="sr-only">Search Rooprang</label>
          <input
            id="site-search"
            data-autofocus
            value={q}
            onChange={(e: ChangeEvent<HTMLInputElement>) => setQ(e.target.value)}
            placeholder="Search pieces, collections, stitching…"
            autoComplete="off"
          />
          <button className="icon-btn" aria-label="Close search" onClick={actions.close}>
            <LuX />
          </button>
        </div>
        <ul className="search-hits" aria-live="polite">
          {hits.length ? (
            hits.map((h, i) => (
              <li key={h.title + i} style={{ '--i': i }}>
                <a href={h.href} onClick={actions.close}>
                  <span>{h.title}</span>
                  <small>{h.sub}</small>
                  <Arrow />
                </a>
              </li>
            ))
          ) : (
            <li className="search-empty">Nothing found for “{q}”. Try “emerald”, “pearl” or “stitching”.</li>
          )}
        </ul>
      </div>
    </Shell>
  );
}

/* ---------------------------------------------------------- wishlist + bag */

function DrawerHead({ title, icon }: { title: string; icon: ReactNode }) {
  return (
    <div className="drawer-head">
      <h2>
        {icon} {title}
      </h2>
      <button className="icon-btn" aria-label={`Close ${title.toLowerCase()}`} onClick={actions.close} data-autofocus>
        <LuX />
      </button>
    </div>
  );
}

export function WishlistDrawer() {
  const list = useStore((s) => s.wishlist);
  return (
    <Shell kind="wishlist" label="Wishlist" className="drawer">
      <aside className="drawer-panel">
        <DrawerHead title="Wishlist" icon={<LuHeart />} />
        {list.length === 0 ? (
          <p className="drawer-empty">Nothing saved yet. Tap the heart on any piece to keep it here.</p>
        ) : (
          <ul className="drawer-list">
            {list.map((id, i) => {
              const p = pieceById(id);
              return (
                <li key={id} style={{ '--i': i }}>
                  <Picture src={p.front} sizes="96px" className="drawer-thumb" alt={p.name} />
                  <div>
                    <p className="drawer-name">{p.name}</p>
                    <p className="drawer-sub">{p.short}{p.price ? ` · ${p.price}` : ''}</p>
                    <div className="drawer-actions">
                      <button className="text-link" onClick={() => actions.addToBag(id)}>Add to inquiry</button>
                      <button className="text-link muted" onClick={() => actions.toggleWish(id)}>Remove</button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </aside>
    </Shell>
  );
}

export function BagDrawer() {
  const bag = useStore((s) => s.bag);
  const send = () => {
    const names = bag.map((b) => pieceById(b.id).name).join(', ');
    actions.prefillInquiry(`I'd like to ask about: ${names}.`);
    window.setTimeout(() => document.getElementById('inquiry')?.scrollIntoView({ behavior: 'smooth' }), 350);
  };
  return (
    <Shell kind="bag" label="Inquiry bag" className="drawer">
      <aside className="drawer-panel">
        <DrawerHead title="Inquiry Bag" icon={<LuShoppingBag />} />
        <p className="drawer-note">Every Rooprang piece is made to order. Gather the pieces you love, then send one inquiry for sizing, timelines and pricing.</p>
        {bag.length === 0 ? (
          <p className="drawer-empty">Your bag is empty.</p>
        ) : (
          <>
            <ul className="drawer-list">
              {bag.map((b, i) => {
                const p = pieceById(b.id);
                return (
                  <li key={b.id} style={{ '--i': i }}>
                    <Picture src={p.front} sizes="96px" className="drawer-thumb" alt={p.name} />
                    <div>
                      <p className="drawer-name">{p.name}</p>
                      <p className="drawer-sub">Made to measure</p>
                      <button className="text-link muted" onClick={() => actions.removeFromBag(b.id)}>
                        <LuTrash2 /> Remove
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
            <button className="btn btn-solid drawer-cta" onClick={send}>
              <span className="btn-label">Send inquiry</span>
              <Arrow />
            </button>
          </>
        )}
      </aside>
    </Shell>
  );
}

export function Toast() {
  const msg = useStore((s) => s.toast);
  return (
    <div className={`toast ${msg ? 'is-on' : ''}`} role="status" aria-live="polite">
      {msg}
    </div>
  );
}
