import React, { lazy, Suspense, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { config } from '../data/config';
import SiteNavbar from '../components/site/SiteNavbar';
import Hero from '../components/site/Hero';
import About from '../components/site/About';
import Services from '../components/site/Services';
import Skills from '../components/site/Skills';
import Work from '../components/site/Work';
import Process from '../components/site/Process';
import Experience from '../components/site/Experience';
import Shipped from '../components/site/Shipped';
import Now from '../components/site/Now';
import Faq from '../components/site/Faq';
import Contact from '../components/site/Contact';
import SiteFooter from '../components/site/SiteFooter';
import CommandPalette from '../components/site/CommandPalette';
import ParticleField from '../components/site/ParticleField';
import { shouldPlayIntro } from '../components/intro/shouldPlay';
import { setIntroOpen as shareIntroOpen } from '../components/archer/introState';

// The intro (and Three.js) only download when the intro actually plays.
const CinematicIntro = lazy(() => import('../components/intro/CinematicIntro'));

const HomePage = () => {
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [introOpen, setIntroOpen] = useState(shouldPlayIntro);
  // Remount the hero when the intro ends so its entrance plays in view.
  const [heroKey, setHeroKey] = useState(0);
  const { hash } = useLocation();

  // Let the archer companion step aside while the intro plays.
  useEffect(() => {
    shareIntroOpen(introOpen);
    return () => shareIntroOpen(false);
  }, [introOpen]);

  // Arriving at /#contact (e.g. from a case study) should land on that section.
  useEffect(() => {
    if (!hash) return undefined;
    const t = setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView(), 80);
    return () => clearTimeout(t);
  }, [hash]);

  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: config.name,
    url: 'https://hodalmuheto.zebracode.app/',
    jobTitle: config.title,
    email: `mailto:${config.email}`,
    address: { '@type': 'PostalAddress', addressLocality: 'Kigali', addressCountry: 'RW' },
    knowsAbout: ['Software Engineering', 'Artificial Intelligence', 'Web Development', 'UI/UX Design', 'React', 'Node.js', 'Spring Boot', 'Cloud Computing'],
    image: 'https://res.cloudinary.com/dqd87p5cz/image/upload/v1774207737/HodalTechLogo_xrm8ah.png',
    sameAs: [`https://${config.github}`, `https://${config.linkedin}`],
  };

  return (
    <div className="portfolio min-h-screen overflow-x-clip bg-ink font-geist text-fg antialiased">
      <Helmet>
        <title>Muheto Hodal | Software Engineer & AI Specialist in Kigali</title>
        <script type="application/ld+json">{JSON.stringify(structuredData)}</script>
      </Helmet>
      <a href="#about" className="sr-only z-[200] rounded-md bg-accent px-3 py-2 text-accent-ink focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        Skip to content
      </a>
      <ParticleField />
      <SiteNavbar onHome onOpenPalette={() => setPaletteOpen(true)} />
      <main className="relative z-10">
        <Hero key={heroKey} onReplayIntro={() => setIntroOpen(true)} />
        <About />
        <Services />
        <Skills />
        <Work />
        <Process />
        <Experience />
        <Shipped />
        <Now />
        <Faq />
        <Contact />
      </main>
      <div className="relative z-10"><SiteFooter /></div>
      <CommandPalette open={paletteOpen} setOpen={setPaletteOpen} />
      {introOpen && (
        <Suspense fallback={<div className="fixed inset-0 z-[300] bg-[#040a14]" aria-hidden />}>
          <CinematicIntro
            onClose={() => {
              setIntroOpen(false);
              setHeroKey((k) => k + 1);
            }}
          />
        </Suspense>
      )}
    </div>
  );
};

export default HomePage;
