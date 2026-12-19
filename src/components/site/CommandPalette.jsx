import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Copy, Download, Globe, Hash, MessageCircle, Moon, Search } from 'lucide-react';
import { config } from '../../data/config';
import { useTheme } from '../../contexts/ThemeContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { GithubIcon, useCopy } from './ui';
import { downloadCv } from './CvButton';
import { openTalk } from './TalkWithMe';

const SECTIONS = ['about', 'services', 'skills', 'work', 'process', 'experience', 'shipped', 'now', 'faq', 'contact'];

/** ⌘K / Ctrl+K command palette: jump to sections, switch theme or language, copy email. */
const CommandPalette = ({ open, setOpen }) => {
  const c = useCopy();
  const navigate = useNavigate();
  const { toggleTheme } = useTheme();
  const { languages, changeLanguage } = useLanguage();
  const [q, setQ] = useState('');
  const [idx, setIdx] = useState(0);
  const inputRef = useRef(null);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((o) => !o);
      }
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [setOpen]);

  useEffect(() => {
    if (open) {
      setQ('');
      setIdx(0);
      setTimeout(() => inputRef.current?.focus(), 10);
    }
  }, [open]);

  const sectionName = (id) =>
    ({ skills: c.skills.label, process: c.process.label, shipped: c.shipped.label, now: c.now.label, faq: c.faq.label }[id] || c.nav[id] || id);

  const items = useMemo(() => {
    const go = (id) => () => {
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
      else navigate(`/#${id}`);
    };
    return [
      ...SECTIONS.map((id) => ({ id: `s-${id}`, group: c.palette.sections, label: sectionName(id), icon: Hash, run: go(id) })),
      { id: 'theme', group: c.palette.actions, label: c.palette.theme, icon: Moon, run: toggleTheme },
      {
        id: 'cv',
        group: c.palette.actions,
        label: c.cv.download,
        icon: Download,
        run: () =>
          downloadCv().then((ok) => {
            if (!ok) window.location.href = `mailto:${config.email}?subject=${encodeURIComponent(c.cv.subject)}`;
          }),
      },
      { id: 'copy', group: c.palette.actions, label: `${c.palette.copyEmail} (${config.email})`, icon: Copy, run: () => navigator.clipboard?.writeText(config.email).catch(() => {}) },
      { id: 'gh', group: c.palette.actions, label: c.palette.github, icon: GithubIcon, run: () => window.open(`https://${config.github}`, '_blank', 'noopener') },
      { id: 'talk', group: c.palette.actions, label: c.palette.talk, icon: MessageCircle, run: () => openTalk() },
      ...languages.map((l) => ({ id: `l-${l.code}`, group: c.palette.language, label: l.name, icon: Globe, run: () => changeLanguage(l.code) })),
    ];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [c, languages]);

  const filtered = items.filter((it) => it.label.toLowerCase().includes(q.trim().toLowerCase()));

  const run = (it) => {
    setOpen(false);
    setTimeout(() => it.run(), 50);
  };

  const onKeyDown = (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setIdx((i) => Math.min(filtered.length - 1, i + 1)); }
    if (e.key === 'ArrowUp') { e.preventDefault(); setIdx((i) => Math.max(0, i - 1)); }
    if (e.key === 'Enter' && filtered[idx]) { e.preventDefault(); run(filtered[idx]); }
  };

  let lastGroup = null;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[100] flex items-start justify-center bg-black/50 px-4 pt-[14vh] backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          onMouseDown={() => setOpen(false)}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={c.nav.search}
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
            onMouseDown={(e) => e.stopPropagation()}
            className="portfolio w-full max-w-lg overflow-hidden rounded-xl border border-line-strong bg-surface font-geist text-fg shadow-2xl shadow-black/40"
          >
            <div className="flex items-center gap-3 border-b border-line px-4">
              <Search className="size-4 text-subtle" />
              <input
                ref={inputRef}
                value={q}
                onChange={(e) => { setQ(e.target.value); setIdx(0); }}
                onKeyDown={onKeyDown}
                placeholder={c.palette.placeholder}
                className="h-12 flex-1 bg-transparent text-[15px] text-fg placeholder:text-subtle focus:outline-none"
                aria-label={c.palette.placeholder}
              />
              <kbd className="rounded border border-line-strong px-1.5 py-0.5 font-mono text-[10px] text-subtle">ESC</kbd>
            </div>
            <ul className="max-h-[50vh] overflow-y-auto p-2" role="listbox">
              {filtered.length === 0 && <li className="px-3 py-6 text-center text-sm text-subtle">{c.palette.empty}</li>}
              {filtered.map((it, i) => {
                const header = it.group !== lastGroup ? it.group : null;
                lastGroup = it.group;
                const Icon = it.icon;
                return (
                  <React.Fragment key={it.id}>
                    {header && <li className="px-3 pb-1 pt-3 font-mono text-[10px] uppercase tracking-[0.14em] text-subtle">{header}</li>}
                    <li role="option" aria-selected={i === idx}>
                      <button
                        type="button"
                        onMouseEnter={() => setIdx(i)}
                        onClick={() => run(it)}
                        className={`flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left text-sm ${i === idx ? 'bg-raised text-fg' : 'text-muted'}`}
                      >
                        <Icon className="size-4 shrink-0 text-subtle" />
                        <span className="flex-1 truncate">{it.label}</span>
                        {i === idx && <ArrowRight className="size-3.5 text-accent" />}
                      </button>
                    </li>
                  </React.Fragment>
                );
              })}
            </ul>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default CommandPalette;
