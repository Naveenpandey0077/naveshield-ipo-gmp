'use client';

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { dictionaries, type Dictionary, type Lang } from '@/i18n/dictionary';

interface LangContext {
  lang: Lang;
  t: Dictionary;
  toggle: () => void;
}

const Ctx = createContext<LangContext>({ lang: 'hi', t: dictionaries.hi, toggle: () => {} });

const STORAGE_KEY = 'naveshield-lang';

/** Hindi by default (that is what the static HTML and search engines get); English on toggle, remembered in localStorage. */
export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>('hi');

  useEffect(() => {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'en' || saved === 'hi') setLang(saved);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const toggle = useCallback(() => {
    setLang((prev) => {
      const next: Lang = prev === 'hi' ? 'en' : 'hi';
      try {
        window.localStorage.setItem(STORAGE_KEY, next);
      } catch {
        /* private mode */
      }
      return next;
    });
  }, []);

  return <Ctx.Provider value={{ lang, t: dictionaries[lang], toggle }}>{children}</Ctx.Provider>;
}

export const useLang = () => useContext(Ctx);
