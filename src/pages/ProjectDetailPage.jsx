import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, Globe } from 'lucide-react';
import { getOptimizedImageUrl } from '../services/api';
import SiteNavbar from '../components/site/SiteNavbar';
import SiteFooter from '../components/site/SiteFooter';
import CommandPalette from '../components/site/CommandPalette';
import { ProjectImage, StatusBadge, useProjects } from '../components/site/Work';
import { Accent, GithubIcon, Label, Reveal, useCopy, useLocalizedField } from '../components/site/ui';

// Private-network links and the lapsed hodaltech.space domain would send visitors to dead pages.
const DEAD_LINK = /\/\/(192\.168\.|10\.|127\.|localhost|[^/]*hodaltech\.space)/;
const LINK_ICON = { github: GithubIcon };

function Block({ label, children }) {
  return (
    <Reveal as="section" className="grid gap-6 border-t border-line py-14 lg:grid-cols-[200px_1fr] lg:gap-16">
      <Label label={label} className="pt-1.5" />
      <div className="min-w-0">{children}</div>
    </Reveal>
  );
}

const Paragraphs = ({ text }) =>
  String(text || '')
    .split(/\n\s*\n/)
    .filter(Boolean)
    .map((p, i) => (
      <p key={i} className="mb-5 max-w-3xl text-[17px] leading-relaxed text-muted last:mb-0">{p.trim()}</p>
    ));

const ProjectDetailPage = () => {
  const { slug } = useParams();
  const c = useCopy();
  const lf = useLocalizedField();
  const { projects, loading } = useProjects();
  const [paletteOpen, setPaletteOpen] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  const index = projects.findIndex((p) => p.slug === slug);
  const project = projects[index];
  const prev = index > 0 ? projects[index - 1] : null;
  const next = index >= 0 && index < projects.length - 1 ? projects[index + 1] : null;

  const shell = (children) => (
    <div className="portfolio min-h-screen overflow-x-clip bg-ink font-geist text-fg antialiased">
      <SiteNavbar onHome={false} onOpenPalette={() => setPaletteOpen(true)} />
      {children}
      <SiteFooter />
      <CommandPalette open={paletteOpen} setOpen={setPaletteOpen} />
    </div>
  );

  if (!project) {
    if (loading) {
      return shell(
        <main className="mx-auto grid min-h-[60vh] max-w-6xl place-items-center px-5" aria-busy="true">
          <p className="font-mono text-[12px] uppercase tracking-[0.14em] text-subtle">{c.project.loading}</p>
        </main>
      );
    }
    return shell(
      <main className="mx-auto flex min-h-[60vh] max-w-6xl flex-col items-start justify-center px-5 py-24 sm:px-8">
        <Label label="404" />
        <h1 className="mt-6 text-5xl font-semibold tracking-[-0.04em]">{c.project.notFound}</h1>
        <p className="mt-4 max-w-md text-muted">{c.project.notFoundBody}</p>
        <Link to="/#work" className="mt-8 inline-flex items-center gap-2 rounded-md bg-accent px-5 py-3 text-sm font-semibold text-accent-ink hover:bg-accent-strong">
          <ArrowLeft className="size-4" /> {c.project.home}
        </Link>
      </main>
    );
  }

  const title = lf(project, 'title');
  const description = lf(project, 'description');
  const gallery = (project.images || []).filter((img) => !img.isFeatured && img.url);
  const featured = project.images?.find((img) => img.isFeatured)?.url || project.image;
  const localizedMetrics = lf(project, 'metrics');
  const metrics = localizedMetrics && typeof localizedMetrics === 'object' ? Object.entries(localizedMetrics) : [];
  const features = lf(project, 'features') || [];
  const architecture = lf(project, 'architecture') || [];
  const lessons = lf(project, 'lessons') || [];
  const links = project.links && typeof project.links === 'object' ? Object.entries(project.links).filter(([, url]) => url && /^https?:\/\//.test(url) && !DEAD_LINK.test(url)) : [];
  const facts = [
    [c.project.role, lf(project, 'role')],
    [c.project.year, project.year],
    [c.project.duration, lf(project, 'duration')],
    [c.project.team, lf(project, 'team')],
  ].filter(([, v]) => v);

  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: title,
    description,
    author: { '@type': 'Person', name: 'Muheto Hodal' },
    keywords: (project.tech || []).join(', '),
    ...(project.links?.github ? { codeRepository: project.links.github } : {}),
  };

  return shell(
    <main>
      <Helmet>
        <title>{`${title} | Muheto Hodal`}</title>
        <meta name="description" content={description.substring(0, 160)} />
        <meta property="og:title" content={`${title} | Muheto Hodal`} />
        <meta property="og:description" content={description.substring(0, 160)} />
        {featured?.startsWith('http') && <meta property="og:image" content={getOptimizedImageUrl(featured, 1200)} />}
        <script type="application/ld+json">{JSON.stringify(structuredData)}</script>
      </Helmet>

      <section className="relative overflow-hidden border-b border-line">
        <div aria-hidden className="bg-hairline-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_70%_60%_at_30%_0%,black,transparent)]" />
        <div className="relative mx-auto max-w-6xl px-5 pb-14 pt-12 sm:px-8 md:pt-20">
          <Link to="/#work" className="inline-flex items-center gap-2 font-mono text-[12px] uppercase tracking-[0.14em] text-subtle transition-colors hover:text-fg">
            <ArrowLeft className="size-3.5" /> {c.project.back}
          </Link>
          <div className="mt-10 flex flex-wrap items-center gap-3 font-mono text-[11px] uppercase tracking-[0.12em] text-subtle">
            <span>{lf(project, 'category')}</span>
            <span className="h-3 w-px bg-line-strong" />
            <span>{project.year}</span>
            <StatusBadge status={project.status} />
          </div>
          <h1 className="mt-6 max-w-4xl text-[clamp(2.5rem,6vw,4.75rem)] font-semibold leading-[1] tracking-[-0.04em]">{title}</h1>
          {lf(project, 'subtitle') && (
            <p className="mt-5 max-w-3xl text-2xl font-medium tracking-[-0.02em] text-fg/85">
              <Accent>{lf(project, 'subtitle')}</Accent>
            </p>
          )}
          <p className="mt-6 max-w-2xl text-[17px] leading-relaxed text-muted">{description}</p>

          {links.length > 0 && (
            <div className="mt-8 flex flex-wrap gap-3">
              {links.map(([key, url], i) => {
                const Icon = LINK_ICON[key] || Globe;
                return (
                  <a
                    key={key}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex items-center gap-2 rounded-md px-4 py-2.5 text-sm font-medium transition-colors ${
                      i === 0 ? 'bg-accent text-accent-ink hover:bg-accent-strong' : 'border border-line-strong text-fg hover:border-fg/30 hover:bg-raised'
                    }`}
                  >
                    <Icon className="size-4" /> <span>{c.project.linkLabels?.[key] || key}</span> <ArrowUpRight className="size-3.5" />
                  </a>
                );
              })}
            </div>
          )}

          {facts.length > 0 && (
            <dl className="mt-14 grid grid-cols-2 border-t border-line md:grid-cols-4">
              {facts.map(([k, v], i) => (
                <div key={k} className={`pt-5 ${i > 0 ? 'md:border-l md:border-line md:pl-6' : ''} ${i % 2 === 1 ? 'border-l border-line pl-6 md:pl-6' : ''} ${i >= 2 ? 'max-md:mt-5 max-md:border-t max-md:pt-5' : ''}`}>
                  <dt className="font-mono text-[11px] uppercase tracking-[0.12em] text-subtle">{k}</dt>
                  <dd className="mt-2 text-[15px] text-fg">{v}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <Reveal className="py-14">
          <div className="overflow-hidden rounded-xl border border-line">
            <ProjectImage project={{ ...project, image: featured }} className="aspect-[16/8]" width={1600} />
          </div>
        </Reveal>

        {metrics.length > 0 && (
          <Reveal className="mb-14">
            <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line bg-line md:grid-cols-4">
              {metrics.map(([key, data]) => (
                <div key={key} className="bg-ink p-6">
                  <dd className="text-3xl font-semibold tracking-tight text-fg sm:text-4xl">{typeof data === 'object' ? data.value : data}</dd>
                  <dt className="mt-2 text-sm text-muted">{typeof data === 'object' ? data.label : key}</dt>
                </div>
              ))}
            </dl>
          </Reveal>
        )}

        {lf(project, 'overview') && <Block label={c.project.overview}><Paragraphs text={lf(project, 'overview')} /></Block>}

        {(lf(project, 'challenge') || lf(project, 'solution')) && (
          <Block label={`${c.project.challenge} / ${c.project.solution}`}>
            <div className="grid gap-10 md:grid-cols-2">
              {lf(project, 'challenge') && (
                <div>
                  <h2 className="mb-4 text-xl font-medium text-fg">{c.project.challenge}</h2>
                  <Paragraphs text={lf(project, 'challenge')} />
                </div>
              )}
              {lf(project, 'solution') && (
                <div>
                  <h2 className="mb-4 text-xl font-medium text-fg">{c.project.solution}</h2>
                  <Paragraphs text={lf(project, 'solution')} />
                </div>
              )}
            </div>
          </Block>
        )}

        {features.length > 0 && (
          <Block label={c.project.features}>
            <ol className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
              {features.map((f, i) => (
                <li key={i} className="border-t border-line-strong pt-5">
                  <div className="flex items-baseline gap-3">
                    <span className="font-mono text-[12px] text-accent">{String(i + 1).padStart(2, '0')}</span>
                    <h3 className="text-[17px] font-medium text-fg">{f.title}</h3>
                  </div>
                  <p className="mt-2 pl-8 text-[15px] leading-relaxed text-muted">{f.description}</p>
                </li>
              ))}
            </ol>
          </Block>
        )}

        {(architecture.length > 0 || project.tech?.length > 0) && (
          <Block label={architecture.length ? c.project.architecture : c.project.stack}>
            {architecture.length > 0 && (
              <dl className="divide-y divide-line border-y border-line">
                {architecture.map((a, i) => (
                  <div key={i} className="grid gap-1 py-4 sm:grid-cols-[180px_1fr] sm:gap-6">
                    <dt className="font-mono text-[12px] uppercase tracking-[0.12em] text-subtle">{a.layer}</dt>
                    <dd className="text-[15px] text-fg">{a.tech}</dd>
                  </div>
                ))}
              </dl>
            )}
            {project.tech?.length > 0 && (
              <ul className="mt-8 flex flex-wrap gap-2">
                {project.tech.map((t) => (
                  <li key={t} className="rounded-md border border-line-strong bg-surface px-3 py-1.5 font-mono text-[12px] text-fg/85">{t}</li>
                ))}
              </ul>
            )}
          </Block>
        )}

        {gallery.length > 0 && (
          <Block label={c.project.gallery}>
            <div className="grid gap-4 sm:grid-cols-2">
              {gallery.map((img, i) => (
                <a key={i} href={img.url} target="_blank" rel="noopener noreferrer" className="group block overflow-hidden rounded-xl border border-line">
                  <img src={getOptimizedImageUrl(img.url, 900)} alt={`${title}, ${c.project.screenshot} ${i + 1}`} loading="lazy" className="aspect-[16/10] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
                </a>
              ))}
            </div>
          </Block>
        )}

        {lessons.length > 0 && (
          <Block label={c.project.lessons}>
            <ul className="space-y-3">
              {lessons.map((l, i) => (
                <li key={i} className="flex gap-3 text-[16px] leading-relaxed text-fg/85">
                  <Check className="mt-1 size-4 shrink-0 text-accent" /> {l}
                </li>
              ))}
            </ul>
          </Block>
        )}

        <nav className="grid gap-4 border-t border-line py-14 sm:grid-cols-2" aria-label={c.project.moreProjects}>
          {prev ? (
            <Link to={`/project/${prev.slug}`} className="group rounded-xl border border-line bg-surface p-6 transition-colors hover:border-line-strong">
              <span className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-subtle"><ArrowLeft className="size-3.5" /> {c.project.prev}</span>
              <span className="mt-3 block text-lg font-medium text-fg group-hover:text-accent-strong">{lf(prev, 'title')}</span>
            </Link>
          ) : <span />}
          {next && (
            <Link to={`/project/${next.slug}`} className="group rounded-xl border border-line bg-surface p-6 text-right transition-colors hover:border-line-strong">
              <span className="flex items-center justify-end gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-subtle">{c.project.next} <ArrowRight className="size-3.5" /></span>
              <span className="mt-3 block text-lg font-medium text-fg group-hover:text-accent-strong">{lf(next, 'title')}</span>
            </Link>
          )}
        </nav>
      </div>

      <section className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-5 py-16 sm:px-8 md:flex-row md:items-center">
          <div>
            <h2 className="text-3xl font-semibold tracking-[-0.03em]">{c.project.cta}</h2>
            <p className="mt-2 text-muted">{c.project.ctaBody}</p>
          </div>
          <Link to="/#contact" className="inline-flex items-center gap-2 whitespace-nowrap rounded-md bg-accent px-5 py-3 text-sm font-semibold text-accent-ink hover:bg-accent-strong">
            {c.project.ctaButton} <ArrowRight className="size-4" />
          </Link>
        </div>
      </section>
    </main>
  );
};

export default ProjectDetailPage;
