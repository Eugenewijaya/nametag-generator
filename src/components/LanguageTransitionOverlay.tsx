import React from 'react';
import { SUPPORTED_LOCALES, type Locale } from '../i18n/translations';
import { useI18n } from '../i18n/useI18n';

const TRANSITION_SUBTITLES: Record<Locale, string> = {
  id: 'Menyiapkan antarmuka Bahasa Indonesia...',
  en: 'Switching interface to English...',
  'zh-CN': '正在切换至简体中文界面...',
};

/**
 * Fullscreen motion curtain & preloader overlay rendered during language switches:
 * - Phase `entering`: smooth vertical curtain wipes up to cover the entire viewport
 * - Phase `loading`: holds cleanly as a preloader while locale & fonts commit underneath
 * - Phase `exiting`: sweeps away upward to unveil the newly translated page in one snap
 */
export const LanguageTransitionOverlay: React.FC = () => {
  const { transition } = useI18n();

  if (transition.phase === 'idle') {
    return null;
  }

  const targetMeta =
    SUPPORTED_LOCALES.find((item) => item.code === transition.targetLocale) ?? SUPPORTED_LOCALES[0];

  return (
    <div
      id="lang-transition-overlay"
      className={`lang-curtain lang-curtain--${transition.phase}`}
      role="status"
      aria-live="polite"
      aria-busy={transition.phase !== 'exiting'}
      data-phase={transition.phase}
      data-target-locale={targetMeta.code}
    >
      <div className="lang-curtain-inner">
        <div className="lang-curtain-emblem" aria-hidden="true">
          <img
            src="/icons/puffy/17_graduation_cap.png"
            alt=""
            className="lang-curtain-icon"
          />
        </div>

        <span className="lang-curtain-code">{targetMeta.shortLabel}</span>
        <div className="lang-curtain-title">{targetMeta.nativeName}</div>
        <div className="lang-curtain-subtitle">{TRANSITION_SUBTITLES[targetMeta.code]}</div>

        <div className="lang-curtain-track" aria-hidden="true">
          <div className="lang-curtain-bar" />
        </div>
      </div>
    </div>
  );
};
