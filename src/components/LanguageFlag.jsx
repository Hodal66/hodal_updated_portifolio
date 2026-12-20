import React from 'react';
import { GB, FR, TZ, RW } from 'country-flag-icons/react/3x2';

// Flags are bundled as inline SVGs so they show on every OS (Windows has no
// flag emoji) and don't depend on an outside image host.
const FLAGS = { en: GB, fr: FR, sw: TZ, rw: RW };

const LanguageFlag = ({ code, className = '' }) => {
  const Flag = FLAGS[code];
  if (!Flag) return null;
  return (
    <Flag
      aria-hidden="true"
      focusable="false"
      className={`inline-block h-3.5 w-[21px] shrink-0 rounded-[2px] ring-1 ring-black/10 dark:ring-white/15 ${className}`}
    />
  );
};

export default LanguageFlag;
