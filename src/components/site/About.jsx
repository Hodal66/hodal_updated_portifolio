import React from 'react';
import { Mail, MapPin, Phone } from 'lucide-react';
import { config, education, certifications } from '../../data/config';
import { useLanguage } from '../../contexts/LanguageContext';
import { Accent, Reveal, Section, useCopy } from './ui';

const About = () => {
  const c = useCopy();
  const { t } = useLanguage();
  const info = [
    { icon: MapPin, label: c.about.location, value: config.location },
    { icon: Mail, label: c.about.email, value: config.email, href: `mailto:${config.email}` },
    { icon: Phone, label: c.about.phone, value: config.phone, href: `tel:${config.phone.replace(/\s/g, '')}` },
  ];

  return (
    <Section id="about" label={c.about.label} meta="Kigali, RW" title={<>{c.about.title} <Accent>{c.about.accent}</Accent></>}>
      <div className="grid gap-12 md:grid-cols-[1.4fr_1fr] md:gap-16">
        <Reveal className="space-y-5 text-[17px] leading-relaxed text-muted">
          <p>{t('about.bio1')}</p>
          <p>{t('about.bio2')}</p>
        </Reveal>

        <Reveal delay={100}>
          <dl className="divide-y divide-line border-y border-line">
            {info.map(({ icon: Icon, label, value, href }) => (
              <div key={label} className="flex items-center gap-4 py-4">
                <Icon className="size-4 shrink-0 text-subtle" />
                <dt className="w-24 shrink-0 text-sm text-subtle">{label}</dt>
                <dd className="min-w-0 truncate text-[15px] text-fg">
                  {href ? (
                    <a href={href} className="transition-colors duration-150 hover:text-accent-strong">{value}</a>
                  ) : (
                    value
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </div>

      <div className="mt-16 grid gap-12 md:grid-cols-2 md:gap-16">
        <Reveal>
          <h3 className="text-sm font-medium text-fg">{c.about.education}</h3>
          <ul className="mt-5 space-y-6">
            {education.map((e) => (
              <li key={e.degree} className="border-l border-line-strong pl-4">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-[15px] font-medium text-fg">{e.degree}</p>
                  <span
                    className={`rounded-full border px-2 py-px font-mono text-[10px] uppercase tracking-wider ${
                      e.status === 'In Progress' ? 'border-accent/30 text-accent-strong' : 'border-line-strong text-subtle'
                    }`}
                  >
                    {e.status === 'In Progress' ? c.about.inProgress : c.about.completed}
                  </span>
                </div>
                <p className="mt-1 text-sm text-muted">{e.institution}</p>
                <p className="mt-1 font-mono text-[12px] text-subtle">{e.period} · {e.focus}</p>
              </li>
            ))}
          </ul>
        </Reveal>
        <Reveal delay={100}>
          <h3 className="text-sm font-medium text-fg">{c.about.certifications}</h3>
          <ul className="mt-5 divide-y divide-line border-t border-line">
            {certifications.map((cert) => (
              <li key={cert.name} className="flex items-baseline justify-between gap-4 py-3">
                <span className="text-[15px] text-fg">{cert.name}</span>
                <span className="shrink-0 font-mono text-[12px] text-subtle">
                  {[cert.issuer, cert.year].filter(Boolean).join(' · ')}
                  {cert.url && (
                    <a href={cert.url} target="_blank" rel="noopener noreferrer" className="ml-3 text-accent-strong underline-offset-4 hover:underline">
                      {c.about.view}<span className="sr-only">: {cert.name}</span>
                    </a>
                  )}
                </span>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </Section>
  );
};

export default About;
