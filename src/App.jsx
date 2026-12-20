import React, { lazy, Suspense } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { pageVariants } from './lib/motion';
import { useSpotlight } from './hooks/useSpotlight';
import { ThemeProvider } from './contexts/ThemeContext';
import { SoundProvider } from './contexts/SoundContext';
import { LanguageProvider } from './contexts/LanguageContext';
import ErrorBoundary from './components/ErrorBoundary';
import { onFirstInteraction } from './lib/defer';
import { useIntroOpen } from './components/archer/introState';

// ─── Shared Layouts ──────────────────────────────────────────

/**
 * 🚀 High-Reliability Lazy Loading
 * Catches 'Failed to fetch dynamically imported module' errors which happen
 * when a user's browser has an old manifest after a new deployment.
 */
const lazyWithRetry = (componentImport) =>
  lazy(async () => {
    if (typeof window === 'undefined') return componentImport();
    const pageHasBeenForceRefreshed = sessionStorage.getItem('page-has-been-force-refreshed');
    try {
      const component = await componentImport();
      sessionStorage.setItem('page-has-been-force-refreshed', 'false');
      return component;
    } catch (error) {
      if (!pageHasBeenForceRefreshed || pageHasBeenForceRefreshed === 'false') {
        sessionStorage.setItem('page-has-been-force-refreshed', 'true');
        return window.location.reload();
      }
      throw error; // Re-throw if refresh didn't fix it
    }
  });

const PrivateRoot = lazyWithRetry(() => import('./layouts/PrivateRoot'));
const AuthLayout = lazyWithRetry(() => import('./layouts/AuthLayout'));
const DashboardLayout = lazyWithRetry(() => import('./layouts/DashboardLayout'));

// The 3D archer (and Three.js) loads at the first interaction, after first paint.
const ArcherCompanion = lazy(() => import('./components/archer/ArcherCompanion'));

// ─── Public Pages ─────────────────────────────────────────────
const HomePage = lazyWithRetry(() => import('./pages/HomePage'));
const ProjectDetailPage = lazyWithRetry(() => import('./pages/ProjectDetailPage'));
const NotFoundPage = lazyWithRetry(() => import('./pages/NotFoundPage'));

// ─── Auth Pages ───────────────────────────────────────────────
const LoginPage = lazyWithRetry(() => import('./pages/auth/LoginPage'));
const RegisterPage = lazyWithRetry(() => import('./pages/auth/RegisterPage'));
const OtpVerificationPage = lazyWithRetry(() => import('./pages/auth/OtpVerificationPage'));
const ForgotPasswordPage = lazyWithRetry(() => import('./pages/auth/ForgotPasswordPage'));
const ResetPasswordPage = lazyWithRetry(() => import('./pages/auth/ResetPasswordPage'));

// ─── Dashboard Pages ──────────────────────────────────────────
const DashboardOverview = lazyWithRetry(() => import('./pages/dashboard/DashboardOverview'));
const DashboardUsers = lazyWithRetry(() => import('./pages/dashboard/DashboardUsers'));
const DashboardProjects = lazyWithRetry(() => import('./pages/dashboard/DashboardProjects'));
const DashboardSettings = lazyWithRetry(() => import('./pages/dashboard/DashboardSettings'));
const DashboardNotifications = lazyWithRetry(() => import('./pages/dashboard/DashboardNotifications'));
const DashboardAnalytics = lazyWithRetry(() => import('./pages/dashboard/DashboardAnalytics'));
const DashboardFiles = lazyWithRetry(() => import('./pages/dashboard/DashboardFiles'));
const DashboardMessages = lazyWithRetry(() => import('./pages/dashboard/DashboardMessages'));
const DashboardMeetings = lazyWithRetry(() => import('./pages/dashboard/DashboardMeetings'));
const DashboardContactMessages = lazyWithRetry(() => import('./pages/dashboard/DashboardContactMessages'));
const MeetingRoom = lazyWithRetry(() => import('./pages/dashboard/MeetingRoom'));

const PageLoader = () => (
  <div className="flex min-h-screen items-center justify-center bg-ink" role="status" aria-label="Loading">
    <div className="flex flex-col items-center gap-4">
      <div className="relative h-[2px] w-40 overflow-hidden rounded-full bg-line">
        <span className="absolute inset-y-0 left-0 w-1/3 animate-loader rounded-full bg-accent" />
      </div>
      <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-subtle">Loading</span>
    </div>
  </div>
);

/**
 * Pages are grouped (site, case study, auth, dashboard). Moving between groups
 * plays a full page transition; moving inside a group is left to that group's
 * own layout, so the dashboard sidebar or auth panel never remounts.
 */
const routeGroup = (pathname) => {
  if (pathname.startsWith('/dashboard')) return 'dashboard';
  if (pathname.startsWith('/project/')) return pathname; // each case study is its own page
  if (/^\/(login|register|verify-otp|forgot-password|reset-password)/.test(pathname)) return 'auth';
  return 'site';
};

const AnimatedRoutes = () => {
  const location = useLocation();
  const group = routeGroup(location.pathname);
  const introOpen = useIntroOpen();
  // The archer lives on the public site (home and case studies), outside the
  // page transition so it is not re-created on every navigation.
  const showArcher = group !== 'dashboard' && group !== 'auth';
  const [archerWanted, setArcherWanted] = React.useState(false);
  React.useEffect(() => onFirstInteraction(() => setArcherWanted(true), 8000), []);

  React.useEffect(() => {
    if (!location.hash) window.scrollTo({ top: 0, behavior: 'instant' });
  }, [group]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
    <AnimatePresence mode="wait" initial={false}>
      <motion.div key={group} variants={pageVariants} initial="initial" animate="animate" exit="exit">
        <Suspense fallback={<PageLoader />}>
          <Routes location={location}>
            <Route path="/" element={<HomePage />} />
            <Route path="/project/:slug" element={<ProjectDetailPage />} />

            <Route element={<PrivateRoot />}>
            {/* Auth Routes */}
            <Route element={<AuthLayout />}>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/verify-otp" element={<OtpVerificationPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/reset-password" element={<ResetPasswordPage />} />
            </Route>

            {/* Dashboard Routes — protection handled inside DashboardLayout */}
            <Route path="/dashboard" element={<DashboardLayout />}>
              <Route index element={<DashboardOverview />} />
              <Route path="users" element={<DashboardUsers />} />
              <Route path="projects" element={<DashboardProjects />} />
              <Route path="analytics" element={<DashboardAnalytics />} />
              <Route path="notifications" element={<DashboardNotifications />} />
              <Route path="messages" element={<DashboardMessages />} />
              <Route path="meetings" element={<DashboardMeetings />} />
              <Route path="meeting/:meetingId" element={<MeetingRoom />} />
              <Route path="contact-messages" element={<DashboardContactMessages />} />
              <Route path="files" element={<DashboardFiles />} />
              <Route path="settings" element={<DashboardSettings />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
            </Route>

            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </motion.div>
    </AnimatePresence>
    {showArcher && archerWanted && (
      <Suspense fallback={null}>
        <ArcherCompanion paused={introOpen} />
      </Suspense>
    )}
    </>
  );
};

/** The whole app, without a router: main.jsx adds BrowserRouter, the pre-renderer StaticRouter. */
const App = () => {
  useSpotlight();
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
      <ThemeProvider>
        <SoundProvider>
        <LanguageProvider>
          <AnimatedRoutes />
        </LanguageProvider>
        </SoundProvider>
      </ThemeProvider>
      </MotionConfig>
    </ErrorBoundary>
  );
};

export default App;
