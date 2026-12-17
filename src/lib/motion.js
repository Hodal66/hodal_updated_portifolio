/**
 * One motion language for the whole app: the public site, the login screens
 * and the dashboard all pull their curves, timings and variants from here, so
 * every transition feels like it belongs to the same product.
 *
 * Framer Motion honours prefers-reduced-motion through <MotionConfig reducedMotion="user">
 * in App.jsx; CSS animations are switched off for those users in index.css.
 */

/** Long, soft deceleration used for entrances. */
export const EASE_OUT = [0.23, 1, 0.32, 1];
/** Symmetric curve for things that move both ways (drawers, collapses). */
export const EASE_IN_OUT = [0.65, 0, 0.35, 1];

export const DURATION = { fast: 0.18, base: 0.35, slow: 0.6 };

/** Whole-page transition between route groups (site, case study, auth, dashboard). */
export const pageVariants = {
  initial: { opacity: 0, y: 12, filter: 'blur(6px)' },
  animate: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: { duration: DURATION.slow, ease: EASE_OUT },
    // A leftover filter or transform would turn this wrapper into the containing
    // block for position: fixed children (navbar, particle canvas, modals).
    transitionEnd: { filter: 'none', transform: 'none' },
  },
  exit: { opacity: 0, y: -8, filter: 'blur(4px)', transition: { duration: 0.22, ease: EASE_IN_OUT } },
};

/** Lighter transition for views swapped inside a layout (dashboard pages, auth forms). */
export const viewVariants = {
  initial: { opacity: 0, y: 10 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: DURATION.base, ease: EASE_OUT, staggerChildren: 0.05 },
    transitionEnd: { transform: 'none' },
  },
  exit: { opacity: 0, y: -6, transition: { duration: DURATION.fast, ease: EASE_IN_OUT } },
};

/** Parent that staggers its children in. */
export const stagger = (gap = 0.06, delay = 0) => ({
  initial: {},
  animate: { transition: { staggerChildren: gap, delayChildren: delay } },
});

/** Child of a stagger: fade and rise. */
export const fadeRise = {
  initial: { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE_OUT } },
};

/** Popovers and menus. */
export const popover = {
  initial: { opacity: 0, y: 6, scale: 0.97 },
  animate: { opacity: 1, y: 0, scale: 1, transition: { duration: DURATION.fast, ease: EASE_OUT } },
  exit: { opacity: 0, y: 4, scale: 0.98, transition: { duration: 0.12, ease: EASE_IN_OUT } },
};
