import React from 'react';
import { ArrowUp, Mail } from 'lucide-react';
import { config } from '../../data/config';
import { GithubIcon, LinkedinIcon, useCopy } from './ui';

const SiteFooter = () => {
  const c = useCopy();
  const socials = [
    { icon: GithubIcon, label: 'GitHub', href: `https://${config.github}` },
    { icon: LinkedinIcon, label: 'LinkedIn', href: `https://${config.linkedin}` },
    { icon: Mail, label: 'Email', href: `mailto:${config.email}` },
  ];
  return (
    <footer className="border-t border-line bg-ink">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <div>
          <p className="text-[15px] font-medium text-fg">{config.name}</p>
          <p className="mt-1 text-sm text-subtle">© {new Date().getFullYear()} HodalTech. {c.footer.rights}</p>
        </div>
        <ul className="flex items-center gap-2">
          {socials.map(({ icon: Icon, label, href }) => (
            <li key={label}>
              <a
                href={href}
                aria-label={label}
                target={href.startsWith('http') ? '_blank' : undefined}
                rel={href.startsWith('http') ? 'noopener noreferrer' : undefined}
                className="grid size-9 place-items-center rounded-md border border-line text-muted transition-colors duration-150 hover:border-line-strong hover:text-fg"
              >
                <Icon className="size-4" />
              </a>
            </li>
          ))}
          <li>
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              aria-label={c.footer.top}
              className="ml-2 grid size-9 place-items-center rounded-md border border-line text-muted transition-colors duration-150 hover:border-accent/50 hover:text-accent-strong"
            >
              <ArrowUp className="size-4" />
            </button>
          </li>
        </ul>
      </div>
    </footer>
  );
};

export default SiteFooter;
