import React, { useEffect, useState } from 'react';
import { Outlet, Navigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import Sidebar from '../components/dashboard/Sidebar';
import Navbar from '../components/dashboard/Navbar';
import IncomingCallModal from '../components/dashboard/IncomingCallModal';
import { useAuth } from '../contexts/AuthContext';
import { viewVariants } from '../lib/motion';

const FULL_BLEED = ['/dashboard/messages'];

const DashboardLayout = () => {
  const { user, loading, isAuthenticated } = useAuth();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  // Close the mobile drawer whenever the page changes.
  useEffect(() => setMobileOpen(false), [location.pathname]);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-ink">
        <div className="relative h-[2px] w-40 overflow-hidden rounded-full bg-line">
          <span className="absolute inset-y-0 left-0 w-1/3 animate-loader rounded-full bg-accent" />
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  const fullBleed = FULL_BLEED.includes(location.pathname) || location.pathname.startsWith('/dashboard/meeting/');

  return (
    <div className="portfolio flex min-h-screen bg-ink font-geist text-fg antialiased">
      <Sidebar userRole={user?.roles?.[0] || 'user'} user={user} mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />
      <div className="relative flex min-w-0 flex-1 flex-col">
        {/* Same hairline grid and accent glow as the site's hero, kept faint */}
        <div aria-hidden className="bg-hairline-grid pointer-events-none absolute inset-x-0 top-0 h-[360px] opacity-60 [mask-image:radial-gradient(ellipse_70%_100%_at_50%_0%,black,transparent)]" />
        <div aria-hidden className="pointer-events-none absolute -top-32 right-[10%] h-[300px] w-[520px] rounded-full bg-accent/[0.07] blur-[110px]" />

        <Navbar user={user} onOpenMenu={() => setMobileOpen(true)} />
        <main className={`relative flex-1 overflow-y-auto ${fullBleed ? 'p-0' : 'px-4 py-6 sm:px-6 lg:px-10 lg:py-10'}`}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={location.pathname}
              variants={viewVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              className={fullBleed ? 'h-full' : 'mx-auto w-full max-w-[1400px]'}
            >
              <Outlet context={{ user }} />
            </motion.div>
          </AnimatePresence>
        </main>
        <IncomingCallModal />
      </div>
    </div>
  );
};

export default DashboardLayout;
