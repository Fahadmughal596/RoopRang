import { useEffect, useState } from 'react';
import { actions } from '../state/store';
import { reducedMotion } from '../motion';

/**
 * Cinematic opening. The official lockup appears on its own wine ground
 * (the logo's native colour), a single warm light passes through the mark,
 * then the ground parts like two panels of fabric to reveal the hero.
 *
 * Timeline (first visit):  0 → 1.15s mark rises · 0.55 → 1.75s light sweep ·
 * 1.75s mark settles out · 1.9 → 2.9s panels part.  Return visits in the
 * same session get a 0.7s version. Reduced motion: no animation at all.
 */
const FULL = { settle: 1750, part: 1900, done: 2950 };
const SHORT = { settle: 250, part: 300, done: 1150 };

export function Preloader() {
  const [phase, setPhase] = useState<'in' | 'settle' | 'part' | 'done'>('in');

  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem('rooprang:intro') === '1';
      sessionStorage.setItem('rooprang:intro', '1');
    } catch { /* ignore */ }
    if (reducedMotion.get()) {
      setPhase('done');
      actions.setReady();
      return;
    }
    const t = seen ? SHORT : FULL;
    document.documentElement.classList.add('is-loading');
    const timers = [
      window.setTimeout(() => setPhase('settle'), t.settle),
      window.setTimeout(() => {
        setPhase('part');
        actions.setReady(); // hero starts while the panels open
      }, t.part),
      window.setTimeout(() => setPhase('done'), t.done),
    ];
    return () => timers.forEach(clearTimeout);
  }, []);

  useEffect(() => {
    if (phase === 'part' || phase === 'done') document.documentElement.classList.remove('is-loading');
  }, [phase]);

  const skip = () => {
    setPhase('done');
    actions.setReady();
  };

  if (phase === 'done') return null;
  return (
    <div className={`preloader is-${phase}`} role="presentation">
      <div className="pl-panel pl-left" />
      <div className="pl-panel pl-right" />
      <div className="pl-mark">
        <div className="pl-logo" />
        <div className="pl-light" />
      </div>
      <button type="button" className="pl-skip" onClick={skip}>
        Skip intro
      </button>
    </div>
  );
}
