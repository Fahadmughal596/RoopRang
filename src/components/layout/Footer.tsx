import { useState } from 'react';
import type { FormEvent } from 'react';
import { LuArrowUp, LuArrowRight, LuInstagram, LuFacebook, LuYoutube, LuMessageCircle, LuMail, LuPhone } from 'react-icons/lu';
import { nav, settings, closing } from '../../data/content';
import { submitNetlifyForm } from '../../lib/forms';
import { actions } from '../../state/store';
import { Logo, Ornament } from '../ui';
import { Reveal } from '../../motion';

const socialIcons: Record<string, typeof LuInstagram> = { instagram: LuInstagram, facebook: LuFacebook, youtube: LuYoutube };
const socialKeys = ['instagram', 'facebook', 'tiktok', 'youtube'] as const;

export function Footer() {
  const [news, setNews] = useState<'idle' | 'invalid' | 'sending' | 'ok' | 'unconnected' | 'error'>('idle');
  const socials = socialKeys.map((k) => [k, settings[k]] as const).filter(([, url]) => url);

  const subscribe = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const email = String(new FormData(e.currentTarget).get('email') ?? '').trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setNews('invalid');
    setNews('sending');
    if (settings.newsletterEndpoint) {
      try {
        const r = await fetch(settings.newsletterEndpoint, { method: 'POST', headers: { Accept: 'application/json' }, body: new FormData(e.currentTarget) });
        return setNews(r.ok ? 'ok' : 'error');
      } catch {
        return setNews('error');
      }
    }
    // default backend: Netlify Forms ("newsletter" form)
    setNews((await submitNetlifyForm('newsletter', { email })) ? 'ok' : 'unconnected');
  };
  const newsMsg: Record<string, string> = {
    invalid: 'Please enter a valid email address.',
    sending: 'Sending…',
    ok: 'Thank you — you are on the list.',
    unconnected: 'Sign-up is not connected on this preview, so your email was not saved.',
    error: 'Something went wrong. Please try again.',
  };

  return (
    <footer className="footer" aria-labelledby="footer-title">
      <Reveal className="foot-statement">
        <Ornament />
        <p className="eyebrow" data-anim="fade" id="footer-title">Rooprang</p>
        <p className="foot-lines" data-anim="rise" style={{ '--i': 2 }}>
          {closing.footerLine1}
          <br />
          {closing.footerLine2}
        </p>
      </Reveal>

      <Reveal className="foot-grid" amount={0.1}>
        <div className="foot-brand" data-anim="rise">
          <Logo className="foot-logo" />
          <p>{closing.footerAbout}</p>
          <p className="urdu" lang="ur" dir="rtl">{settings.taglineUrdu}</p>
        </div>

        <nav className="foot-col" aria-label="Collections" data-anim="rise" style={{ '--i': 1 }}>
          <h3>Collections</h3>
          <ul>
            <li><a href="#collections">New Arrivals</a></li>
            <li><a href="#signature">Festive Wear</a></li>
            <li><a href="#craft">Embroidered Suits</a></li>
            <li><a href="#explore">Luxury Pret</a></li>
            <li><a href="#custom-stitching">Custom Stitching</a></li>
          </ul>
        </nav>

        <nav className="foot-col" aria-label="Customer care" data-anim="rise" style={{ '--i': 2 }}>
          <h3>Customer Care</h3>
          <ul>
            <li><a href="#inquiry">Stitching Inquiry</a></li>
            <li><a href="#inquiry">Measurements Help</a></li>
            <li><button className="link-btn" onClick={() => actions.open('wishlist')}>Your Wishlist</button></li>
            <li><button className="link-btn" onClick={() => actions.open('bag')}>Inquiry Bag</button></li>
            {settings.phone && <li><a href={`tel:${settings.phone}`}><LuPhone /> {settings.phone}</a></li>}
            {settings.email && <li><a href={`mailto:${settings.email}`}><LuMail /> {settings.email}</a></li>}
          </ul>
        </nav>

        <nav className="foot-col" aria-label="The house" data-anim="rise" style={{ '--i': 3 }}>
          <h3>The House</h3>
          <ul>
            {nav.filter((n) => ['#our-story', '#top'].includes(n.href)).map((n) => (
              <li key={n.href}><a href={n.href}>{n.label === 'Home' ? 'Home' : n.label}</a></li>
            ))}
            <li><a href="#craft">The Art of Stitching</a></li>
            <li><a href="#signature">Signature Pieces</a></li>
          </ul>
        </nav>

        <div className="foot-news" data-anim="rise" style={{ '--i': 4 }}>
          <h3>Stay in Touch</h3>
          <p>New collections and stitching stories, now and then.</p>
          <form onSubmit={subscribe} noValidate className="news-form" name="newsletter">
            <label htmlFor="news-email" className="sr-only">Email address</label>
            <input id="news-email" name="email" type="email" placeholder="Your email address" autoComplete="email" />
            <button type="submit" aria-label="Subscribe"><LuArrowRight /></button>
          </form>
          <p className="news-msg" role="status" aria-live="polite">{news !== 'idle' ? newsMsg[news] : ''}</p>
          {(socials.length > 0 || settings.whatsapp) && (
            <ul className="socials">
              {socials.map(([k, url]) => {
                const Icon = socialIcons[k];
                return (
                  <li key={k}>
                    <a href={url} target="_blank" rel="noopener" aria-label={k} className="circle-btn">
                      {Icon ? <Icon /> : k[0].toUpperCase()}
                    </a>
                  </li>
                );
              })}
              {settings.whatsapp && (
                <li>
                  <a href={`https://wa.me/${settings.whatsapp}`} target="_blank" rel="noopener" aria-label="WhatsApp" className="circle-btn">
                    <LuMessageCircle />
                  </a>
                </li>
              )}
            </ul>
          )}
        </div>
      </Reveal>

      <div className="foot-bottom">
        <Ornament />
        <div className="foot-legal">
          <p>© {new Date().getFullYear()} Rooprang. All rights reserved.</p>
          <a href="#top" className="to-top" aria-label="Back to top">
            <span className="circle-btn"><LuArrowUp /></span>
            <span>Back to top</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
