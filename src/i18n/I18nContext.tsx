import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { SUPPORTED_LOCALES, TRANSLATIONS, type Locale } from './translations';
import { I18nContext, type I18nContextValue, type LanguageTransitionState } from './useI18n';

const STORAGE_KEY = 'nametag_generator_locale';

// Motion timings (ms): sweep curtain in -> swap & preloader settle -> sweep curtain out
const CURTAIN_ENTER_MS = 320;
const PRELOADER_MIN_HOLD_MS = 280;
const CURTAIN_EXIT_MS = 340;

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

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export const I18nProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [locale, setLocaleState] = useState<Locale>(getInitialLocale);
  const [transition, setTransition] = useState<LanguageTransitionState>({
    phase: 'idle',
    targetLocale: locale,
  });

  const timersRef = useRef<number[]>([]);
  const localeRef = useRef<Locale>(locale);
  const activeRunIdRef = useRef<number>(0);

  useEffect(() => {
    localeRef.current = locale;
  }, [locale]);

  const clearTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  const applyLocaleImmediate = useCallback((next: Locale) => {
    setLocaleState(next);
    localeRef.current = next;
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage write errors
    }
  }, []);

  const setLocale = useCallback(
    (next: Locale) => {
      if (next === localeRef.current && transition.phase === 'idle') return;
      if (next === transition.targetLocale && transition.phase !== 'idle') return;

      clearTimers();
      const runId = ++activeRunIdRef.current;

      // Respect OS reduced-motion preference: swap cleanly without fullscreen sweep
      if (prefersReducedMotion()) {
        applyLocaleImmediate(next);
        setTransition({ phase: 'idle', targetLocale: next });
        return;
      }

      // Phase 1: Fullscreen motion curtain sweeps in to cover the entire page
      setTransition({ phase: 'entering', targetLocale: next });

      const t1 = window.setTimeout(() => {
        if (activeRunIdRef.current !== runId) return;

        // Phase 2: Curtain fully covers the screen -> show preloader & swap locale underneath
        setTransition({ phase: 'loading', targetLocale: next });
        applyLocaleImmediate(next);

        // Wait at least PRELOADER_MIN_HOLD_MS AND wait for browser fonts to be ready before revealing
        const fontsReadyPromise: Promise<unknown> =
          typeof document !== 'undefined' && 'fonts' in document && document.fonts?.ready
            ? document.fonts.ready.catch(() => undefined)
            : Promise.resolve();

        const minHoldPromise = new Promise<void>((resolve) => {
          const holdTimer = window.setTimeout(resolve, PRELOADER_MIN_HOLD_MS);
          timersRef.current.push(holdTimer);
        });

        Promise.all([minHoldPromise, fontsReadyPromise]).then(() => {
          if (activeRunIdRef.current !== runId) return;

          // Phase 3: Curtain sweeps away smoothly, revealing the freshly translated page
          setTransition({ phase: 'exiting', targetLocale: next });

          const t3 = window.setTimeout(() => {
            if (activeRunIdRef.current !== runId) return;
            setTransition({ phase: 'idle', targetLocale: next });
          }, CURTAIN_EXIT_MS);
          timersRef.current.push(t3);
        });
      }, CURTAIN_ENTER_MS);

      timersRef.current.push(t1);
    },
    [applyLocaleImmediate, clearTimers, transition.phase, transition.targetLocale]
  );

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const meta = SUPPORTED_LOCALES.find((item) => item.code === locale);
    document.documentElement.lang = meta?.htmlLang ?? 'id';
    document.title = TRANSLATIONS[locale].metaTitle;
  }, [locale]);

  const value = useMemo<I18nContextValue>(
    () => ({
      locale,
      t: TRANSLATIONS[locale],
      transition,
      setLocale,
    }),
    [locale, transition, setLocale]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
};
