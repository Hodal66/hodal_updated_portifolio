import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowDown, ArrowRight, MapPin } from 'lucide-react';
import { config, techStack, stats as baseStats, projects } from '../../data/config';
import { withFeaturedProjects } from '../../data/featuredProjects';
import { KigaliClock } from '../../hooks/useKigaliTime';
import { useCopy, SplitText } from './ui';
import CvButton from './CvButton';
import PrecisionTarget from './PrecisionTarget';

/** Counts up to a stat like "15+" once it scrolls into view. */
function CountUp({ value }) {
  const target = parseInt(value, 10) || 0;
  const suffix = String(value).replace(/^\d+/, '');
  const [n, setN] = useState(target);
  const ref = useRef(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (reduce || typeof IntersectionObserver === 'undefined') return undefined;
    // The real number is in the HTML. It only counts up when it scrolls into
    // view later; if it is already on screen at load it simply stays put.
    let raf;
    let first = true;
    const io = new IntersectionObserver(([e]) => {
      const wasFirst = first;
      first = false;
      if (!e.isIntersecting) return;
      io.disconnect();
      if (wasFirst) return;
      const start = performance.now();
      const tick = (t) => {
        const k = Math.min(1, (t - start) / 1100);
        setN(Math.round(target * (1 - Math.pow(1 - k, 3))));
        if (k < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    });
    if (ref.current) io.observe(ref.current);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [target, reduce]);

  return (
    <span ref={ref} className="tabular-nums">
      {n}
      <span className="text-accent">{suffix}</span>
    </span>
  );
}

const caseStudies = withFeaturedProjects(projects).length;
const stats = baseStats.map((s) => (s.key === 'caseStudies' ? { ...s, value: String(caseStudies) } : s));

const Hero = ({ onReplayIntro, animateIn = false }) => {
  // The first paint comes from static HTML, so it must be visible straight
  // away; the entrance only plays when the hero remounts after the intro.
  const reduce = useReducedMotion() || !animateIn;
  const c = useCopy();
  const rise = (i) => ({
    initial: reduce ? false : { opacity: 0, y: 12 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.5, delay: 0.05 + i * 0.07, ease: [0.23, 1, 0.32, 1] },
  });

  return (
    <section id="top" className="relative overflow-hidden border-b border-line">
      <div aria-hidden className="bg-hairline-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_70%_60%_at_30%_0%,black,transparent)]" />
      <div aria-hidden className="pointer-events-none absolute -top-40 left-[10%] h-[420px] w-[620px] rounded-full bg-accent/10 blur-[120px]" />

      <div className="relative mx-auto grid max-w-6xl gap-14 px-5 pb-16 pt-16 sm:px-8 md:pt-28 lg:grid-cols-[1fr_340px] lg:items-end lg:gap-16">
        <div>
          <motion.div {...rise(0)} className="flex flex-wrap items-center gap-3">
            <a
              href="#contact"
              className="inline-flex items-center gap-2 rounded-full border border-accent/25 bg-accent/[0.06] py-1 pl-2 pr-3 text-[13px] text-accent-strong transition-colors hover:border-accent/50"
            >
              <span className="relative flex size-2">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-accent opacity-60 motion-reduce:hidden" />
                <span className="relative inline-flex size-2 rounded-full bg-accent" />
              </span>
              {c.hero.available}
            </a>
            <span className="inline-flex items-center gap-2 font-mono text-[12px] tracking-wide text-subtle">
              <span className="sr-only">{c.hero.kigaliTime}:</span>
              <span aria-hidden className="uppercase text-muted">Kigali</span>
              <KigaliClock className="tabular-nums text-fg/85" />
              <span>GMT+2</span>
            </span>
          </motion.div>

          <h1 className="mt-8 text-[clamp(2.75rem,8vw,5.75rem)] font-semibold leading-[0.95] tracking-[-0.04em] text-fg">
            <SplitText text={config.name} delay={0.12} stagger={0.09} animate={!reduce} />
          </h1>

          <motion.p {...rise(2)} className="mt-5 text-lg text-muted sm:text-xl">
            {c.hero.role}
          </motion.p>

          <motion.p {...rise(3)} className="mt-8 max-w-xl text-[2rem] font-medium leading-[1.1] tracking-[-0.03em] text-fg/90 sm:text-[2.5rem]">
            {c.hero.lead} <span className="font-serif font-normal italic tracking-normal text-accent-strong">{c.hero.accent}</span>
          </motion.p>

          {c.hero.description && (
            <motion.p {...rise(3)} className="mt-6 max-w-xl text-[15px] leading-relaxed text-muted sm:text-base">
              {c.hero.description}
            </motion.p>
          )}

          <motion.div {...rise(4)} className="mt-10 flex flex-wrap items-center gap-3">
            <a
              href="#work"
              className="group inline-flex items-center gap-2 whitespace-nowrap rounded-md bg-accent px-5 py-3 text-sm font-semibold text-accent-ink transition-colors duration-150 hover:bg-accent-strong"
            >
              {c.hero.viewWork}
              <ArrowRight className="size-4 transition-transform duration-150 group-hover:translate-x-0.5" />
            </a>
            <a
              href="#contact"
              className="inline-flex items-center whitespace-nowrap rounded-md border border-line-strong px-5 py-3 text-sm font-medium text-fg transition-colors duration-150 hover:border-fg/30 hover:bg-raised"
            >
              {c.hero.getInTouch}
            </a>
            <CvButton variant="hero" />
          </motion.div>
        </div>

        <motion.div {...rise(5)} className="flex flex-col gap-4">
        <PrecisionTarget onReplay={onReplayIntro} />
        <aside data-spotlight className="spotlight rounded-xl border border-line bg-surface/80 p-5 backdrop-blur-sm">
          <div className="flex items-center justify-between font-mono text-[11px] text-subtle">
            <span>~/hodal/stack</span>
            <span className="flex items-center gap-1">
              <MapPin className="size-3" /> Kigali, RW
            </span>
          </div>
          <ul className="mt-4 flex flex-wrap gap-2">
            {techStack.map((s) => (
              <li key={s} className="rounded-md border border-line-strong bg-raised px-2.5 py-1 font-mono text-[12px] text-fg/85">
                {s}
              </li>
            ))}
          </ul>
          <p className="mt-5 border-t border-line pt-4 text-[13px] leading-relaxed text-muted">{c.hero.stackNote}</p>
        </aside>
        </motion.div>
      </div>

      <div className="relative mx-auto max-w-6xl px-5 pb-16 sm:px-8">
        <dl className="grid grid-cols-2 border-t border-line md:grid-cols-4">
          {stats.map((s, i) => (
            <div
              key={s.key}
              className={`pb-2 pt-6 ${i % 2 === 1 ? 'border-l border-line pl-6' : ''} ${i >= 2 ? 'max-md:mt-6 max-md:border-t max-md:border-line' : ''} md:pl-6 md:first:pl-0 ${i > 0 ? 'md:border-l md:border-line' : ''}`}
            >
              <dt className="sr-only">{c.hero.stats[s.key]}</dt>
              <dd className="text-4xl font-semibold tracking-tight text-fg sm:text-5xl">
                <CountUp value={s.value} />
              </dd>
              <dd className="mt-2 text-sm text-muted" aria-hidden="true">{c.hero.stats[s.key]}</dd>
            </div>
          ))}
        </dl>
        <a href="#about" className="mt-12 hidden items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-subtle transition-colors hover:text-fg md:inline-flex">
          <ArrowDown className="size-3.5 animate-bounce motion-reduce:animate-none" /> {c.hero.scroll}
        </a>
      </div>
    </section>
  );
};

export default Hero;
