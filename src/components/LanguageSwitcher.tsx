import React from 'react';
import { Globe } from 'lucide-react';
import { SUPPORTED_LOCALES } from '../i18n/translations';
import { useI18n } from '../i18n/useI18n';

export const LanguageSwitcher: React.FC = () => {
  const { locale, setLocale, t, transition } = useI18n();
  const isSwitching = transition.phase !== 'idle';

  return (
    <div
      id="language-switcher"
      className="lang-switcher"
      role="group"
      aria-label={t.langSwitcherAria}
    >
      <span
        className={`lang-globe ${isSwitching ? 'lang-globe-animate' : ''}`}
        aria-hidden="true"
      >
        <Globe size={14} />
      </span>
      {SUPPORTED_LOCALES.map((item) => {
        const isActive =
          isSwitching ? transition.targetLocale === item.code : locale === item.code;
        return (
          <button
            key={item.code}
            id={`btn-lang-${item.code.toLowerCase()}`}
            type="button"
            className={`lang-btn ${isActive ? 'active' : ''}`}
            aria-pressed={isActive}
            title={item.nativeName}
            onClick={() => setLocale(item.code)}
          >
            {item.shortLabel}
          </button>
        );
      })}
    </div>
  );
};
