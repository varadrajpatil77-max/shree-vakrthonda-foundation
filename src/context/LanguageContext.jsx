import { createContext, useContext, useEffect, useState } from 'react';
import { translations } from '../i18n/translations';

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(() => {
    try {
      const saved = localStorage.getItem('svf_lang');
      return saved === 'mr' ? 'mr' : 'en';
    } catch {
      return 'en';
    }
  });

  useEffect(() => {
    document.documentElement.setAttribute('lang', lang);
    document.documentElement.setAttribute('data-lang', lang);
    document.title =
      lang === 'mr'
        ? 'श्री वक्रतुंड फाउंडेशन | कडगाव, महाराष्ट्र'
        : 'Shree Vakrthonda Foundation | Kadgaon, Maharashtra';
    try {
      localStorage.setItem('svf_lang', lang);
    } catch {
      // ignore storage errors
    }
  }, [lang]);

  const setLang = (next) => setLangState(next === 'mr' ? 'mr' : 'en');
  const toggleLang = () => setLangState((prev) => (prev === 'en' ? 'mr' : 'en'));
  const t = translations[lang];

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider');
  return ctx;
}
