import React, { useEffect } from 'react';
import { RotateCcw, X } from 'lucide-react';
import { useI18n } from '../i18n/useI18n';
import { NAMETAG_THEMES } from '../themes/nametagThemes';
import type { PlacedLabel } from '../types/nametag';
import { ScrambleText } from './ScrambleText';

interface LabelThemePopoverProps {
  label: PlacedLabel;
  onSelectTheme: (labelIndex: number, themeId: string) => void;
  onResetTheme: (labelIndex: number) => void;
  onClose: () => void;
}

/**
 * Origin-aware floating inspector bar allowing 1-click theme customization for any clicked label on the sheet.
 */
export const LabelThemePopover: React.FC<LabelThemePopoverProps> = ({
  label,
  onSelectTheme,
  onResetTheme,
  onClose,
}) => {
  const { t } = useI18n();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return (
    <div
      id="label-theme-popover"
      className="label-popover"
      role="dialog"
      aria-label={t.labelPopoverTitle(label.index + 1)}
    >
      <div className="label-popover-header">
        <div className="label-popover-meta">
          <span className="label-popover-badge">
            <ScrambleText text={t.labelPopoverTitle(label.index + 1)} />
          </span>
          <strong className="label-popover-name">{label.name}</strong>
          <span className="label-popover-font">
            <ScrambleText text={t.labelFontMeta(label.fittedText.fontSizePt)} />
          </span>
        </div>

        <div className="label-popover-actions">
          {label.isThemeOverridden && (
            <button
              id="btn-reset-single-theme"
              type="button"
              className="btn btn-ghost"
              onClick={() => onResetTheme(label.index)}
            >
              <RotateCcw size={13} />
              <ScrambleText text={t.resetLabelTheme} />
            </button>
          )}
          <button
            id="btn-close-label-popover"
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label={t.closePopoverAria}
          >
            <X size={16} />
          </button>
        </div>
      </div>

      <div className="label-popover-swatches" role="list">
        {NAMETAG_THEMES.map((theme) => {
          const active = label.theme.id === theme.id;
          const themeLabel = t.themeNames[theme.id] ?? theme.name;
          return (
            <button
              key={theme.id}
              id={`popover-theme-${theme.id}`}
              type="button"
              className={`popover-swatch-btn ${active ? 'active' : ''}`}
              onClick={() => onSelectTheme(label.index, theme.id)}
              title={themeLabel}
              aria-pressed={active}
            >
              <span className="theme-swatch" style={{ backgroundColor: theme.frameColor }}>
                <span
                  className="theme-swatch-inner"
                  style={{ border: `1px solid ${theme.innerBorderColor}` }}
                  dangerouslySetInnerHTML={theme.hasIcon ? { __html: theme.iconSvg } : undefined}
                />
              </span>
              <span className="popover-swatch-label">
                <ScrambleText text={themeLabel} />
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
