import { useRef } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { LuArrowRight } from 'react-icons/lu';
import { images, imageKey, altFor } from '../../data/content';
import { useMagnetic, SplitText, Reveal } from '../../motion';

const variant = (key: string, w: number, ext: string) => `images/${key}-${w}.${ext}`;
/** Content paths are root-relative ("/uploads/x.jpg"); serve them relative so the site also works from a sub-folder. */
const rel = (p: string) => p.replace(/^\/+/, '');

/**
 * Responsive <picture>. Optimised originals (public/images, listed in the
 * manifest) get AVIF → WebP srcsets with intrinsic size; images uploaded
 * through /admin are served as-is. Always object-fit — never stretched.
 */
export function Picture({
  src, sizes = '100vw', priority = false, className = '', alt, style, fit = 'cover', position,
}: {
  src: string; sizes?: string; priority?: boolean; className?: string; alt?: string;
  style?: CSSProperties; fit?: 'cover' | 'contain'; position?: string;
}) {
  const key = imageKey(src);
  const meta = key ? images[key] : null;
  const label = alt ?? altFor(src);
  const imgProps = {
    alt: label,
    loading: priority ? 'eager' : 'lazy',
    decoding: priority ? 'sync' : 'async',
    fetchPriority: priority ? 'high' : 'auto',
    draggable: false,
    style: { objectFit: fit, objectPosition: position },
  };
  if (!key || !meta) {
    return (
      <picture className={`pic ${className}`} style={style}>
        <img src={rel(src)} {...imgProps} />
      </picture>
    );
  }
  const set = (ext: string) => meta.widths.map((w) => `${variant(key, w, ext)} ${w}w`).join(', ');
  const largest = meta.widths[meta.widths.length - 1];
  return (
    <picture className={`pic ${className}`} style={style}>
      <source type="image/avif" srcSet={set('avif')} sizes={sizes} />
      <source type="image/webp" srcSet={set('webp')} sizes={sizes} />
      <img src={variant(key, largest, 'webp')} width={meta.width} height={meta.height} {...imgProps} />
    </picture>
  );
}

/** The official Rooprang lockup, unaltered (background removed only), tinted via CSS mask. */
export function Logo({ className = '', label = 'Rooprang — home' }: { className?: string; label?: string }) {
  return (
    <span className={`logo ${className}`} role="img" aria-label={label}>
      <span className="logo-mask" />
    </span>
  );
}

export function Arrow() {
  return <LuArrowRight aria-hidden="true" className="arrow" />;
}

/** Refined CTA. `variant`: solid gold | outline | text. Magnetic on fine pointers. */
export function Button({
  children, href, onClick, variant = 'outline', type = 'button', className = '', magnetic = true, ariaLabel,
}: {
  children: ReactNode; href?: string; onClick?: () => void; variant?: 'solid' | 'outline' | 'text' | 'light';
  type?: 'button' | 'submit'; className?: string; magnetic?: boolean; ariaLabel?: string;
}) {
  const ref = useRef<HTMLElement | null>(null);
  useMagnetic(ref, magnetic ? 0.18 : 0);
  const cls = `btn btn-${variant} ${className}`;
  const inner = (
    <>
      <span className="btn-label">{children}</span>
      <Arrow />
    </>
  );
  return href ? (
    <a ref={ref} href={href} className={cls} onClick={onClick} aria-label={ariaLabel}>
      {inner}
    </a>
  ) : (
    <button ref={ref} type={type} className={cls} onClick={onClick} aria-label={ariaLabel}>
      {inner}
    </button>
  );
}

/** Hairline rule with a centred lozenge — drawn in when revealed. */
export function Ornament({ className = '' }: { className?: string }) {
  return (
    <span className={`ornament ${className}`} aria-hidden="true" data-anim="line">
      <span className="ornament-line" />
      <svg viewBox="0 0 20 20" className="ornament-mark">
        <path d="M10 1 L13 10 L10 19 L7 10 Z" fill="none" stroke="currentColor" strokeWidth="0.9" />
        <circle cx="10" cy="10" r="1.4" fill="currentColor" />
      </svg>
      <span className="ornament-line" />
    </span>
  );
}

/** Eyebrow → title (masked word rise) → ornament → italic line. */
export function SectionHead({
  eyebrow, title, line, align = 'center', className = '', as: H = 'h2', titleId,
}: {
  eyebrow?: string; title: string | string[]; line?: string; align?: 'center' | 'left'; className?: string;
  as?: 'h1' | 'h2'; titleId?: string;
}) {
  const lines = Array.isArray(title) ? title : [title];
  let offset = 1;
  return (
    <header className={`sec-head sec-head-${align} ${className}`}>
      {eyebrow && <p className="eyebrow" data-anim="fade">{eyebrow}</p>}
      <H className="display" id={titleId}>
        {lines.map((l, i) => {
          const s = offset;
          offset += l.split(' ').length;
          return (
            <span className="display-line" key={i}>
              <SplitText text={l} start={s} />
            </span>
          );
        })}
      </H>
      <Ornament />
      {line && <p className="accent" data-anim="rise" style={{ '--i': offset + 1 }}>{line}</p>}
    </header>
  );
}

/** Vertical caps caption used on section edges (desktop only). */
export function EdgeCaption({ children, side }: { children: ReactNode; side: 'left' | 'right' }) {
  return (
    <Reveal as="p" className={`edge-caption edge-${side}`} aria-hidden="true">
      <span data-anim="fade">{children}</span>
    </Reveal>
  );
}
