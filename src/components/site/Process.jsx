import React from 'react';
import { Accent, Reveal, Section, useCopy } from './ui';

const Process = () => {
  const c = useCopy();
  return (
    <Section id="process" label={c.process.label} meta={c.process.meta} title={<>{c.process.title} <Accent>{c.process.accent}</Accent></>} intro={c.process.intro}>
      <ol className="relative grid gap-10 md:grid-cols-4 md:gap-6">
        <span aria-hidden className="absolute left-0 right-0 top-[15px] hidden h-px bg-line-strong md:block" />
        {c.process.steps.map((s, i) => (
          <Reveal as="li" key={s.title} delay={i * 90} className="relative flex gap-5 md:flex-col md:gap-0">
            <span className="relative z-10 grid size-8 shrink-0 place-items-center rounded-full border border-line-strong bg-ink font-mono text-[12px] text-accent">
              {i + 1}
            </span>
            <div className="md:mt-6">
              <h3 className="text-lg font-medium text-fg">{s.title}</h3>
              <p className="mt-2 text-[14px] leading-relaxed text-muted">{s.body}</p>
              <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.12em] text-subtle">→ {s.out}</p>
            </div>
          </Reveal>
        ))}
      </ol>
    </Section>
  );
};

export default Process;
