import React, { useEffect, useRef, useState } from 'react';
import { Crosshair, EyeOff } from 'lucide-react';
import { useTheme } from '../../contexts/ThemeContext';
import soundManager from '../../lib/sound/soundManager';
import SoundToggle from '../site/SoundToggle';
import { useCopy } from '../site/ui';
import { onFirstInteraction } from '../../lib/defer';

const HIDE_KEY = 'portfolio-archer';
const IGNORE = 'input, textarea, select, option, [contenteditable="true"], [data-archer-ignore], [role="dialog"] *';

function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

const readHidden = () => {
  try {
    return localStorage.getItem(HIDE_KEY) === 'hidden';
  } catch {
    return false;
  }
};

/**
 * The small interactive archer in the bottom-left corner. It watches the
 * cursor, and wherever the visitor clicks it draws and shoots an arrow that
 * lands on that exact point. The canvas never takes pointer events, so links,
 * buttons and forms work exactly as before.
 *
 * `paused` hides it (for example while the cinematic intro plays).
 */
const ArcherCompanion = ({ paused = false }) => {
  const c = useCopy();
  const { isDark } = useTheme();
  const canvasRef = useRef(null);
  const engineRef = useRef(null);
  const [supported] = useState(() => typeof window !== 'undefined' && hasWebGL());
  const [hidden, setHidden] = useState(readHidden);
  const [ready, setReady] = useState(false);
  const [dock, setDock] = useState(null);
  const active = supported && !hidden;

  // Start the engine only once the visitor interacts, so it never delays first paint.
  useEffect(() => {
    if (!active) return undefined;
    let cancelled = false;
    let engine = null;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const boot = () =>
      import('./engine/companionScene')
        .then(({ createCompanion }) => {
          if (cancelled || !canvasRef.current) return;
          try {
            engine = createCompanion(canvasRef.current, {
              theme: document.documentElement.classList.contains('light') ? 'light' : 'dark',
              sound: soundManager,
              reducedMotion: !!reduce?.matches,
              paused,
              shouldIgnore: (el) => !!el?.closest?.(IGNORE),
              onLayout: (l) => setDock(l),
              onContextLost: () => setReady(false),
            });
            engineRef.current = engine;
            window.__archer = engine;
            setReady(true);
          } catch (err) {
            console.warn('Archer companion unavailable:', err);
          }
        })
        .catch(() => {});
    // Touch screens load it on the first tap or scroll only; with a mouse it
    // also starts after the page has been idle for a few seconds.
    const touch = window.matchMedia?.('(pointer: coarse)').matches;
    const cancelBoot = onFirstInteraction(boot, touch ? Infinity : 6000);
    const onMotion = (e) => engineRef.current?.setReducedMotion(e.matches);
    reduce?.addEventListener?.('change', onMotion);
    return () => {
      cancelled = true;
      cancelBoot();
      reduce?.removeEventListener?.('change', onMotion);
      engine?.dispose();
      engineRef.current = null;
      if (window.__archer === engine) delete window.__archer;
      setReady(false);
    };
    // The engine reads `paused` live through setPaused below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);

  useEffect(() => {
    engineRef.current?.setTheme(isDark ? 'dark' : 'light');
  }, [isDark, ready]);

  useEffect(() => {
    engineRef.current?.setPaused(paused);
  }, [paused, ready]);

  const setHide = (h) => {
    setHidden(h);
    try {
      localStorage.setItem(HIDE_KEY, h ? 'hidden' : 'shown');
    } catch {
      /* private mode */
    }
  };

  if (!supported) return null;

  if (hidden) {
    return paused ? null : (
      <button
        type="button"
        onClick={() => setHide(false)}
        aria-label={c.archer.show}
        title={c.archer.show}
        data-archer-ignore
        className="fixed bottom-4 left-4 z-[70] grid size-10 place-items-center rounded-full border border-line-strong bg-surface/85 text-accent shadow-lg shadow-black/10 backdrop-blur-md transition-colors hover:border-accent/50 hover:text-accent-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
      >
        <Crosshair className="size-4" aria-hidden />
      </button>
    );
  }

  return (
    <>
      <canvas
        ref={canvasRef}
        aria-hidden
        className={`pointer-events-none fixed inset-0 z-[65] h-full w-full transition-opacity duration-700 ${ready && !paused ? 'opacity-100' : 'opacity-0'}`}
      />
      {ready && !paused && dock && (
        <div
          role="group"
          aria-label={c.archer.hint}
          title={c.archer.hint}
          data-archer-ignore
          className="group fixed z-[66] flex items-center gap-1 rounded-full border border-line/70 bg-surface/70 p-1 opacity-70 shadow-lg shadow-black/10 backdrop-blur-md transition-opacity duration-200 hover:opacity-100 focus-within:opacity-100"
          style={{ left: dock.left + dock.scale * 0.62, bottom: Math.max(6, dock.bottom - 4) }}
        >
          <SoundToggle className="!h-7 !w-7 rounded-full border-transparent" />
          <button
            type="button"
            onClick={() => setHide(true)}
            aria-label={c.archer.hide}
            title={c.archer.hide}
            className="grid size-7 place-items-center rounded-full text-muted transition-colors hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
          >
            <EyeOff className="size-3.5" aria-hidden />
          </button>
        </div>
      )}
    </>
  );
};

export default ArcherCompanion;
