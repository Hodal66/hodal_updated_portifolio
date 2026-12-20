import React, { useEffect, useRef, useState } from 'react';
import { onFirstInteraction } from '../../lib/defer';

/**
 * A live constellation of drifting particles behind the whole page.
 * Lines join nearby particles, and particles near the pointer lean towards it.
 * Lightweight: density scales with screen area, it pauses when the tab is hidden,
 * and with prefers-reduced-motion it draws one still frame.
 */
const readColor = (name, fallback) => {
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v ? v.split(/\s+/).join(', ') : fallback;
};

const BUCKETS = 6; // link opacities are grouped so each group is one stroke() call

const ParticleField = () => {
  const ref = useRef(null);
  // Starts after first paint (first interaction, or shortly after load).
  const [on, setOn] = useState(false);
  useEffect(() => onFirstInteraction(() => setOn(true), 2500), []);

  useEffect(() => {
    if (!on) return undefined;
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!ctx) return undefined;

    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const LINK = 130; // px at which two particles start to connect
    let w = 0;
    let h = 0;
    let dpr = 1;
    let particles = [];
    let raf = 0;
    let accent = readColor('--c-accent', '45, 212, 191');
    let fg = readColor('--c-fg', '237, 237, 238');
    const pointer = { x: -9999, y: -9999 };

    const seed = () => {
      const small = w < 768;
      const count = small ? Math.min(34, Math.max(18, Math.round((w * h) / 16000))) : Math.min(80, Math.max(28, Math.round((w * h) / 18000)));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.28,
        vy: (Math.random() - 0.5) * 0.28,
        r: Math.random() * 1.4 + 0.6,
        glow: Math.random() < 0.12, // a few brighter "stars"
        phase: Math.random() * Math.PI * 2,
      }));
    };

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed();
    };

    const LINK2 = LINK * LINK;
    const links = Array.from({ length: BUCKETS }, () => []);
    const flushLinks = () => {
      ctx.lineWidth = 0.6;
      for (let b = 0; b < BUCKETS; b += 1) {
        const arr = links[b];
        if (!arr.length) continue;
        ctx.strokeStyle = `rgba(${accent}, ${(((b + 0.5) / BUCKETS) * 0.32).toFixed(3)})`;
        ctx.beginPath();
        for (let k = 0; k < arr.length; k += 4) {
          ctx.moveTo(arr[k], arr[k + 1]);
          ctx.lineTo(arr[k + 2], arr[k + 3]);
        }
        ctx.stroke();
        arr.length = 0;
      }
    };

    const draw = (t = 0) => {
      ctx.clearRect(0, 0, w, h);
      const moving = !reduced?.matches;
      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        if (moving) {
          // Gentle pull towards the pointer.
          const dx = pointer.x - p.x;
          const dy = pointer.y - p.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < 180 * 180 && d2 > 1) {
            p.vx += (dx / Math.sqrt(d2)) * 0.006;
            p.vy += (dy / Math.sqrt(d2)) * 0.006;
          }
          p.vx = Math.max(-0.6, Math.min(0.6, p.vx * 0.995 + (Math.random() - 0.5) * 0.004));
          p.vy = Math.max(-0.6, Math.min(0.6, p.vy * 0.995 + (Math.random() - 0.5) * 0.004));
          p.x += p.vx;
          p.y += p.vy;
          if (p.x < -20) p.x = w + 20; else if (p.x > w + 20) p.x = -20;
          if (p.y < -20) p.y = h + 20; else if (p.y > h + 20) p.y = -20;
        }

        // Links to neighbours, collected into opacity buckets.
        for (let j = i + 1; j < particles.length; j += 1) {
          const q = particles[j];
          const dx = p.x - q.x;
          const dy = p.y - q.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < LINK2) {
            const b = Math.min(BUCKETS - 1, Math.floor((1 - Math.sqrt(d2) / LINK) * BUCKETS));
            const arr = links[b];
            arr.push(p.x, p.y, q.x, q.y);
          }
        }

        // Links to the pointer.
        const px = p.x - pointer.x;
        const py = p.y - pointer.y;
        const pd = Math.sqrt(px * px + py * py);
        if (pd < 170) {
          ctx.strokeStyle = `rgba(${accent}, ${(1 - pd / 170) * 0.4})`;
          ctx.lineWidth = 0.7;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(pointer.x, pointer.y);
          ctx.stroke();
        }

        const twinkle = moving ? 0.55 + Math.sin(t / 900 + p.phase) * 0.35 : 0.7;
        if (p.glow) {
          ctx.fillStyle = `rgba(${accent}, ${0.12 * twinkle})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * 4, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = p.glow ? `rgba(${accent}, ${0.9 * twinkle})` : `rgba(${fg}, ${0.5 * twinkle})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      flushLinks();
    };

    // Small screens and low-power devices redraw at 30 fps.
    const lowPower = window.innerWidth < 768 || (navigator.hardwareConcurrency || 8) <= 4;
    const minGap = lowPower ? 1000 / 30 - 1 : 0;
    let last = 0;
    const loop = (t) => {
      if (t - last >= minGap) {
        last = t;
        draw(t);
      }
      raf = requestAnimationFrame(loop);
    };
    const start = () => {
      cancelAnimationFrame(raf);
      if (reduced?.matches) draw();
      else raf = requestAnimationFrame(loop);
    };

    const onMove = (e) => { pointer.x = e.clientX; pointer.y = e.clientY; };
    const onLeave = () => { pointer.x = -9999; pointer.y = -9999; };
    const onVisibility = () => (document.hidden ? cancelAnimationFrame(raf) : start());
    let resizeTimer;
    const onResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => { resize(); start(); }, 150);
    };
    // Follow theme switches (the theme toggles a class on <html>).
    const themeObserver = new MutationObserver(() => {
      accent = readColor('--c-accent', accent);
      fg = readColor('--c-fg', fg);
      if (reduced?.matches) draw();
    });
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

    resize();
    start();
    window.addEventListener('resize', onResize);
    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    document.addEventListener('visibilitychange', onVisibility);
    reduced?.addEventListener?.('change', start);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(resizeTimer);
      themeObserver.disconnect();
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
      document.removeEventListener('visibilitychange', onVisibility);
      reduced?.removeEventListener?.('change', start);
    };
  }, [on]);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-0 transition-opacity duration-1000 ${on ? 'opacity-100' : 'opacity-0'}`}
    />
  );
};

export default ParticleField;
