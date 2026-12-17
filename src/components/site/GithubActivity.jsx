import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useLanguage } from '../../contexts/LanguageContext';
import { Reveal, useCopy } from './ui';

const CACHE_MS = 30 * 60 * 1000;
const LOCALES = { en: 'en', fr: 'fr', sw: 'sw', rw: 'rw' };

const readCache = (key) => {
  try {
    const c = JSON.parse(sessionStorage.getItem(key) || 'null');
    return c && Date.now() - c.at < CACHE_MS ? c.data : null;
  } catch { return null; }
};
const writeCache = (key, data) => {
  try { sessionStorage.setItem(key, JSON.stringify({ at: Date.now(), data })); } catch { /* quota */ }
};
const getJson = (url) => fetch(url).then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))));

/** Contribution days: our own Vercel function first, a public mirror as the fallback (e.g. in local dev). */
async function loadContributions(user) {
  try {
    const d = await getJson(`/api/github-contributions?user=${encodeURIComponent(user)}`);
    if (Array.isArray(d.days) && d.days.length) return d.days;
    throw new Error('empty');
  } catch {
    const d = await getJson(`https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(user)}?y=last`);
    const days = (d.contributions || []).map(({ date, count, level }) => ({ date, count, level }));
    if (!days.length) throw new Error('empty');
    return days;
  }
}

export function useGithubActivity(user) {
  const [state, setState] = useState({ status: 'loading', days: [], profile: null });
  useEffect(() => {
    let cancelled = false;
    const key = `gh-activity-${user}`;
    const cached = readCache(key);
    if (cached) {
      setState({ status: 'live', ...cached });
      return undefined;
    }
    Promise.allSettled([
      loadContributions(user),
      getJson(`https://api.github.com/users/${encodeURIComponent(user)}`),
    ]).then(([days, profile]) => {
      if (cancelled) return;
      const data = {
        days: days.status === 'fulfilled' ? days.value : [],
        profile: profile.status === 'fulfilled'
          ? { repos: profile.value.public_repos, followers: profile.value.followers }
          : null,
      };
      if (!data.days.length && !data.profile) return setState({ status: 'error', days: [], profile: null });
      setState({ status: 'live', ...data });
      if (data.days.length && data.profile) writeCache(key, data);
      return undefined;
    });
    return () => { cancelled = true; };
  }, [user]);
  return state;
}

const parse = (iso) => new Date(`${iso}T00:00:00`);

function summarize(days) {
  const sorted = [...days].sort((a, b) => a.date.localeCompare(b.date));
  const total = sorted.reduce((s, d) => s + d.count, 0);
  let busiest = null;
  for (const d of sorted) if (!busiest || d.count > busiest.count) busiest = d;
  // Current streak: counts back from today, and today without commits yet doesn't break it.
  let streak = 0;
  for (let i = sorted.length - 1; i >= 0; i -= 1) {
    if (sorted[i].count > 0) streak += 1;
    else if (i === sorted.length - 1) continue;
    else break;
  }
  // Weeks as columns, Sunday on top, like GitHub.
  const weeks = [];
  let week = new Array(parse(sorted[0].date).getDay()).fill(null);
  for (const d of sorted) {
    week.push(d);
    if (week.length === 7) { weeks.push(week); week = []; }
  }
  if (week.length) weeks.push([...week, ...new Array(7 - week.length).fill(null)]);
  return { total, busiest, streak, weeks };
}

const LEVEL = ['bg-fg/[0.07]', 'bg-accent/30', 'bg-accent/55', 'bg-accent/80', 'bg-accent-strong'];

const Stat = ({ value, label }) => (
  <span className="flex items-baseline gap-2">
    <span className="font-semibold text-fg">{value}</span>
    <span className="text-subtle">{label}</span>
  </span>
);

export function ProfileStats({ user, profile, status }) {
  const c = useCopy().shipped;
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-4 font-mono text-[12px] uppercase tracking-[0.12em]">
      <div className="flex flex-wrap items-center gap-6">
        {profile ? (
          <>
            <Stat value={profile.repos} label={c.publicRepos} />
            <Stat value={profile.followers} label={c.followers} />
          </>
        ) : (
          <span className="text-subtle">@{user}</span>
        )}
      </div>
      {status === 'live' && (
        <span className="flex items-center gap-2 text-accent-strong">
          <span className="relative flex size-2">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-accent opacity-60 motion-reduce:hidden" />
            <span className="relative inline-flex size-2 rounded-full bg-accent" />
          </span>
          {c.live}
        </span>
      )}
    </div>
  );
}

export function ContributionCalendar({ user, days }) {
  const c = useCopy().shipped;
  const { language } = useLanguage();
  const locale = LOCALES[language] || 'en';
  const { total, busiest, streak, weeks } = useMemo(() => summarize(days), [days]);
  const nf = new Intl.NumberFormat(locale);
  const scroller = useRef(null);
  // On narrow screens the calendar scrolls; start on the most recent weeks.
  useEffect(() => { if (scroller.current) scroller.current.scrollLeft = scroller.current.scrollWidth; }, [weeks]);
  const fmtDay = (iso, opts) => {
    try { return parse(iso).toLocaleDateString(locale, opts); } catch { return parse(iso).toLocaleDateString('en', opts); }
  };
  const monthName = (iso) => fmtDay(iso, { month: 'short' });
  const dayName = (n) => fmtDay(['2026-12-13', '2026-12-14', '2026-12-15', '2026-12-16', '2026-12-17', '2026-12-18', '2026-12-19'][n], { weekday: 'short' });

  // A month label sits over the first week that starts in that month.
  let lastMonth = null;
  const months = weeks.map((wk) => {
    const first = wk.find(Boolean);
    const m = first ? first.date.slice(0, 7) : null;
    if (m && m !== lastMonth && parse(first.date).getDate() <= 7) {
      lastMonth = m;
      return monthName(first.date);
    }
    return '';
  });

  const tip = (d) => (d.count === 0
    ? c.noContributions.replace('{date}', fmtDay(d.date, { dateStyle: 'medium' }))
    : c.contributionsOn.replace('{n}', nf.format(d.count)).replace('{date}', fmtDay(d.date, { dateStyle: 'medium' })));

  const cols = { gridTemplateColumns: `repeat(${weeks.length}, minmax(9px, 1fr))` };

  return (
    <Reveal>
      <figure className="rounded-xl border border-line bg-surface/70 p-5 backdrop-blur-sm sm:p-7">
        <figcaption className="flex flex-wrap gap-x-7 gap-y-2 font-mono text-[12px] uppercase tracking-[0.12em]">
          <Stat value={nf.format(total)} label={c.inLastYear} />
          <Stat value={nf.format(streak)} label={c.dayStreak} />
          {busiest?.count > 0 && (
            <span className="flex items-baseline gap-2 text-subtle">
              {c.busiestDay} <span className="font-semibold text-fg">{nf.format(busiest.count)}</span> · {fmtDay(busiest.date, { dateStyle: 'medium' })}
            </span>
          )}
        </figcaption>

        <div ref={scroller} className="mt-6 overflow-x-auto pb-2 [scrollbar-width:thin]">
          <div className="grid min-w-[640px] grid-cols-[auto_1fr] gap-x-3">
            <span />
            <div className="grid gap-[3px] font-mono text-[11px] text-muted" style={cols} aria-hidden="true">
              {months.map((m, i) => <span key={i} className="h-5 overflow-visible whitespace-nowrap">{m}</span>)}
            </div>

            <div className="grid grid-rows-7 gap-[3px] font-mono text-[11px] text-muted" aria-hidden="true">
              {[0, 1, 2, 3, 4, 5, 6].map((n) => (
                <span key={n} className="flex items-center leading-none">{n % 2 === 1 ? dayName(n) : ''}</span>
              ))}
            </div>
            <div className="grid grid-flow-col grid-rows-7 gap-[3px]" style={cols} role="img" aria-label={`${nf.format(total)} ${c.inLastYear}`}>
              {weeks.flatMap((wk, wi) => wk.map((d, di) => (d ? (
                <span
                  key={d.date}
                  title={tip(d)}
                  style={{ animationDelay: `${wi * 12}ms` }}
                  className={`aspect-square rounded-[3px] ${LEVEL[Math.min(4, d.level)]} animate-[cellIn_.5s_ease-out_both] transition-transform duration-150 hover:scale-125 hover:ring-1 hover:ring-accent motion-reduce:animate-none`}
                />
              ) : <span key={`e-${wi}-${di}`} />)))}
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 font-mono text-[11px] uppercase tracking-[0.12em] text-subtle">
          <a href={`https://github.com/${user}`} target="_blank" rel="noopener noreferrer" className="normal-case tracking-normal text-fg/80 hover:text-accent-strong">@{user}</a>
          <span className="flex items-center gap-1.5" aria-hidden="true">
            {c.less}
            {LEVEL.map((cls) => <span key={cls} className={`size-[11px] rounded-[3px] ${cls}`} />)}
            {c.more}
          </span>
        </div>
      </figure>
    </Reveal>
  );
}
