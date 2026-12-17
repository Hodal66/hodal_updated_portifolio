import React, { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../../contexts/LanguageContext';
import { siteCopy } from '../../translations/site';
import { motion, useReducedMotion } from 'framer-motion';
import { EASE_OUT } from '../../lib/motion';

/** Copy for the current language, with English as the fallback. */
export function useCopy() {
  const { language } = useLanguage();
  return siteCopy[language] || siteCopy.en;
}

/** Fade-and-rise when the element scrolls into view. Respects reduced motion. */
export function Reveal({ children, className = '', delay = 0, as: Tag = 'div' }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    if (typeof IntersectionObserver === 'undefined' || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      setShown(true);
      return undefined;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        // Show when it enters the viewport, or if we've already scrolled past it (e.g. jumped via a nav link).
        if (entry.isIntersecting || entry.boundingClientRect.top < 0) {
          setShown(true);
          io.disconnect();
        }
      },
      { rootMargin: '0px 0px -8% 0px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <Tag
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition-[opacity,transform,filter] duration-[900ms] ease-[cubic-bezier(0.23,1,0.32,1)] ${shown ? 'translate-y-0 opacity-100 blur-0' : 'translate-y-6 opacity-0 blur-[2px]'} ${className}`}
    >
      {children}
    </Tag>
  );
}

/** Splits a line into words that rise out of a mask one after another. */
export function SplitText({ text, className = '', delay = 0, stagger = 0.06 }) {
  const reduce = useReducedMotion();
  const words = String(text).split(' ');
  return (
    <span className={className} aria-label={text} role="text">
      {words.map((w, i) => (
        <span key={i} aria-hidden className="inline-block overflow-hidden pb-[0.08em] align-bottom">
          <motion.span
            className="inline-block will-change-transform"
            initial={reduce ? false : { y: '105%' }}
            animate={{ y: '0%' }}
            transition={{ duration: 0.9, delay: delay + i * stagger, ease: EASE_OUT }}
          >
            {w}
            {i < words.length - 1 ? '\u00a0' : ''}
          </motion.span>
        </span>
      ))}
    </span>
  );
}

/** Small uppercase mono label with an accent rule. */
export function Label({ label, meta, className = '' }) {
  return (
    <p className={`flex flex-wrap content-start items-center self-start gap-x-2 gap-y-1 font-mono text-[11px] uppercase tracking-[0.14em] text-subtle ${className}`}>
      <span className="h-px w-5 bg-accent" />
      <span className="text-fg/80">{label}</span>
      {meta && <span>/ {meta}</span>}
    </p>
  );
}

/** The serif-italic accent words used inside headings. */
export function Accent({ children }) {
  return <span className="font-serif font-normal italic tracking-normal text-accent-strong">{children}</span>;
}

/** Editorial section frame: a label column on the left, content on the right. */
export function Section({ id, label, meta, title, intro, children, aside }) {
  return (
    <section id={id} className="scroll-mt-16 border-b border-line">
      <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 md:py-28">
        <div className="grid gap-6 lg:grid-cols-[200px_1fr] lg:gap-16">
          <Label label={label} meta={meta} className="pt-2 lg:sticky lg:top-24 lg:self-start" />
          <div className="min-w-0">
            <Reveal>
              <div className="flex flex-wrap items-end justify-between gap-6">
                <h2 className="max-w-3xl text-[2.25rem] font-semibold leading-[1.05] tracking-[-0.035em] text-fg sm:text-[3.25rem]">
                  {title}
                </h2>
                {aside}
              </div>
              {intro && <p className="mt-5 max-w-2xl text-[17px] leading-relaxed text-muted">{intro}</p>}
            </Reveal>
            <div className="mt-14">{children}</div>
          </div>
        </div>
      </div>
    </section>
  );
}

export const GithubIcon = ({ className = 'size-4' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
    <path d="M12 .5C5.65.5.5 5.65.5 12a11.5 11.5 0 0 0 7.86 10.92c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.04 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.58.23 2.75.11 3.04.74.81 1.19 1.83 1.19 3.09 0 4.41-2.69 5.39-5.25 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
  </svg>
);

export const LinkedinIcon = ({ className = 'size-4' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
    <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z" />
  </svg>
);

/** Localised field from a project, e.g. titleFr, falling back to the English field. */
export function useLocalizedField() {
  const { language } = useLanguage();
  return (obj, field) => {
    if (!obj || !field) return '';
    if (language === 'en') return obj[field] || '';
    const key = field + language.charAt(0).toUpperCase() + language.slice(1);
    return obj[key] || obj[field] || '';
  };
}
