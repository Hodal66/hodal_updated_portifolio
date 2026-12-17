import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Icon } from '@iconify/react';
import { EASE_OUT, fadeRise, stagger } from '../../lib/motion';

/**
 * Building blocks for dashboard pages. They use the same tokens, type and motion
 * as the public site (ink/surface/line, mono eyebrows, soft rise-in), so the
 * admin area reads as part of the same product.
 */

/** Mono uppercase eyebrow with the accent rule, as on the public site. */
export function Eyebrow({ children, className = '' }) {
  return (
    <p className={`flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-subtle ${className}`}>
      <span className="h-px w-5 bg-accent" />
      {children}
    </p>
  );
}

/** Page heading: eyebrow, title, description and optional actions on the right. */
export function PageHeader({ eyebrow, title, description, actions }) {
  return (
    <motion.header variants={fadeRise} className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6">
      <div className="min-w-0">
        {eyebrow && <Eyebrow className="mb-3">{eyebrow}</Eyebrow>}
        <h1 className="text-[1.75rem] font-semibold leading-tight tracking-[-0.03em] text-fg sm:text-[2.125rem]">{title}</h1>
        {description && <p className="mt-2 max-w-2xl text-[15px] text-muted">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </motion.header>
  );
}

/** Container that staggers its direct motion children in. */
export function Stagger({ children, className = '', gap = 0.06, delay = 0, as = 'div' }) {
  const Comp = motion[as] || motion.div;
  return (
    <Comp variants={stagger(gap, delay)} initial="initial" animate="animate" className={className}>
      {children}
    </Comp>
  );
}

/** A bordered surface. `interactive` adds the lift and cursor glow used on site cards. */
export function Panel({ children, className = '', interactive = false, as = 'div', ...rest }) {
  const Comp = motion[as] || motion.div;
  return (
    <Comp
      variants={fadeRise}
      data-spotlight={interactive ? '' : undefined}
      className={`panel ${interactive ? 'spotlight panel-hover' : ''} ${className}`}
      {...rest}
    >
      {children}
    </Comp>
  );
}

/** Panel heading row. */
export function PanelHeader({ title, meta, action }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
      <div className="flex items-baseline gap-3">
        <h3 className="text-[15px] font-semibold tracking-tight text-fg">{title}</h3>
        {meta && <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-subtle">{meta}</span>}
      </div>
      {action}
    </div>
  );
}

/** Animated number: counts up from 0 to `value` when it changes. Non-numbers render as-is. */
export function CountUp({ value, duration = 900 }) {
  const reduce = useReducedMotion();
  const numeric = typeof value === 'number' && Number.isFinite(value);
  const [n, setN] = useState(numeric && !reduce ? 0 : value);
  const from = useRef(0);

  useEffect(() => {
    if (!numeric || reduce) {
      setN(value);
      return undefined;
    }
    let raf;
    const start = performance.now();
    const a = from.current;
    const tick = (t) => {
      const k = Math.min(1, (t - start) / duration);
      const eased = 1 - Math.pow(1 - k, 3);
      setN(Math.round(a + (value - a) * eased));
      if (k < 1) raf = requestAnimationFrame(tick);
      else from.current = value;
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, numeric, reduce, duration]);

  return <span className="tabular-nums">{numeric ? n.toLocaleString() : value}</span>;
}

/** Key metric tile. */
export function StatCard({ title, value, icon, trend, loading, index = 0 }) {
  return (
    <Panel interactive className="p-5">
      <div className="flex items-start justify-between">
        <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-subtle">
          {String(index + 1).padStart(2, '0')} · {title}
        </span>
        <span className="grid size-8 place-items-center rounded-md border border-line-strong bg-raised text-accent">
          <Icon icon={icon} width="16" />
        </span>
      </div>
      <div className="mt-6 flex items-end justify-between gap-2">
        {loading ? (
          <div className="skeleton h-9 w-20 rounded-md" />
        ) : (
          <p className="text-[2.25rem] font-semibold leading-none tracking-[-0.03em] text-fg">
            <CountUp value={value} />
          </p>
        )}
        {trend !== undefined && !loading && (
          <span className={`rounded-md px-1.5 py-0.5 font-mono text-[11px] ${trend >= 0 ? 'bg-accent/10 text-accent' : 'bg-rose-500/10 text-rose-500'}`}>
            {trend >= 0 ? '+' : ''}
            {trend}%
          </span>
        )}
      </div>
    </Panel>
  );
}

/** Friendly empty state. */
export function EmptyState({ icon = 'fluent:sparkle-24-regular', title, hint }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
      <motion.span
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.5, ease: EASE_OUT }}
        className="grid size-11 place-items-center rounded-full border border-dashed border-line-strong text-subtle"
      >
        <Icon icon={icon} width="20" />
      </motion.span>
      <p className="mt-4 text-sm font-medium text-fg">{title}</p>
      {hint && <p className="mt-1 text-[13px] text-subtle">{hint}</p>}
    </div>
  );
}

/** Primary and secondary buttons that match the site's CTAs. */
export const buttonClass = {
  primary:
    'inline-flex items-center justify-center gap-2 rounded-md bg-accent px-4 py-2 text-sm font-semibold text-accent-ink transition-colors duration-150 hover:bg-accent-strong disabled:opacity-50',
  secondary:
    'inline-flex items-center justify-center gap-2 rounded-md border border-line-strong px-4 py-2 text-sm font-medium text-fg transition-colors duration-150 hover:border-fg/30 hover:bg-raised disabled:opacity-50',
};
