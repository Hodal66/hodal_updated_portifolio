import React, { useState } from 'react';
import { useCopy } from './ui';

// Ring radii in the SVG's 200x200 space, centre first.
const BAND = 17;
const RADII = [0, 1, 2, 3, 4].map((i) => BAND / 2 + i * BAND);

/**
 * The target from the intro, now interactive: each ring names one dimension
 * of the work. Rings respond to hover, keyboard focus and taps.
 */
const PrecisionTarget = ({ onReplay }) => {
  const c = useCopy();
  const t = c.intro;
  const [active, setActive] = useState(0);

  return (
    <div data-spotlight className="spotlight rounded-xl border border-line bg-surface/80 p-5 backdrop-blur-sm">
      <div className="flex items-center justify-between font-mono text-[11px] text-subtle">
        <span>~/hodal/{t.ringsTitle.toLowerCase().replace(/\s+/g, '-')}</span>
        {onReplay && (
          <button type="button" onClick={onReplay} className="rounded px-1 uppercase tracking-[0.12em] text-muted transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40">
            {t.replay}
          </button>
        )}
      </div>

      <div className="relative mx-auto mt-3 aspect-square w-full max-w-[240px]">
        <svg viewBox="-100 -100 200 200" className="size-full overflow-visible" role="group" aria-label={t.ringsTitle}>
          <defs>
            <radialGradient id="ptCore">
              <stop offset="0" stopColor="rgb(var(--c-accent-strong))" stopOpacity="0.9" />
              <stop offset="1" stopColor="rgb(var(--c-accent))" stopOpacity="0" />
            </radialGradient>
          </defs>
          <g className="target-spin" aria-hidden>
            {Array.from({ length: 60 }, (_, i) => (
              <line key={i} x1="0" y1={-96} x2="0" y2={i % 5 === 0 ? -91 : -93.5} stroke="rgb(var(--c-subtle))" strokeWidth="0.8" transform={`rotate(${i * 6})`} />
            ))}
          </g>
          {/* Rings, outermost first so inner rings sit on top. */}
          {[...RADII].reverse().map((r, ri) => {
            const i = RADII.length - 1 - ri;
            const on = active === i;
            return (
              <circle
                key={i}
                r={r}
                fill="none"
                stroke={on ? 'rgb(var(--c-accent))' : 'rgb(var(--c-fg))'}
                strokeOpacity={on ? 0.32 : 0.06 + (i % 2) * 0.06}
                strokeWidth={i === 0 ? BAND : BAND - 1}
                tabIndex={0}
                role="button"
                aria-pressed={on}
                aria-label={`${t.ring} ${i + 1}: ${t.rings[i]}`}
                onMouseEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                onClick={() => setActive(i)}
                className="cursor-crosshair outline-none transition-[stroke,stroke-opacity] duration-200 focus-visible:[stroke-opacity:0.45]"
                style={{ pointerEvents: 'stroke' }}
              />
            );
          })}
          {RADII.map((r, i) => (
            <circle key={`l${i}`} aria-hidden r={r + BAND / 2} fill="none" stroke={active >= i ? 'rgb(var(--c-accent))' : 'rgb(var(--c-line-strong))'} strokeOpacity={active >= i ? 0.8 : 1} strokeWidth="0.7" className="pointer-events-none transition-[stroke] duration-200" />
          ))}
          <circle aria-hidden r="18" fill="url(#ptCore)" opacity={active === 0 ? 0.8 : 0.35} className="pointer-events-none transition-opacity" />
          {/* The arrow, end-on, in the centre. */}
          <g aria-hidden className="pointer-events-none">
            <circle r="2.6" fill="rgb(var(--c-fg))" />
            {[0, 120, 240].map((a) => (
              <line key={a} x1="0" y1="-3" x2="0" y2="-10" stroke="rgb(var(--c-accent))" strokeWidth="1.6" strokeLinecap="round" transform={`rotate(${a})`} />
            ))}
          </g>
        </svg>
      </div>

      <div className="mt-4 border-t border-line pt-4" aria-live="polite">
        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-subtle">
          {t.ring} 0{active + 1} / 05
        </p>
        <p className="mt-1 text-lg font-semibold tracking-tight text-fg">{t.rings[active]}</p>
        <p className="mt-1 text-[12px] text-muted">{t.ringsHint}</p>
      </div>
    </div>
  );
};

export default PrecisionTarget;
