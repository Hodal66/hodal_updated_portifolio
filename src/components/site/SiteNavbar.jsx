import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, ChevronDown, Menu, MessageCircle, Search, X } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import LanguageFlag from '../LanguageFlag';
import { useCopy } from './ui';
import CvButton from './CvButton';
import TalkWithMe, { openTalk } from './TalkWithMe';
import SoundToggle from './SoundToggle';
import ThemeSwitcher from './ThemeSwitcher';

export const NAV_SECTIONS = ['about', 'services', 'work', 'experience', 'contact'];

const useActiveSection = (enabled) => {
  const [active, setActive] = useState('');
  useEffect(() => {
    if (!enabled || typeof IntersectionObserver === 'undefined') return undefined;
    const els = ['top', ...NAV_SECTIONS].map((id) => document.getElementById(id)).filter(Boolean);
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.id);
        });
      },
      { rootMargin: '-45% 0px -50% 0px' }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [enabled]);
  return active;
};

const useScrollProgress = () => {
  const [p, setP] = useState(0);
  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setP(max > 0 ? Math.min(1, window.scrollY / max) : 0);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);
  return p;
};

const SiteNavbar = ({ onHome = true, onOpenPalette }) => {
  const [open, setOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const langRef = useRef(null);
  const { language, changeLanguage, languages } = useLanguage();
  const c = useCopy();
  const active = useActiveSection(onHome);
  const progress = useScrollProgress();
  const href = (id) => (onHome ? `#${id}` : `/#${id}`);

  useEffect(() => {
    const close = (e) => {
      if (langRef.current && !langRef.current.contains(e.target)) setLangOpen(false);
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  useEffect(() => {
    const onResize = () => window.innerWidth >= 768 && setOpen(false);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const iconBtn =
    'grid size-9 place-items-center rounded-md border border-line-strong text-muted transition-colors duration-150 hover:border-fg/30 hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40';

  return (
    <header className="sticky top-0 z-50 border-b border-line/80 bg-ink/75 backdrop-blur-xl">
      <div
        aria-hidden
        className="absolute bottom-[-1px] left-0 h-px origin-left bg-accent transition-transform duration-150"
        style={{ transform: `scaleX(${progress})`, width: '100%' }}
      />
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8" aria-label="Main">
        <a href={onHome ? '#top' : '/'} className="group flex items-center gap-3">
          <span aria-hidden className="grid size-8 place-items-center rounded-md border border-line-strong bg-raised font-mono text-[13px] font-medium text-accent-strong transition-colors group-hover:border-accent/50">
            H/
          </span>
          <span className="flex flex-col leading-none">
            <span className="text-[15px] font-semibold tracking-tight text-fg">HodalTech</span>
            <span className="mt-1 text-[11px] text-subtle">Hodal Muheto</span>
          </span>
          <span className="sr-only">, home</span>
        </a>

        <ul className="hidden items-center gap-1 lg:flex">
          {NAV_SECTIONS.map((id) => (
            <li key={id}>
              <a
                href={href(id)}
                aria-current={active === id ? 'true' : undefined}
                className={`relative rounded-md px-3 py-2 text-sm transition-colors duration-150 hover:text-fg ${active === id ? 'text-fg' : 'text-muted'}`}
              >
                {c.nav[id]}
                {active === id && (
                  <motion.span
                    layoutId="nav-active-rule"
                    transition={{ type: 'spring', stiffness: 420, damping: 36 }}
                    className="absolute inset-x-3 -bottom-[13px] h-px bg-accent"
                  />
                )}
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenPalette}
            className="hidden h-9 items-center gap-2 rounded-md border border-line-strong px-2.5 text-sm text-muted transition-colors hover:border-fg/30 hover:text-fg lg:inline-flex"
            aria-label={c.nav.search}
          >
            <Search className="size-3.5" />
            <kbd className="font-mono text-[11px] text-subtle">⌘K</kbd>
          </button>

          <div className="relative hidden sm:block" ref={langRef}>
            <button
              type="button"
              onClick={() => setLangOpen((o) => !o)}
              className={`${iconBtn} w-auto grid-flow-col gap-1.5 px-2.5 font-mono text-[12px] uppercase`}
              aria-haspopup="listbox"
              aria-expanded={langOpen}
              aria-label={`${c.palette.language}: ${languages.find((l) => l.code === language)?.name ?? language}`}
            >
              <LanguageFlag code={language} />
              <span className="hidden xl:inline">{language}</span>
              <ChevronDown className={`size-3 transition-transform ${langOpen ? 'rotate-180' : ''}`} />
            </button>
            <AnimatePresence>
              {langOpen && (
                <motion.ul
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.15 }}
                  role="listbox"
                  className="absolute right-0 top-full mt-2 w-48 overflow-hidden rounded-lg border border-line-strong bg-surface p-1 shadow-2xl shadow-black/30"
                >
                  {languages.map((l) => (
                    <li key={l.code}>
                      <button
                        type="button"
                        role="option"
                        aria-selected={language === l.code}
                        onClick={() => {
                          changeLanguage(l.code);
                          setLangOpen(false);
                        }}
                        className={`flex w-full items-center gap-3 rounded-md px-3 py-2 text-left text-sm transition-colors hover:bg-raised ${language === l.code ? 'text-fg' : 'text-muted'}`}
                      >
                        <LanguageFlag code={l.code} />
                        <span className="truncate">{l.name}</span>
                        {language === l.code && <Check className="ml-auto size-3.5 text-accent" />}
                      </button>
                    </li>
                  ))}
                </motion.ul>
              )}
            </AnimatePresence>
          </div>

          <SoundToggle />
          <ThemeSwitcher />

          <CvButton variant="nav" />

          <button
            type="button"
            onClick={() => openTalk()}
            aria-label={c.nav.talk}
            className="group relative inline-flex h-9 items-center gap-2 whitespace-nowrap rounded-md bg-accent px-2.5 text-sm font-semibold text-accent-ink transition-colors duration-150 hover:bg-accent-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 sm:px-3.5"
          >
            <span className="relative hidden size-2 sm:flex">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-accent-ink/40 motion-reduce:hidden" />
              <span className="relative inline-flex size-2 rounded-full bg-accent-ink/80" />
            </span>
            <MessageCircle className="size-4 sm:hidden" />
            <span className="hidden sm:inline">{c.nav.talk}</span>
          </button>

          <button
            type="button"
            aria-label={open ? c.nav.close : c.nav.menu}
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
            className={`${iconBtn} lg:hidden`}
          >
            {open ? <X className="size-4" /> : <Menu className="size-4" />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
            className="absolute inset-x-0 top-full max-h-[calc(100vh-4rem)] overflow-y-auto border-y border-line bg-ink px-5 pb-5 shadow-2xl shadow-black/30 lg:hidden"
          >
            <ul className="flex flex-col py-2">
              {NAV_SECTIONS.map((id) => (
                <li key={id}>
                  <a href={href(id)} onClick={() => setOpen(false)} className="block border-b border-line py-3 text-[15px] text-muted hover:text-fg">
                    {c.nav[id]}
                  </a>
                </li>
              ))}
            </ul>
            <div className="mt-3 flex gap-2">
              {languages.map((l) => (
                <button
                  key={l.code}
                  type="button"
                  onClick={() => changeLanguage(l.code)}
                  aria-label={l.name}
                  aria-pressed={language === l.code}
                  className={`flex min-w-0 flex-1 items-center justify-center gap-1.5 rounded-md border py-2 font-mono text-[12px] uppercase ${language === l.code ? 'border-accent/50 text-accent-strong' : 'border-line-strong text-muted'}`}
                >
                  <LanguageFlag code={l.code} />
                  {l.code}
                </button>
              ))}
            </div>
            <CvButton variant="menu" onDone={() => setOpen(false)} />
            <button
              type="button"
              onClick={() => { setOpen(false); openTalk(); }}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-md bg-accent py-2.5 text-sm font-semibold text-accent-ink"
            >
              <MessageCircle className="size-4" />
              {c.nav.talk}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
      <TalkWithMe />
    </header>
  );
};

export default SiteNavbar;
