import React from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { Icon } from '@iconify/react';
import { useLanguage } from '../contexts/LanguageContext';
import { motion, AnimatePresence } from 'framer-motion';
import { viewVariants, EASE_OUT } from '../lib/motion';
import SiteFooter from '../components/site/SiteFooter';
const authBg = "https://res.cloudinary.com/dqd87p5cz/image/upload/v1774207738/auth-side-logo_zmvqbu.jpg";

const AuthLayout = () => {
  const { t } = useLanguage();
  const location = useLocation();

  return (
    <div className="portfolio flex min-h-screen bg-ink font-geist text-fg antialiased">
      {/* Left Side - Form Container */}
      <div className="relative flex w-full flex-1 flex-col justify-center overflow-hidden px-4 py-12 sm:px-6 lg:w-1/2 lg:flex-none lg:px-20 xl:px-24">
        <div aria-hidden className="bg-hairline-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_70%_60%_at_30%_0%,black,transparent)]" />
        <div aria-hidden className="pointer-events-none absolute -top-40 left-[5%] h-[360px] w-[520px] rounded-full bg-accent/10 blur-[120px]" />
        
        {/* Back to Home Button (Shared) */}
        <Link 
          to="/" 
          className="group absolute left-8 top-8 z-10 flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-subtle transition-colors hover:text-fg"
        >
          <Icon icon="fluent:arrow-left-24-regular" className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
          {t('auth.backToHome')}
        </Link>
        
        {/* Animated Outlet */}
        <div className="mx-auto w-full max-w-sm lg:w-96 relative">
          <AnimatePresence mode="wait">
            <motion.div key={location.pathname} variants={viewVariants} initial="initial" animate="animate" exit="exit" className="w-full">
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Right Side - Image */}
      <div className="hidden lg:block relative w-0 flex-1">
        <motion.div
          initial={{ opacity: 0, scale: 1.04 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.2, ease: EASE_OUT }}
          className="absolute inset-0 h-full w-full overflow-hidden border-l border-line"
        >
          <img
            className="absolute inset-0 h-full w-full object-cover"
            src={authBg}
            alt="Authentication Background"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
          <div className="absolute inset-x-10 bottom-10 font-geist text-white">
            <p className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-white/70">
              <span className="h-px w-5 bg-accent" /> HodalTech · Kigali
            </p>
            <p className="mt-3 max-w-md text-2xl font-medium leading-snug tracking-[-0.02em]">
              Projects, messages and meetings, <span className="font-serif font-normal italic text-[#5eead4]">in one place.</span>
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default AuthLayout;
