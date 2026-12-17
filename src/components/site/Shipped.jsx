import React, { useEffect, useState } from 'react';
import { ArrowUpRight, GitFork, Star } from 'lucide-react';
import { config } from '../../data/config';
import { useLanguage } from '../../contexts/LanguageContext';
import { Accent, GithubIcon, Reveal, Section, useCopy } from './ui';
import { ContributionCalendar, ProfileStats, useGithubActivity } from './GithubActivity';

const USER = (config.github || 'github.com/Hodal66').split('/').pop();
const CACHE_KEY = `gh-repos-${USER}`;
const CACHE_MS = 30 * 60 * 1000;

const LANG_COLORS = {
  TypeScript: '#3178c6', JavaScript: '#f1e05a', Java: '#b07219', HTML: '#e34c26', CSS: '#663399',
  Python: '#3572A5', Shell: '#89e051', Vue: '#41b883', PHP: '#4F5D95', Dart: '#00B4AB', Go: '#00ADD8',
};

const toRepo = (d) => ({
  name: d.name, description: d.description, language: d.language, stars: d.stargazers_count,
  forks: d.forks_count, updated: d.pushed_at || d.updated_at, url: d.html_url,
});

function useRepos() {
  const [state, setState] = useState({ repos: [], status: 'loading' });
  useEffect(() => {
    let cancelled = false;
    try {
      const cached = JSON.parse(sessionStorage.getItem(CACHE_KEY) || 'null');
      if (cached && Date.now() - cached.at < CACHE_MS && cached.repos?.length) {
        setState({ repos: cached.repos, status: 'live' });
        return undefined;
      }
    } catch { /* ignore bad cache */ }
    fetch(`https://api.github.com/users/${USER}/repos?sort=pushed&per_page=30&type=owner`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((data) => {
        if (cancelled) return;
        const repos = (Array.isArray(data) ? data : []).filter((d) => !d.fork && !d.archived).slice(0, 6).map(toRepo);
        if (!repos.length) throw new Error('empty');
        setState({ repos, status: 'live' });
        try { sessionStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), repos })); } catch { /* quota */ }
      })
      .catch(() => !cancelled && setState({ repos: [], status: 'error' }));
    return () => { cancelled = true; };
  }, []);
  return state;
}

function useAgo() {
  const { language } = useLanguage();
  const locale = { en: 'en', fr: 'fr', sw: 'sw', rw: 'rw' }[language] || 'en';
  let rtf;
  try { rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' }); } catch { rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' }); }
  return (iso) => {
    const diff = (new Date(iso).getTime() - Date.now()) / 1000;
    if (Number.isNaN(diff)) return '';
    const units = [['year', 31536000], ['month', 2592000], ['week', 604800], ['day', 86400], ['hour', 3600], ['minute', 60]];
    for (const [unit, secs] of units) {
      if (Math.abs(diff) >= secs) return rtf.format(Math.round(diff / secs), unit);
    }
    return rtf.format(Math.round(diff), 'second');
  };
}

const Shipped = () => {
  const c = useCopy();
  const { repos, status } = useRepos();
  const ago = useAgo();
  const activity = useGithubActivity(USER);
  const profile = `https://github.com/${USER}`;

  return (
    <Section
      id="shipped"
      label={c.shipped.label}
      meta={status === 'live' ? c.shipped.live : c.shipped.meta}
      title={<>{c.shipped.title} <Accent>{c.shipped.accent}</Accent></>}
      intro={c.shipped.intro}
      aside={
        <a href={profile} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 whitespace-nowrap text-sm font-medium text-muted transition-colors duration-150 hover:text-fg">
          <GithubIcon className="size-4" />
          github.com/{USER}
          <ArrowUpRight className="size-3.5" />
        </a>
      }
    >
      {activity.status !== 'error' && (
        <div className="mb-14">
          <ProfileStats user={USER} profile={activity.profile} status={activity.status} />
          {activity.status === 'loading' && <div className="h-56 animate-pulse rounded-xl border border-line bg-surface/70" aria-label={c.shipped.loading} />}
          {activity.status === 'live' && activity.days.length > 0 && <ContributionCalendar user={USER} days={activity.days} />}
        </div>
      )}

      {status === 'loading' && (
        <ul className="divide-y divide-line border-y border-line" aria-label={c.shipped.loading}>
          {[0, 1, 2, 3].map((i) => (
            <li key={i} className="py-5">
              <div className="h-4 w-48 animate-pulse rounded bg-raised" />
              <div className="mt-2 h-3 w-80 max-w-full animate-pulse rounded bg-raised" />
            </li>
          ))}
        </ul>
      )}

      {status === 'error' && (
        <a href={profile} target="_blank" rel="noopener noreferrer" className="group flex items-center justify-between gap-6 rounded-xl border border-line bg-surface p-6 text-muted transition-colors hover:border-line-strong hover:text-fg">
          <span className="flex items-center gap-3"><GithubIcon className="size-5" /> {c.shipped.error}</span>
          <ArrowUpRight className="size-4 shrink-0" />
        </a>
      )}

      {status === 'live' && (
        <Reveal>
          <ul className="divide-y divide-line border-y border-line">
            {repos.map((r) => (
              <li key={r.name}>
                <a
                  href={r.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group grid gap-2 py-5 transition-colors duration-150 hover:bg-surface/60 sm:grid-cols-[1fr_auto] sm:items-center sm:gap-8 sm:px-3"
                >
                  <div className="min-w-0">
                    <p className="flex items-center gap-2 font-mono text-[15px] text-fg">
                      <span className="truncate">{r.name}</span>
                      <ArrowUpRight className="size-3.5 shrink-0 text-subtle opacity-0 transition-opacity duration-150 group-hover:opacity-100" />
                    </p>
                    <p className="mt-1 truncate text-sm text-muted">{r.description || c.shipped.noDescription}</p>
                  </div>
                  <div className="flex items-center gap-5 font-mono text-[12px] text-subtle">
                    {r.language && (
                      <span className="flex items-center gap-1.5 text-fg/75">
                        <span className="size-2 rounded-full" style={{ background: LANG_COLORS[r.language] || '#6b7177' }} />
                        {r.language}
                      </span>
                    )}
                    <span className="flex items-center gap-1" title="Stars"><Star className="size-3" />{r.stars}</span>
                    <span className="flex items-center gap-1" title="Forks"><GitFork className="size-3" />{r.forks}</span>
                    <span className="w-28 whitespace-nowrap text-right" title={`${c.shipped.updated} ${new Date(r.updated).toLocaleDateString()}`}>{ago(r.updated)}</span>
                  </div>
                </a>
              </li>
            ))}
          </ul>
        </Reveal>
      )}
    </Section>
  );
};

export default Shipped;
