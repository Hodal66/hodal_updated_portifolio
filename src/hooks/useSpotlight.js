import { useEffect } from 'react';

/**
 * One pointer listener for the whole app. Any element marked `data-spotlight`
 * gets --spot-x / --spot-y set to the pointer position inside it, which the
 * `.spotlight` class in index.css turns into a soft accent glow that follows
 * the cursor. Touch and reduced-motion users get the plain card.
 */
export function useSpotlight() {
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const fine = window.matchMedia?.('(hover: hover) and (pointer: fine)');
    const calm = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!fine?.matches || calm?.matches) return undefined;

    let frame = 0;
    let last = null;
    const onMove = (e) => {
      last = e;
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const el = last.target instanceof Element ? last.target.closest('[data-spotlight]') : null;
        if (!el) return;
        const r = el.getBoundingClientRect();
        el.style.setProperty('--spot-x', `${last.clientX - r.left}px`);
        el.style.setProperty('--spot-y', `${last.clientY - r.top}px`);
      });
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      cancelAnimationFrame(frame);
    };
  }, []);
}
