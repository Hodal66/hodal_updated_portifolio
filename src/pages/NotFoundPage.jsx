import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { ArrowLeft } from 'lucide-react';
import SiteNavbar from '../components/site/SiteNavbar';
import SiteFooter from '../components/site/SiteFooter';
import CommandPalette from '../components/site/CommandPalette';
import { Label, useCopy } from '../components/site/ui';

/** Shown for any address the site doesn't know, instead of a blank screen. */
const NotFoundPage = () => {
  const c = useCopy();
  const [paletteOpen, setPaletteOpen] = useState(false);

  return (
    <div className="portfolio min-h-screen overflow-x-clip bg-ink font-geist text-fg antialiased">
      <Helmet>
        <title>{`${c.project.pageNotFound} | Muheto Hodal`}</title>
        <meta name="robots" content="noindex" />
      </Helmet>
      <SiteNavbar onHome={false} onOpenPalette={() => setPaletteOpen(true)} />
      <main className="mx-auto flex min-h-[60vh] max-w-6xl flex-col items-start justify-center px-5 py-24 sm:px-8">
        <Label label="404" />
        <h1 className="mt-6 text-5xl font-semibold tracking-[-0.04em]">{c.project.pageNotFound}</h1>
        <p className="mt-4 max-w-md text-muted">{c.project.pageNotFoundBody}</p>
        <Link to="/" className="mt-8 inline-flex items-center gap-2 rounded-md bg-accent px-5 py-3 text-sm font-semibold text-accent-ink hover:bg-accent-strong">
          <ArrowLeft className="size-4" /> {c.project.home}
        </Link>
      </main>
      <SiteFooter />
      <CommandPalette open={paletteOpen} setOpen={setPaletteOpen} />
    </div>
  );
};

export default NotFoundPage;
