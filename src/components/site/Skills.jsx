import React from 'react';
import { Boxes, Database, Layout, Server } from 'lucide-react';
import { skills } from '../../data/config';
import { Accent, Reveal, Section, useCopy } from './ui';

const KEYS = ['frontend', 'backend', 'data', 'devops'];
const ICONS = [Layout, Server, Database, Boxes];

const Skills = () => {
  const c = useCopy();
  const groups = Object.values(skills);
  return (
    <Section id="skills" label={c.skills.label} meta={c.skills.meta} title={<>{c.skills.title} <Accent>{c.skills.accent}</Accent></>} intro={c.skills.intro}>
      <Reveal className="grid overflow-hidden rounded-xl border border-line sm:grid-cols-2">
        {groups.map((g, i) => {
          const Icon = ICONS[i] || Boxes;
          const copy = c.skills.groups[KEYS[i]] || {};
          return (
            <div
              key={KEYS[i] || i}
              data-spotlight
              className={`spotlight flex flex-col bg-surface/50 p-6 sm:p-8 ${i > 0 ? 'border-t border-line' : ''} ${i === 1 ? 'sm:border-t-0' : ''} ${i % 2 === 1 ? 'sm:border-l' : ''}`}
            >
              <div className="flex items-center gap-3">
                <span className="grid size-9 place-items-center rounded-md border border-line-strong bg-raised text-accent">
                  <Icon className="size-4" />
                </span>
                <h3 className="text-[17px] font-medium text-fg">{copy.name}</h3>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-muted">{copy.note}</p>
              <ul className="mt-6 flex flex-wrap gap-2">
                {g.items.map((s) => (
                  <li key={s.name} className="rounded-md border border-line-strong bg-ink px-3 py-1.5 text-[13px] text-fg/90 transition-colors hover:border-accent/40">
                    {s.name}
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </Reveal>
    </Section>
  );
};

export default Skills;
