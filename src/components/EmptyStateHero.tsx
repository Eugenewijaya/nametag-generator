import React from 'react';
import { Upload, Users } from 'lucide-react';
import { useI18n } from '../i18n/useI18n';
import { getThemeById } from '../themes/nametagThemes';
import { ScrambleText } from './ScrambleText';

interface EmptyStateHeroProps {
  onFillSample: () => void;
  onTriggerImport: () => void;
}

const DEMO_STICKERS = [
  { themeId: 'backpack', nameByLocale: { id: 'Andi', en: 'Emma', 'zh-CN': '陈小明' } },
  { themeId: 'pencil-cup', nameByLocale: { id: 'Andi', en: 'Emma', 'zh-CN': '陈小明' } },
  { themeId: 'happy-dino', nameByLocale: { id: 'Citra', en: 'Liam', 'zh-CN': '林思涵' } },
  { themeId: 'paper-plane', nameByLocale: { id: 'Citra', en: 'Liam', 'zh-CN': '林思涵' } },
] as const;

/**
 * Interactive empty state showing 4 miniature live-styled 5 × 3.5 cm kawaii stickers
 * so first-time users immediately see the real output before typing a single character.
 */
export const EmptyStateHero: React.FC<EmptyStateHeroProps> = ({
  onFillSample,
  onTriggerImport,
}) => {
  const { t, locale } = useI18n();

  return (
    <div className="empty-state" id="empty-state">
      <div className="empty-showcase-wrap" aria-hidden="true">
        <div className="empty-showcase-grid">
          {DEMO_STICKERS.map((item, idx) => {
            const theme = getThemeById(item.themeId);
            const demoName = item.nameByLocale[locale];
            return (
              <div
                key={`${item.themeId}-${idx}`}
                className="mini-sticker"
                style={{ backgroundColor: theme.frameColor }}
              >
                <div
                  className="mini-sticker-inner"
                  style={{ borderColor: theme.innerBorderColor }}
                >
                  <span
                    className="mini-sticker-icon"
                    dangerouslySetInnerHTML={{ __html: theme.iconSvg }}
                  />
                  <span className="mini-sticker-text-col">
                    <span className="mini-sticker-name">{demoName}</span>
                    <span className="mini-sticker-dash" />
                  </span>
                </div>
              </div>
            );
          })}
        </div>
        <span className="empty-showcase-caption">
          <img
            src="/icons/puffy/03_trophy_win.png"
            alt=""
            className="puffy-pill-icon"
          />
          <ScrambleText text={t.emptyPreviewCaption} />
        </span>
      </div>

      <h3 className="empty-title">
        <ScrambleText text={t.emptyTitle} />
      </h3>
      <p className="empty-desc">
        <ScrambleText text={t.emptyDesc} />
      </p>

      <div className="empty-actions">
        <button
          id="btn-empty-fill-sample"
          type="button"
          className="btn btn-primary"
          onClick={onFillSample}
        >
          <Users size={15} />
          <ScrambleText text={t.emptyCta} />
        </button>
        <button
          id="btn-empty-import-csv"
          type="button"
          className="btn btn-secondary"
          onClick={onTriggerImport}
        >
          <Upload size={15} />
          <ScrambleText text={t.emptyImportCta} />
        </button>
      </div>
    </div>
  );
};
