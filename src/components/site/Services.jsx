import React from 'react';
import { Accent, Reveal, Section, useCopy } from './ui';

const Services = () => {
  const c = useCopy();
  return (
    <Section id="services" label={c.services.label} meta={c.services.meta} title={<>{c.services.title} <Accent>{c.services.accent}</Accent></>} intro={c.services.intro}>
      <ol className="grid gap-x-12 gap-y-14 sm:grid-cols-2">
        {c.services.items.map((s, i) => (
          <Reveal as="li" key={s.title} delay={(i % 2) * 100} className="group relative flex flex-col border-t border-line-strong pt-6">
            <span aria-hidden className="absolute -top-px left-0 h-px w-0 bg-accent transition-[width] duration-700 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:w-full" />
            <div className="flex items-baseline gap-4">
              <span className="font-mono text-[12px] text-accent">{String(i + 1).padStart(2, '0')}</span>
              <h3 className="text-xl font-medium tracking-tight text-fg">{s.title}</h3>
            </div>
            <p className="mt-3 pl-9 text-[15px] leading-relaxed text-muted">{s.summary}</p>
            <ul className="mt-5 space-y-2.5 pl-9">
              {s.points.map((p) => (
                <li key={p} className="flex gap-3 text-[14px] text-fg/85">
                  <span className="mt-[9px] h-px w-3 shrink-0 bg-subtle transition-colors group-hover:bg-accent" />
                  {p}
                </li>
              ))}
            </ul>
          </Reveal>
        ))}
      </ol>
    </Section>
  );
};

export default Services;
