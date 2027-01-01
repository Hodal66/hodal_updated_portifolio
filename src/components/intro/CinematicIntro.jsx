import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, Volume2, VolumeX } from 'lucide-react';
import { useCopy } from '../site/ui';
import IdentityReveal from './IdentityReveal';
import { useSound } from '../../contexts/SoundContext';
import soundManager from '../../lib/sound/soundManager';

import { SEEN_KEY } from './shouldPlay';

/** True when the browser can run the WebGL2 scene. */
function hasWebGL2() {
  try {
    const c = document.createElement('canvas');
    return !!c.getContext('webgl2');
  } catch {
    return false;
  }
}

function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Phones and low-power devices get the calm static reveal instead of the
 * WebGL scene: downloading and compiling Three.js there blocks the page for
 * seconds on a first visit. `?intro=1&introMode=cinematic` still forces it.
 */
function isConstrainedDevice() {
  const small = window.matchMedia?.('(max-width: 820px)').matches;
  const coarse = window.matchMedia?.('(pointer: coarse)').matches;
  const weak = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4;
  const saveData = navigator.connection?.saveData === true;
  return (small && coarse) || weak || saveData;
}

function pickMode() {
  const forced = new URLSearchParams(window.location.search).get('introMode');
  if (forced === 'cinematic' || forced === 'static') return forced;
  if (prefersReducedMotion() || !hasWebGL2() || isConstrainedDevice()) return 'static';
  return 'cinematic';
}

function pickQuality() {
  const small = window.matchMedia?.('(max-width: 820px)').matches;
  const weak = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4;
  return small || weak ? 'low' : 'high';
}

/**
 * Full-screen cinematic opening: archer, release, impact, identity reveal.
 * Falls back to a calm static reveal for reduced motion or when WebGL is missing.
 */
const CinematicIntro = ({ onClose }) => {
  const c = useCopy();
  const t = c.intro;
  const canvasRef = useRef(null);
  const sceneRef = useRef(null);
  const dialogRef = useRef(null);
  const skipRef = useRef(null);
  const [mode] = useState(pickMode);
  const [phase, setPhase] = useState(mode === 'static' ? 'reveal' : 'loading');
  const [ready, setReady] = useState(false);
  const [progress, setProgress] = useState(0);
  const { enabled: sound, toggle: toggleGlobalSound } = useSound();
  const [leaving, setLeaving] = useState(false);
  const closedRef = useRef(false);

  const close = useCallback(() => {
    if (closedRef.current) return;
    closedRef.current = true;
    try {
      sessionStorage.setItem(SEEN_KEY, '1');
    } catch {
      /* private mode */
    }
    setLeaving(true);
    sceneRef.current?.setSound(false);
    window.setTimeout(() => onClose?.(), 900);
  }, [onClose]);

  // Load and start the 3D scene.
  // The intro's own overlay is up now; drop the pre-paint cover from index.html.
  useEffect(() => {
    document.documentElement.classList.remove('intro-pending');
  }, []);

  useEffect(() => {
    if (mode !== 'cinematic') return undefined;
    let cancelled = false;
    const params = new URLSearchParams(window.location.search);
    const startAt = parseFloat(params.get('introT') || '0') || 0;
    const paused = params.get('introPause') === '1';
    import('./archerScene')
      .then(({ createArcherScene, TIMELINE }) => {
        if (cancelled || !canvasRef.current) return;
        try {
          const s = createArcherScene(canvasRef.current, {
            quality: params.get('introQuality') || pickQuality(),
            sound: soundManager,
            startAt,
            paused,
            onPhase: (p) => {
              setPhase(p);
              if (p === 'done') close();
            },
            onFrame: (time) => setProgress(Math.min(1, time / TIMELINE.end)),
          });
          sceneRef.current = s;
          window.__intro = s; // handy for manual checks in the console
          setReady(true);
        } catch (err) {
          console.warn('Intro could not start, showing the site instead.', err);
          close();
        }
      })
      .catch(() => close());
    return () => {
      cancelled = true;
      sceneRef.current?.dispose();
      sceneRef.current = null;
    };
  }, [mode, close]);

  // Static mode: hold the reveal for a few seconds, then continue.
  useEffect(() => {
    if (mode !== 'static') return undefined;
    const id = window.setTimeout(close, 5200);
    return () => window.clearTimeout(id);
  }, [mode, close]);

  // Lock page scroll, focus the skip button, Esc to skip, keep Tab inside.
  useEffect(() => {
    const root = document.documentElement;
    const prev = root.style.overflow;
    root.style.overflow = 'hidden';
    skipRef.current?.focus({ preventScroll: true });
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        close();
      } else if (e.key === 'Tab' && dialogRef.current) {
        const items = [...dialogRef.current.querySelectorAll('button')];
        if (!items.length) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      root.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [close]);

  const toggleSound = () => toggleGlobalSound();

  // Follow the site-wide sound preference.
  useEffect(() => {
    if (!closedRef.current) sceneRef.current?.setSound(sound);
  }, [sound, ready]);

  const chapterIndex = { atmosphere: 0, raise: 1, draw: 1, flight: 2, impact: 3, reveal: 4, done: 4 }[phase] ?? 0;
  const revealing = phase === 'reveal' || phase === 'done';
  const letterbox = mode === 'cinematic' && !revealing;

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={t.label}
      className={`intro-root fixed inset-0 z-[300] overflow-hidden bg-[#040a14] text-white transition-opacity duration-[900ms] ease-out ${leaving ? 'pointer-events-none opacity-0' : 'opacity-100'}`}
    >
      {mode === 'cinematic' && (
        <canvas
          ref={canvasRef}
          aria-hidden
          className={`absolute inset-0 size-full transition-[opacity,transform] duration-[1200ms] ease-out ${ready ? 'opacity-100' : 'opacity-0'} ${leaving ? 'scale-[1.06]' : 'scale-100'}`}
        />
      )}

      {/* Vignette and film grain for a lens-like finish. */}
      <div aria-hidden className="intro-vignette pointer-events-none absolute inset-0" />
      <div aria-hidden className="intro-grain pointer-events-none absolute inset-0 opacity-[0.06] mix-blend-overlay" />

      {/* Letterbox bars retract for the reveal. */}
      <div aria-hidden className={`pointer-events-none absolute inset-x-0 top-0 h-[7vh] bg-black transition-transform duration-[1100ms] ease-[cubic-bezier(.7,0,.2,1)] ${letterbox ? 'translate-y-0' : '-translate-y-full'}`} />
      <div aria-hidden className={`pointer-events-none absolute inset-x-0 bottom-0 h-[7vh] bg-black transition-transform duration-[1100ms] ease-[cubic-bezier(.7,0,.2,1)] ${letterbox ? 'translate-y-0' : 'translate-y-full'}`} />

      {/* Chapter label. */}
      {mode === 'cinematic' && (
        <div className="pointer-events-none absolute left-5 top-[calc(7vh+16px)] font-mono text-[11px] uppercase tracking-[0.22em] text-white/55 sm:left-8">
          <span className="text-[#22D3EE]">0{chapterIndex + 1}</span>
          <span className="mx-2 text-white/25">/</span>
          <span key={chapterIndex} className="intro-fade-in inline-block">{t.chapters[chapterIndex]}</span>
        </div>
      )}

      {/* Loading hint while the 3D chunk downloads. */}
      {mode === 'cinematic' && !ready && (
        <div className="absolute inset-0 grid place-items-center">
          <span className="font-mono text-[11px] uppercase tracking-[0.3em] text-white/40">{t.loading}</span>
        </div>
      )}

      {revealing && <IdentityReveal copy={t} onEnter={close} staticMode={mode === 'static'} />}

      {/* Controls. */}
      <div className="absolute inset-x-0 bottom-[calc(7vh+14px)] flex items-center justify-between gap-3 px-5 sm:px-8">
        {mode === 'cinematic' ? (
          <button
            type="button"
            onClick={toggleSound}
            aria-pressed={sound}
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/30 px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.16em] text-white/70 backdrop-blur transition-colors hover:border-white/35 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22D3EE]/60"
          >
            {sound ? <Volume2 className="size-3.5" /> : <VolumeX className="size-3.5" />}
            {sound ? t.soundOn : t.soundOff}
          </button>
        ) : (
          <span />
        )}
        <button
          ref={skipRef}
          type="button"
          onClick={close}
          className="group inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/30 px-4 py-1.5 font-mono text-[11px] uppercase tracking-[0.16em] text-white/85 backdrop-blur transition-colors hover:border-white/45 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22D3EE]/60"
        >
          {t.skip}
          <kbd className="hidden rounded border border-white/20 px-1 text-[10px] text-white/50 sm:inline">Esc</kbd>
          <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
        </button>
      </div>

      {/* Progress: an arrow travelling along its line. */}
      {mode === 'cinematic' && (
        <div aria-hidden className="absolute inset-x-5 bottom-[calc(7vh+4px)] h-px bg-white/10 sm:inset-x-8">
          <div className="relative h-px bg-gradient-to-r from-[#3B82F6]/30 to-[#22D3EE]" style={{ width: `${progress * 100}%` }}>
            <span className="absolute -right-1 -top-[3px] block size-[7px] rotate-45 border-r border-t border-[#22D3EE]" />
          </div>
        </div>
      )}
    </div>
  );
};

export default CinematicIntro;
