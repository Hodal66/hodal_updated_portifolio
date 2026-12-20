import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../../contexts/ThemeContext';
import { useCopy } from './ui';
import { useHydrated } from '../../hooks/useHydrated';

/** Dark / light switch. The icon turns over as the whole site cross-fades. */
const ThemeSwitcher = ({ className = '' }) => {
  const { isDark: savedDark, toggleTheme } = useTheme();
  // The static HTML is rendered in dark; the saved theme applies after hydration.
  const isDark = useHydrated() ? savedDark : true;
  const c = useCopy();
  const label = isDark ? c.nav.lightTheme : c.nav.darkTheme;
  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={label}
      title={label}
      className={`relative grid size-9 place-items-center overflow-hidden rounded-md border border-line-strong text-muted transition-colors duration-150 hover:border-fg/30 hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 ${className}`}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={isDark ? 'sun' : 'moon'}
          initial={{ y: 14, rotate: -60, opacity: 0 }}
          animate={{ y: 0, rotate: 0, opacity: 1 }}
          exit={{ y: -14, rotate: 60, opacity: 0 }}
          transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
          className="grid place-items-center"
        >
          {isDark ? <Sun className="size-4" aria-hidden /> : <Moon className="size-4" aria-hidden />}
        </motion.span>
      </AnimatePresence>
    </button>
  );
};

export default ThemeSwitcher;
