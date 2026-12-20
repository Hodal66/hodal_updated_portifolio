import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { projects as staticProjects } from '../../data/config';
import { withFeaturedProjects } from '../../data/featuredProjects';
import { fetchProjects, getOptimizedImageUrl } from '../../services/api';
import { Accent, Reveal, Section, useCopy, useLocalizedField } from './ui';

const INITIAL = 5;

/** Projects from the API, falling back to the static list when the API is down or empty.
 * The ZEBRACODE products (SwiftMarket, ZEBRACODE) always come first. */
export function useProjects() {
  const [list, setList] = useState(() => withFeaturedProjects(staticProjects));
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let cancelled = false;
    fetchProjects()
      .then((data) => {
        if (!cancelled && Array.isArray(data) && data.length > 0) setList(withFeaturedProjects(data));
      })
      .catch(() => {})
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, []);
  return { projects: list, loading };
}

export function ProjectImage({ project, className = '', width = 900 }) {
  const src = project.image;
  const [failed, setFailed] = useState(false);
  if (src && src.startsWith('http') && !failed) {
    return (
      <div className={`relative overflow-hidden bg-raised ${className}`}>
        <img
          src={getOptimizedImageUrl(src, width)}
          alt={project.title}
          loading="lazy"
          onError={() => setFailed(true)}
          className="size-full object-cover opacity-90 transition-transform duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:scale-[1.03]"
        />
      </div>
    );
  }
  const initials = (project.title || '?').split(/\s+/).slice(0, 2).map((w) => w[0]).join('');
  return (
    <div className={`bg-hairline-grid relative grid place-items-center overflow-hidden bg-raised ${className}`}>
      <span className="font-serif text-6xl italic text-accent-strong/80">{initials}</span>
    </div>
  );
}

export function StatusBadge({ status }) {
  const c = useCopy();
  if (!status) return null;
  const live = status === 'Production';
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 font-mono text-[11px] normal-case tracking-normal ${live ? 'border-accent/30 text-accent-strong' : 'border-line-strong text-muted'}`}>
      <span className={`size-1.5 rounded-full ${live ? 'bg-accent' : 'bg-subtle'}`} />
      {c.status[status] || status || c.status.Completed}
    </span>
  );
}

function ProjectBody({ project: p, large }) {
  const c = useCopy();
  const lf = useLocalizedField();
  return (
    <div className={`flex flex-1 flex-col border-line ${large ? 'p-6 sm:p-8 md:border-l' : 'border-t p-6'}`}>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 font-mono text-[11px] uppercase tracking-[0.12em] text-subtle">
        <span>{lf(p, 'category')}</span>
        <span className="h-3 w-px bg-line-strong" />
        <span>{p.year}</span>
        <span className="ml-auto">
          <StatusBadge status={p.status} />
        </span>
      </div>
      <h3 className={`mt-5 font-semibold tracking-tight text-fg transition-colors group-hover:text-accent-strong ${large ? 'text-3xl' : 'text-xl'}`}>{lf(p, 'title')}</h3>
      {large && lf(p, 'subtitle') && <p className="mt-2 text-[15px] text-fg/80">{lf(p, 'subtitle')}</p>}
      <p className={`mt-3 text-[15px] leading-relaxed text-muted ${large ? '' : 'line-clamp-3'}`}>{lf(p, 'description')}</p>
      <ul className="mt-5 flex flex-wrap gap-1.5">
        {(p.tech || []).slice(0, large ? 6 : 4).map((t) => (
          <li key={t} className="rounded border border-line-strong px-2 py-0.5 font-mono text-[11px] text-fg/75">{t}</li>
        ))}
      </ul>
      <span className="mt-auto inline-flex items-center gap-1.5 self-start pt-8 text-sm font-medium text-fg transition-colors duration-150 group-hover:text-accent-strong">
        {c.work.caseStudy}
        <ArrowUpRight className="size-4 transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
      </span>
    </div>
  );
}

const Work = () => {
  const c = useCopy();
  const lf = useLocalizedField();
  const { projects, loading } = useProjects();
  const [filter, setFilter] = useState('all');
  const [showAll, setShowAll] = useState(false);

  const categories = useMemo(() => {
    const seen = new Map();
    projects.forEach((p) => {
      if (p.category && !seen.has(p.category)) seen.set(p.category, lf(p, 'category'));
    });
    return [...seen.entries()];
  }, [projects, lf]);

  const filtered = filter === 'all' ? projects : projects.filter((p) => p.category === filter);
  const visible = showAll || filter !== 'all' ? filtered : filtered.slice(0, INITIAL);
  const [featured, ...rest] = visible;
  const years = projects.map((p) => parseInt(String(p.year), 10)).filter(Boolean);
  const meta = years.length ? `${Math.min(...years)}—${String(new Date().getFullYear()).slice(2)}` : undefined;

  return (
    <Section id="work" label={c.work.label} meta={meta} title={<>{c.work.title} <Accent>{c.work.accent}</Accent></>} intro={c.work.intro}>
      {categories.length > 1 && (
        <div className="-mt-4 mb-10 flex flex-wrap gap-2" role="tablist" aria-label={c.work.filter}>
          {[['all', c.work.all], ...categories].map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={filter === key}
              onClick={() => setFilter(key)}
              className={`rounded-full border px-3.5 py-1.5 text-[13px] transition-colors ${
                filter === key ? 'border-accent/50 bg-accent/10 text-accent-strong' : 'border-line-strong text-muted hover:border-fg/30 hover:text-fg'
              }`}
            >
              {label}
              <span className="ml-1.5 font-mono text-[11px] text-subtle">
                {key === 'all' ? projects.length : projects.filter((p) => p.category === key).length}
              </span>
            </button>
          ))}
        </div>
      )}

      {loading && projects.length === 0 && <div className="h-64 animate-pulse rounded-xl border border-line bg-surface" />}

      {!featured && !loading && <p className="text-muted">{c.work.empty}</p>}

      {featured && (
        <Reveal>
          <Link
            to={`/project/${featured.slug}`}
            data-spotlight
            className="spotlight panel-hover group grid overflow-hidden rounded-xl border border-line bg-surface md:grid-cols-[1.35fr_1fr]"
          >
            <ProjectImage project={featured} className="aspect-[16/10] md:aspect-auto md:h-full" width={1200} />
            <ProjectBody project={featured} large />
          </Link>
        </Reveal>
      )}

      {rest.length > 0 && (
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          {rest.map((p, i) => (
            <Reveal key={p.slug || p._id || p.id} delay={(i % 2) * 100}>
              <Link
                to={`/project/${p.slug}`}
                data-spotlight
                className="spotlight panel-hover group flex h-full flex-col overflow-hidden rounded-xl border border-line bg-surface"
              >
                <ProjectImage project={p} className="aspect-[16/9]" />
                <ProjectBody project={p} />
              </Link>
            </Reveal>
          ))}
        </div>
      )}

      {filter === 'all' && filtered.length > INITIAL && (
        <div className="mt-10 flex justify-center">
          <button
            type="button"
            onClick={() => setShowAll((s) => !s)}
            className="inline-flex items-center gap-2 rounded-md border border-line-strong px-5 py-2.5 text-sm font-medium text-fg transition-colors hover:border-fg/30 hover:bg-raised"
          >
            {showAll ? c.work.showLess : `${c.work.showAll} (${filtered.length})`}
          </button>
        </div>
      )}
    </Section>
  );
};

export default Work;
