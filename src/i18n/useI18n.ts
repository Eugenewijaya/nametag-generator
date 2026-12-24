import { createContext, useContext } from 'react';
import type { Locale, TranslationDictionary } from './translations';

export type LanguageTransitionPhase = 'idle' | 'entering' | 'loading' | 'exiting';

export interface LanguageTransitionState {
  phase: LanguageTransitionPhase;
  targetLocale: Locale;
}

export interface I18nContextValue {
  locale: Locale;
  t: TranslationDictionary;
  transition: LanguageTransitionState;
  setLocale: (next: Locale) => void;
}

export const I18nContext = createContext<I18nContextValue | null>(null);

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    throw new Error('useI18n must be used within an I18nProvider');
  }
  return ctx;
}
