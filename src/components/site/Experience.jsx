import React from 'react';
import { experience } from '../../data/config';
import { Accent, Reveal, Section, useCopy } from './ui';

const Experience = () => {
  const c = useCopy();
  return (
    <Section id="experience" label={c.experience.label} meta="2021—Now" title={<>{c.experience.title} <Accent>{c.experience.accent}</Accent></>}>
      <ol className="border-l border-line-strong">
        {experience.map((r, i) => (
          <Reveal as="li" key={r.role + r.company} className="relative pb-14 pl-8 last:pb-0 sm:pl-10">
            <span className={`absolute -left-[5px] top-2 size-[9px] rounded-full border ${i === 0 ? 'border-accent bg-accent' : 'border-line-strong bg-ink'}`} />
            <div className="grid gap-2 md:grid-cols-[1fr_auto] md:gap-8">
              <div>
                <h3 className="text-xl font-medium tracking-tight text-fg">{r.role}</h3>
                <p className="mt-1 text-[15px] text-muted">
                  {r.company} <span className="text-subtle">· {r.location} · {r.type}</span>
                </p>
              </div>
              <p className="font-mono text-[12px] text-subtle md:pt-1.5 md:text-right">{r.period}</p>
            </div>
            <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-muted">{r.description}</p>
            {r.achievements.length > 0 && <ul className="mt-4 max-w-2xl space-y-2.5">
              {r.achievements.map((p) => (
                <li key={p} className="flex gap-3 text-[15px] leading-relaxed text-fg/80">
                  <span className="mt-[11px] h-px w-3 shrink-0 bg-subtle" />
                  {p}
                </li>
              ))}
            </ul>}
          </Reveal>
        ))}
      </ol>
    </Section>
  );
};

export default Experience;
