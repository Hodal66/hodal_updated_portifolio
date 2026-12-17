import React from 'react';
import { nowUpdated } from '../../data/config';
import { useLanguage } from '../../contexts/LanguageContext';
import { Accent, Reveal, Section, useCopy } from './ui';

const Now = () => {
  const c = useCopy();
  const { language } = useLanguage();
  let date = nowUpdated;
  try {
    date = new Intl.DateTimeFormat(language === 'rw' ? 'en' : language, { month: 'long', year: 'numeric' }).format(new Date(nowUpdated));
  } catch { /* keep ISO */ }
  return (
    <Section id="now" label={c.now.label} meta={`${c.now.meta} ${date}`} title={<>{c.now.title} <Accent>{c.now.accent}</Accent></>}>
      <Reveal>
        <dl className="grid gap-px overflow-hidden rounded-xl border border-line bg-line md:grid-cols-3">
          {c.now.items.map((it) => (
            <div key={it.label} className="flex flex-col bg-ink p-6 sm:p-7">
              <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-accent">{it.label}</dt>
              <dd className="mt-4 text-lg font-medium leading-snug text-fg">{it.title}</dd>
              <dd className="mt-3 text-[14px] leading-relaxed text-muted">{it.body}</dd>
            </div>
          ))}
        </dl>
      </Reveal>
    </Section>
  );
};

export default Now;
