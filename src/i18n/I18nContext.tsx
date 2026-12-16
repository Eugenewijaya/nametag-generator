import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { SUPPORTED_LOCALES, TRANSLATIONS, type Locale } from './translations';
import { I18nContext, type I18nContextValue } from './useI18n';

const STORAGE_KEY = 'nametag_generator_locale';

function getInitialLocale(): Locale {
  if (typeof window === 'undefined') return 'id';
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'id' || saved === 'en' || saved === 'zh-CN') {
      return saved;
    }
  } catch {
    // Ignore storage access errors in private mode
  }
  return 'id';
}

export const I18nProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [locale, setLocaleState] = useState<Locale>(getInitialLocale);
  const [previousLocale, setPreviousLocale] = useState<Locale>(locale);
  const [transitionId, setTransitionId] = useState<number>(0);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState((current) => {
      if (current === next) return current;
      setPreviousLocale(current);
      setTransitionId((id) => id + 1);
      try {
        window.localStorage.setItem(STORAGE_KEY, next);
      } catch {
        // Ignore storage write errors
      }
      return next;
    });
  }, []);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const meta = SUPPORTED_LOCALES.find((item) => item.code === locale);
    document.documentElement.lang = meta?.htmlLang ?? 'id';
    document.title = TRANSLATIONS[locale].metaTitle;
  }, [locale]);

  const value = useMemo<I18nContextValue>(
    () => ({
      locale,
      previousLocale,
      transitionId,
      t: TRANSLATIONS[locale],
      setLocale,
    }),
    [locale, previousLocale, transitionId, setLocale]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
};
