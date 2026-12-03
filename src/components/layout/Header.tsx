import { useEffect, useState } from 'react';
import { LuSearch, LuHeart, LuShoppingBag, LuMenu } from 'react-icons/lu';
import { nav } from '../../data/content';
import { actions, useStore } from '../../state/store';
import { scrollY } from '../../motion';
import { Logo } from '../ui';

/** Which section is in the middle of the viewport (for aria-current + underline). */
function useActiveSection() {
  const [active, setActive] = useState('#top');
  useEffect(() => {
    const ids = nav.map((n) => n.href.slice(1));
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(`#${e.target.id}`)),
      { rootMargin: '-45% 0px -50% 0px' },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return active;
}

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const ready = useStore((s) => s.ready);
  const wish = useStore((s) => s.wishlist.length);
  const bag = useStore((s) => s.bag.length);
  const overlay = useStore((s) => s.overlay);
  const active = useActiveSection();

  useEffect(() => {
    let last = scrollY.get();
    return scrollY.on((y) => {
      setScrolled(y > 40);
      // tuck away while reading downward, return on any upward intent
      if (Math.abs(y - last) > 6) setHidden(y > last && y > window.innerHeight * 0.9);
      last = y;
    });
  }, []);

  const left = nav.slice(0, 3);
  const right = nav.slice(3);
  const link = (n: (typeof nav)[number], i: number) => (
    <li key={n.href} style={{ '--i': i }}>
      <a href={n.href} className="nav-link" aria-current={active === n.href ? 'true' : undefined}>
        {n.label}
      </a>
    </li>
  );

  return (
    <header
      className={`site-header ${scrolled ? 'is-scrolled' : ''} ${hidden && !overlay ? 'is-hidden' : ''} ${ready ? 'is-ready' : ''}`}
      id="site-header"
    >
      <a className="skip-link" href="#main">Skip to content</a>
      <div className="hdr-inner">
        <button className="icon-btn hdr-burger" aria-label="Open menu" aria-expanded={overlay === 'menu'} onClick={() => actions.open('menu')}>
          <LuMenu />
        </button>
        <nav className="hdr-nav hdr-nav-l" aria-label="Primary">
          <ul>{left.map(link)}</ul>
        </nav>
        <a href="#top" className="hdr-logo">
          <Logo />
        </a>
        <nav className="hdr-nav hdr-nav-r" aria-label="Primary continued">
          <ul>{right.map((n, i) => link(n, i + 3))}</ul>
        </nav>
        <div className="hdr-icons">
          <button className="icon-btn" aria-label="Search" onClick={() => actions.open('search')}>
            <LuSearch />
          </button>
          <button className="icon-btn hide-sm" aria-label={`Wishlist, ${wish} saved`} onClick={() => actions.open('wishlist')}>
            <LuHeart />
            {wish > 0 && <span className="count">{wish}</span>}
          </button>
          <button className="icon-btn" aria-label={`Inquiry bag, ${bag} items`} onClick={() => actions.open('bag')}>
            <LuShoppingBag />
            {bag > 0 && <span className="count">{bag}</span>}
          </button>
        </div>
      </div>
    </header>
  );
}
