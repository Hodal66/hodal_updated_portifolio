import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { translations } from '../translations';
import { siteCopy } from '../translations/site';

const LanguageContext = createContext();
const STORAGE_KEY = 'portfolio-language';

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};

export const languages = [
  { code: 'en', flag: 'https://flagcdn.com/w40/gb.png', name: 'English' },
  { code: 'fr', flag: 'https://flagcdn.com/w40/fr.png', name: 'Français' },
  { code: 'sw', flag: 'https://flagcdn.com/w40/tz.png', name: 'Kiswahili' },
  { code: 'rw', flag: 'https://flagcdn.com/w40/rw.png', name: 'Kinyarwanda' },
];
const CODES = languages.map((l) => l.code);

// English ships with the page. The other languages are separate chunks that
// download only when a visitor picks one (or has picked one before).
const loaders = {
  fr: () => import('../translations/locales/fr.js'),
  sw: () => import('../translations/locales/sw.js'),
  rw: () => import('../translations/locales/rw.js'),
};
const loaded = { en: { ui: translations.en, site: siteCopy.en } };

async function loadLanguage(code) {
  if (loaded[code]) return loaded[code];
  const mod = await loaders[code]();
  loaded[code] = { ui: mod.ui, site: mod.site };
  return loaded[code];
}

function savedLanguage() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return CODES.includes(saved) ? saved : null;
  } catch {
    return null;
  }
}

/**
 * The first render is always English, so it matches the pre-rendered HTML.
 * A saved choice is applied right after, once its copy has downloaded.
 */
export const LanguageProvider = ({ children }) => {
  const [language, setLanguage] = useState('en');
  const [dict, setDict] = useState(loaded.en);

  const changeLanguage = useCallback((code) => {
    if (!CODES.includes(code)) return;
    loadLanguage(code)
      .then((d) => {
        setDict(d);
        setLanguage(code);
        try {
          localStorage.setItem(STORAGE_KEY, code);
        } catch {
          /* private mode */
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const saved = savedLanguage();
    if (saved && saved !== 'en') changeLanguage(saved);
  }, [changeLanguage]);

  useEffect(() => {
    document.documentElement.setAttribute('lang', language);
  }, [language]);

  const value = useMemo(() => {
    const t = (key) => {
      let v = dict.ui;
      let en = loaded.en.ui;
      for (const k of key.split('.')) {
        v = v?.[k];
        en = en?.[k];
      }
      return v || en || key;
    };
    return { language, changeLanguage, t, languages, site: dict.site };
  }, [language, changeLanguage, dict]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};

export default LanguageContext;
