import React from 'react';
import { ArrowRight } from 'lucide-react';

export const IDENTITY_NAME = 'MUHETO HODAL';

/** Luminous rings drawn in SVG, used when the 3D scene is not running. */
function StaticRings() {
  const rings = [22, 44, 66, 88, 110];
  return (
    <svg aria-hidden viewBox="-150 -150 300 300" className="intro-static-rings absolute left-1/2 top-1/2 h-[min(88vw,88vh)] w-[min(88vw,88vh)] -translate-x-1/2 -translate-y-1/2">
      <defs>
        <radialGradient id="introCore">
          <stop offset="0" stopColor="#bff6ff" stopOpacity="0.9" />
          <stop offset="0.35" stopColor="#22D3EE" stopOpacity="0.25" />
          <stop offset="1" stopColor="#22D3EE" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle r="60" fill="url(#introCore)" />
      {rings.map((r, i) => (
        <circle key={r} r={r} fill="none" stroke={i % 2 ? '#3B82F6' : '#22D3EE'} strokeOpacity={0.75 - i * 0.08} strokeWidth="1.2" />
      ))}
      <circle r="124" fill="none" stroke="#22D3EE" strokeOpacity="0.4" strokeWidth="2" strokeDasharray="6 10" />
      <circle r="136" fill="none" stroke="#3B82F6" strokeOpacity="0.35" strokeWidth="0.8" />
      {/* The arrow, seen end-on, embedded in the centre. */}
      <circle r="3.2" fill="#e6fbff" />
      {[0, 120, 240].map((a) => (
        <line key={a} x1="0" y1="0" x2="0" y2="-12" stroke="#22D3EE" strokeWidth="2" strokeLinecap="round" transform={`rotate(${a})`} />
      ))}
    </svg>
  );
}

/**
 * The name reveal: MUHETO HODAL, the role line and the tagline.
 * Spelling is fixed here on purpose; it is not translated.
 */
const IdentityReveal = ({ copy, onEnter, staticMode = false }) => {
  const letters = IDENTITY_NAME.split('');
  return (
    <div className={`absolute inset-0 grid place-items-center px-5 ${staticMode ? 'intro-static' : ''}`}>
      {staticMode && <StaticRings />}
      <div aria-hidden className="intro-name-backdrop pointer-events-none absolute left-1/2 top-1/2 h-[46vh] w-[110vw] -translate-x-1/2 -translate-y-1/2" />

      <div className="relative text-center">
        {/* Horizontal light streak that ignites the name. */}
        <span aria-hidden className="intro-streak pointer-events-none absolute left-1/2 top-1/2 h-[2px] w-[min(1100px,120vw)] -translate-x-1/2 -translate-y-1/2" />

        <h2 className="intro-name relative font-geist font-semibold uppercase leading-none text-white" aria-label="Muheto Hodal">
          <span aria-hidden className="intro-name-outline absolute inset-0 select-none">
            {letters.map((ch, i) => (
              <span key={i} className="intro-letter" style={{ '--i': i }}>
                {ch === ' ' ? '\u00a0' : ch}
              </span>
            ))}
          </span>
          <span aria-hidden className="intro-name-fill relative">
            {letters.map((ch, i) => (
              <span key={i} className="intro-letter" style={{ '--i': i }}>
                {ch === ' ' ? '\u00a0' : ch}
              </span>
            ))}
          </span>
        </h2>

        <div className="absolute left-1/2 top-full w-[min(92vw,760px)] -translate-x-1/2">
        <p className="intro-role mt-6 flex flex-col items-center gap-2 font-mono text-[11px] uppercase tracking-[0.34em] text-[#22D3EE] sm:mt-8 sm:flex-row sm:justify-center sm:gap-0 sm:text-[13px] sm:tracking-[0.42em]">
          <span className="text-white/90">{copy.roleA}</span>
          <span aria-hidden className="hidden text-white/30 sm:mx-4 sm:inline">|</span>
          <span className="sr-only sm:hidden"> | </span>
          <span>{copy.roleB}</span>
        </p>

        <p className="intro-tagline mx-auto mt-5 max-w-[34ch] font-serif text-[1.35rem] italic leading-snug text-white/80 sm:mt-6 sm:text-[1.9rem]">
          {copy.tagline}
        </p>

        <div className="intro-enter mt-9 sm:mt-11">
          <button
            type="button"
            onClick={onEnter}
            className="group inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-[#07111F] shadow-[0_0_40px_rgba(34,211,238,0.35)] transition-transform hover:scale-[1.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22D3EE] focus-visible:ring-offset-2 focus-visible:ring-offset-[#07111F]"
          >
            {copy.enter}
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
          </button>
        </div>
        </div>
      </div>
    </div>
  );
};

export default IdentityReveal;
