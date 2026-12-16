import React from 'react';
import { Globe } from 'lucide-react';
import { useI18n } from '../i18n/useI18n';
import { SUPPORTED_LOCALES } from '../i18n/translations';

export const LanguageSwitcher: React.FC = () => {
  const { locale, setLocale, t, transitionId } = useI18n();

  return (
    <div
      id="language-switcher"
      className="lang-switcher"
      role="group"
      aria-label={t.langSwitcherAria}
    >
      <span
        key={transitionId}
        className={`lang-globe ${transitionId > 0 ? 'lang-globe-animate' : ''}`}
        aria-hidden="true"
      >
        <Globe size={14} />
      </span>
      {SUPPORTED_LOCALES.map((item) => {
        const isActive = locale === item.code;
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
