import React, { createContext, useCallback, useContext, useEffect, useMemo, useSyncExternalStore } from 'react';
import soundManager from '../lib/sound/soundManager';

const SoundContext = createContext(null);

const INTERACTIVE = 'a[href], button, [role="button"], summary, label[for]';
const SKIP = 'input, textarea, select, [contenteditable="true"], [data-sound="off"]';

/**
 * Global sound preference plus the site-wide hover and click sounds.
 * The preference lives in soundManager (and localStorage); components read it
 * here so every sound toggle on the site stays in sync.
 */
export const SoundProvider = ({ children }) => {
  const enabled = useSyncExternalStore(soundManager.subscribe, soundManager.getEnabled, () => false);

  useEffect(() => {
    soundManager.install();
  }, []);

  // Hover and click sounds for buttons and links, via two delegated listeners.
  useEffect(() => {
    if (!enabled) return undefined;
    let lastHover = null;
    const onOver = (e) => {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      const el = e.target.closest?.(INTERACTIVE);
      if (!el || el === lastHover || el.closest(SKIP) || el.disabled) {
        if (!el) lastHover = null;
        return;
      }
      lastHover = el;
      soundManager.play('hover');
    };
    const onDown = (e) => {
      if (e.button !== 0) return;
      const el = e.target.closest?.(INTERACTIVE);
      if (!el || el.closest(SKIP) || el.disabled) return;
      soundManager.play('click');
    };
    document.addEventListener('pointerover', onOver, { passive: true });
    document.addEventListener('pointerdown', onDown, { passive: true });
    return () => {
      document.removeEventListener('pointerover', onOver);
      document.removeEventListener('pointerdown', onDown);
    };
  }, [enabled]);

  const setEnabled = useCallback((on) => soundManager.setEnabled(on), []);
  const toggle = useCallback(() => soundManager.toggle(), []);
  const play = useCallback((name, opts) => soundManager.play(name, opts), []);

  const value = useMemo(() => ({ enabled, setEnabled, toggle, play }), [enabled, setEnabled, toggle, play]);
  return <SoundContext.Provider value={value}>{children}</SoundContext.Provider>;
};

export const useSound = () => {
  const ctx = useContext(SoundContext);
  if (!ctx) throw new Error('useSound must be used within a SoundProvider');
  return ctx;
};

export default SoundContext;
