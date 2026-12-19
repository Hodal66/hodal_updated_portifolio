import React, { useEffect, useRef, useState } from 'react';
import { Download, Loader2, Mail } from 'lucide-react';
import { config } from '../../data/config';
import { useCopy } from './ui';

// Put the PDF at public/cv/Muheto-Hodal-CV.pdf, or set VITE_CV_URL to a hosted PDF.
export const CV_URL = import.meta.env.VITE_CV_URL || '/cv/Muheto-Hodal-CV.pdf';
export const CV_FILENAME = 'Muheto-Hodal-CV.pdf';

const isExternal = (url) => {
  try {
    return new URL(url, window.location.href).origin !== window.location.origin;
  } catch {
    return false;
  }
};

/** Downloads the CV. Resolves to false when no CV has been published yet. */
export async function downloadCv() {
  if (isExternal(CV_URL)) {
    window.open(CV_URL, '_blank', 'noopener');
    return true;
  }
  try {
    const res = await fetch(CV_URL, { method: 'HEAD', cache: 'no-store' });
    const type = res.headers.get('content-type') || '';
    if (!res.ok || !/pdf|octet-stream/i.test(type)) return false;
  } catch {
    return false;
  }
  const a = document.createElement('a');
  a.href = CV_URL;
  a.download = CV_FILENAME;
  document.body.appendChild(a);
  a.click();
  a.remove();
  return true;
}

const STYLES = {
  hero: 'group relative inline-flex items-center gap-2 whitespace-nowrap rounded-md border border-accent/40 bg-accent/[0.07] px-5 py-3 text-sm font-semibold text-accent-strong transition-colors duration-150 hover:border-accent hover:bg-accent/15',
  nav: 'group relative hidden items-center gap-1.5 whitespace-nowrap rounded-md border border-accent/40 bg-accent/[0.07] px-3 py-2 text-sm font-medium text-accent-strong transition-colors duration-150 hover:border-accent hover:bg-accent/15 lg:inline-flex',
  menu: 'group relative mt-3 flex w-full items-center justify-center gap-2 rounded-md border border-accent/40 bg-accent/[0.07] py-2.5 text-sm font-medium text-accent-strong',
};

/** "Download CV" button. When the PDF is not published yet, it offers to email Hodal instead. */
export default function CvButton({ variant = 'hero', className = '', onDone }) {
  const c = useCopy();
  const [state, setState] = useState('idle'); // idle | loading | missing
  const timer = useRef();

  useEffect(() => () => clearTimeout(timer.current), []);

  const onClick = async () => {
    if (state === 'loading') return;
    setState('loading');
    const ok = await downloadCv();
    clearTimeout(timer.current);
    if (ok) {
      setState('idle');
      onDone?.();
    } else {
      setState('missing');
      timer.current = setTimeout(() => setState('idle'), 7000);
    }
  };

  const label = variant === 'nav' ? c.cv.short : c.cv.download;
  const mailto = `mailto:${config.email}?subject=${encodeURIComponent(c.cv.subject)}`;

  return (
    <span className={`relative inline-flex ${variant === 'menu' ? 'w-full' : ''} ${variant === 'nav' ? 'max-lg:hidden' : ''}`}>
      <button type="button" onClick={onClick} aria-busy={state === 'loading'} className={`${STYLES[variant]} ${className}`} title={c.cv.download}>
        {state === 'loading' ? (
          <Loader2 className="size-4 animate-spin" aria-hidden />
        ) : (
          <Download className="size-4 transition-transform duration-200 group-hover:translate-y-0.5" aria-hidden />
        )}
        <span>{state === 'loading' ? c.cv.preparing : label}</span>
        {variant === 'nav' && <span className="sr-only">{c.cv.download}</span>}
      </button>
      {state === 'missing' && (
        <span
          role="status"
          className={`absolute top-full z-50 mt-2 block w-72 rounded-lg border border-line-strong bg-surface p-4 text-left text-[13px] leading-relaxed text-muted shadow-xl ${variant === 'nav' ? 'right-0' : 'left-0'}`}
        >
          {c.cv.missing}
          <a href={mailto} className="mt-3 flex w-fit items-center gap-1.5 font-medium text-accent-strong hover:underline">
            <Mail className="size-3.5" aria-hidden /> {c.cv.request}
          </a>
        </span>
      )}
    </span>
  );
}
