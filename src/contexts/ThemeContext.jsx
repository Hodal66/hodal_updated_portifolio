import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';

const ThemeContext = createContext();
const STORAGE_KEY = 'portfolio-theme';

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

function applyClass(isDark) {
  const root = document.documentElement;
  root.classList.toggle('dark', isDark);
  root.classList.toggle('light', !isDark);
}

const reducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/**
 * Dark / light theme, remembered in localStorage (falls back to the system
 * preference). Switching plays a soft circular reveal from the switch where the
 * browser supports View Transitions, and a cross-fade of colours elsewhere.
 */
export const ThemeProvider = ({ children }) => {
  const [isDark, setIsDark] = useState(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) return saved === 'dark';
      } catch {
        /* private mode */
      }
      return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? true;
    }
    return true;
  });
  const fadeTimer = useRef(0);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, isDark ? 'dark' : 'light');
    } catch {
      /* private mode */
    }
    applyClass(isDark);
  }, [isDark]);

  /**
   * @param {{ x?: number, y?: number } | Event} [origin] where the reveal starts
   *        (defaults to the centre of the clicked element, or the top right).
   */
  const toggleTheme = useCallback((origin) => {
    const next = !document.documentElement.classList.contains('dark');
    let x = window.innerWidth - 40;
    let y = 32;
    if (origin?.currentTarget?.getBoundingClientRect) {
      const r = origin.currentTarget.getBoundingClientRect();
      x = r.left + r.width / 2;
      y = r.top + r.height / 2;
    } else if (typeof origin?.x === 'number') {
      x = origin.x;
      y = origin.y;
    }

    if (reducedMotion()) {
      setIsDark(next);
      return;
    }

    if (document.startViewTransition) {
      const vt = document.startViewTransition(() => {
        flushSync(() => setIsDark(next));
        applyClass(next);
      });
      const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
      vt.ready
        .then(() => {
          document.documentElement.animate(
            { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
            { duration: 650, easing: 'cubic-bezier(0.4, 0, 0.2, 1)', pseudoElement: '::view-transition-new(root)' }
          );
        })
        .catch(() => {});
      return;
    }

    const root = document.documentElement;
    root.classList.add('theme-transition');
    window.clearTimeout(fadeTimer.current);
    fadeTimer.current = window.setTimeout(() => root.classList.remove('theme-transition'), 520);
    setIsDark(next);
  }, []);

  return <ThemeContext.Provider value={{ isDark, toggleTheme }}>{children}</ThemeContext.Provider>;
};

export default ThemeContext;
