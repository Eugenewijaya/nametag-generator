import React, { useState } from 'react';
import { ChevronDown, RotateCcw, Shuffle } from 'lucide-react';
import { useI18n } from '../i18n/useI18n';
import { COLORFUL_THEMES, NAMETAG_THEMES, TEMPLATE_THEMES } from '../themes/nametagThemes';
import type {
  FontSizeMode,
  Orientation,
  PaperSize,
  PrintConfig,
  ThemeMode,
  ThemePoolPreset,
} from '../types/nametag';
import { ScrambleText } from './ScrambleText';

interface ConfigPanelProps {
  config: PrintConfig;
  onUpdateConfig: (partial: Partial<PrintConfig>) => void;
  onShuffleThemes: () => void;
  onResetLabelSize: () => void;
}

/**
 * Progressive Disclosure Configuration Panel:
 * - Card 1 ("Kertas & Tema"): always open with the 90%-use essentials (Paper, Orientation, Random/Single Kawaii Themes)
 * - Card 2 ("Pengaturan Lanjutan"): collapsed by default with a crisp live summary of 5×3.5 cm, Margin, Gaps, and Font Mode
 */
export const ConfigPanel: React.FC<ConfigPanelProps> = ({
  config,
  onUpdateConfig,
  onShuffleThemes,
  onResetLabelSize,
}) => {
  const { t } = useI18n();
  const [advancedOpen, setAdvancedOpen] = useState(false);

  const isCustomLabelSize = config.labelWidthCm !== 5 || config.labelHeightCm !== 3.5;
  const overrideCount = Object.keys(config.themeOverrides ?? {}).length;

  const parseNum = (raw: string, fallback: number): number => {
    const parsed = Number(raw);
    return Number.isFinite(parsed) ? parsed : fallback;
  };

  const toggleCustomTheme = (themeId: string) => {
    const current = new Set(config.customThemeIds);
    if (current.has(themeId)) {
      if (current.size <= 1) return; // Keep at least 1 theme active
      current.delete(themeId);
    } else {
      current.add(themeId);
    }
    onUpdateConfig({
      themeMode: 'random',
      themePool: 'custom',
      customThemeIds: Array.from(current),
    });
  };

  const isThemeActiveInRandom = (themeId: string): boolean => {
    if (config.themePool === 'all') {
      return COLORFUL_THEMES.some((item) => item.id === themeId);
    }
    if (config.themePool === 'template') {
      return TEMPLATE_THEMES.some((item) => item.id === themeId);
    }
    return config.customThemeIds.includes(themeId);
  };

  const fontSummary =
    config.fontSizeMode === 'auto' ? t.fontAutoShort : `${config.manualFontSizePt} pt`;

  return (
    <>
      {/* Card 1: Everyday Essentials — Paper, Orientation & Kawaii Themes */}
      <section className="panel" aria-labelledby="theme-section-heading">
        <div className="panel-header">
          <div className="panel-title-group">
            <img
              src="/icons/puffy/11_dice_roll.png"
              alt=""
              className="puffy-panel-icon"
              aria-hidden="true"
            />
            <h2 id="theme-section-heading" className="panel-title">
              <ScrambleText text={t.paperAndThemeHeading} />
            </h2>
          </div>

          {config.themeMode === 'random' && (
            <button
              id="btn-shuffle-themes"
              type="button"
              className="btn btn-shuffle"
              onClick={onShuffleThemes}
              title={t.reshuffleTooltip}
            >
              <Shuffle size={14} />
              <ScrambleText text={t.reshuffle} />
            </button>
          )}
        </div>

        <div className="panel-body">
          {/* Paper & Orientation */}
          <div className="config-section">
            <div className="config-section-title">
              <span>
                <ScrambleText text={t.paperAndOrientation} />
              </span>
            </div>
            <div className="segmented-row">
              <div className="segmented-control" role="group" aria-label={t.paperSizeAria}>
                {(['A4', 'A5'] as PaperSize[]).map((size) => (
                  <button
                    key={size}
                    id={`btn-paper-${size.toLowerCase()}`}
                    type="button"
                    className={`segmented-btn ${config.paperSize === size ? 'active' : ''}`}
                    onClick={() => onUpdateConfig({ paperSize: size })}
                  >
                    {size}
                  </button>
                ))}
              </div>

              <div className="segmented-control" role="group" aria-label={t.orientationAria}>
                {(['portrait', 'landscape'] as Orientation[]).map((ori) => (
                  <button
                    key={ori}
                    id={`btn-orientation-${ori}`}
                    type="button"
                    className={`segmented-btn ${config.orientation === ori ? 'active' : ''}`}
                    onClick={() => onUpdateConfig({ orientation: ori })}
                  >
                    <ScrambleText text={ori === 'portrait' ? t.portrait : t.landscape} />
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Kawaii Kids Nametag Themes */}
          <div className="config-section">
            <div className="config-section-title">
              <span>
                <ScrambleText text={t.themesHeading} />
              </span>
              {overrideCount > 0 && (
                <button
                  id="btn-reset-all-overrides"
                  type="button"
                  className="btn-link-subtle"
                  onClick={() => onUpdateConfig({ themeOverrides: {} })}
                >
                  <ScrambleText text={`${t.resetAllOverrides} (${overrideCount})`} />
                </button>
              )}
            </div>

            <div className="segmented-control" role="group" aria-label={t.themeModeAria}>
              {(
                [
                  { id: 'random', label: t.themeModeRandom },
                  { id: 'single', label: t.themeModeSingle },
                ] as { id: ThemeMode; label: string }[]
              ).map((opt) => (
                <button
                  key={opt.id}
                  id={`btn-theme-mode-${opt.id}`}
                  type="button"
                  className={`segmented-btn ${config.themeMode === opt.id ? 'active' : ''}`}
                  onClick={() => onUpdateConfig({ themeMode: opt.id })}
                >
                  <ScrambleText text={opt.label} />
                </button>
              ))}
            </div>

            {config.themeMode === 'random' && (
              <div className="segmented-control" role="group" aria-label={t.themePoolAria}>
                {(
                  [
                    { id: 'all', label: t.poolAll },
                    { id: 'template', label: t.poolTemplate },
                    { id: 'custom', label: t.poolCustom },
                  ] as { id: ThemePoolPreset; label: string }[]
                ).map((preset) => (
                  <button
                    key={preset.id}
                    id={`btn-pool-${preset.id}`}
                    type="button"
                    className={`segmented-btn ${config.themePool === preset.id ? 'active' : ''}`}
                    onClick={() => onUpdateConfig({ themePool: preset.id })}
                  >
                    <ScrambleText text={preset.label} />
                  </button>
                ))}
              </div>
            )}

            <div className="theme-grid" role="list" aria-label={t.themeGridAria}>
              {NAMETAG_THEMES.map((theme) => {
                const isSelected =
                  config.themeMode === 'single'
                    ? config.selectedThemeId === theme.id
                    : isThemeActiveInRandom(theme.id);
                const localizedThemeName = t.themeNames[theme.id] ?? theme.name;

                return (
                  <button
                    key={theme.id}
                    id={`btn-theme-${theme.id}`}
                    type="button"
                    className={`theme-chip ${isSelected ? 'selected' : 'dimmed'}`}
                    onClick={() => {
                      if (config.themeMode === 'single') {
                        onUpdateConfig({ selectedThemeId: theme.id });
                      } else {
                        toggleCustomTheme(theme.id);
                      }
                    }}
                    title={
                      config.themeMode === 'single'
                        ? t.useThemeTooltip(localizedThemeName)
                        : t.toggleThemeTooltip(localizedThemeName)
                    }
                  >
                    <span className="theme-swatch" style={{ backgroundColor: theme.frameColor }}>
                      <span
                        className="theme-swatch-inner"
                        style={{ border: `1px solid ${theme.innerBorderColor}` }}
                        dangerouslySetInnerHTML={
                          theme.hasIcon ? { __html: theme.iconSvg } : undefined
                        }
                      />
                    </span>
                    <span className="theme-chip-name">
                      <ScrambleText text={localizedThemeName} />
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Card 2: Progressive Disclosure — Advanced Print Settings (collapsed by default) */}
      <section className="panel" aria-labelledby="config-section-heading">
        <div className={`panel-header ${advancedOpen ? '' : 'panel-header-clean'}`}>
          <button
            id="btn-toggle-advanced"
            type="button"
            className="panel-toggle-trigger advanced-trigger"
            onClick={() => setAdvancedOpen((prev) => !prev)}
            aria-expanded={advancedOpen}
          >
            <img
              src="/icons/puffy/08_toggle_switch.png"
              alt=""
              className="puffy-panel-icon"
              aria-hidden="true"
            />
            <span className="advanced-heading-col">
              <h2 id="config-section-heading" className="panel-title">
                <ScrambleText text={t.advancedSettingsHeading} />
              </h2>
              {!advancedOpen && (
                <span className="advanced-summary">
                  <ScrambleText
                    text={t.advancedSummary(
                      config.labelWidthCm,
                      config.labelHeightCm,
                      config.marginMm,
                      fontSummary
                    )}
                  />
                </span>
              )}
            </span>
            <ChevronDown
              size={16}
              className={`panel-chevron ${advancedOpen ? 'open' : ''}`}
              aria-hidden="true"
            />
          </button>

          {advancedOpen && isCustomLabelSize && (
            <button
              id="btn-reset-label-size"
              type="button"
              className="btn btn-ghost"
              onClick={onResetLabelSize}
              title={t.resetLabelSizeTooltip}
            >
              <RotateCcw size={13} />
              <ScrambleText text={t.resetLabelSize} />
            </button>
          )}
        </div>

        <div className={`panel-body ${advancedOpen ? '' : 'panel-body-collapsed'}`}>
          {/* Label Physical Dimensions */}
          <div className="config-section">
            <div className="config-section-title">
              <span>
                <ScrambleText text={t.physicalLabelDimensions} />
              </span>
              <span>
                {(config.labelWidthCm * 10).toFixed(0)} × {(config.labelHeightCm * 10).toFixed(0)}{' '}
                mm
              </span>
            </div>
            <div className="field-grid-2">
              <label className="field" htmlFor="input-label-width">
                <span className="field-label">
                  <ScrambleText text={t.labelWidth} />
                </span>
                <div className="input-with-unit">
                  <input
                    id="input-label-width"
                    type="number"
                    className="num-input"
                    min={1.5}
                    max={20}
                    step={0.1}
                    value={config.labelWidthCm}
                    onChange={(e) =>
                      onUpdateConfig({ labelWidthCm: parseNum(e.target.value, 5) })
                    }
                  />
                  <span className="input-unit">cm</span>
                </div>
              </label>

              <label className="field" htmlFor="input-label-height">
                <span className="field-label">
                  <ScrambleText text={t.labelHeight} />
                </span>
                <div className="input-with-unit">
                  <input
                    id="input-label-height"
                    type="number"
                    className="num-input"
                    min={1.2}
                    max={20}
                    step={0.1}
                    value={config.labelHeightCm}
                    onChange={(e) =>
                      onUpdateConfig({ labelHeightCm: parseNum(e.target.value, 3.5) })
                    }
                  />
                  <span className="input-unit">cm</span>
                </div>
              </label>
            </div>
          </div>

          {/* Margin & Gaps */}
          <div className="config-section">
            <div className="config-section-title">
              <span>
                <ScrambleText text={t.marginsAndSpacing} />
              </span>
            </div>
            <div className="field-grid-3">
              <label className="field" htmlFor="input-margin">
                <span className="field-label">
                  <ScrambleText text={t.margin} />
                </span>
                <div className="input-with-unit">
                  <input
                    id="input-margin"
                    type="number"
                    className="num-input"
                    min={0}
                    max={80}
                    step={1}
                    value={config.marginMm}
                    onChange={(e) => onUpdateConfig({ marginMm: parseNum(e.target.value, 5) })}
                  />
                  <span className="input-unit">mm</span>
                </div>
              </label>

              <label className="field" htmlFor="input-gap-x">
                <span className="field-label">
                  <ScrambleText text={t.horizontalGap} />
                </span>
                <div className="input-with-unit">
                  <input
                    id="input-gap-x"
                    type="number"
                    className="num-input"
                    min={0}
                    max={40}
                    step={0.5}
                    value={config.horizontalGapMm}
                    onChange={(e) =>
                      onUpdateConfig({ horizontalGapMm: parseNum(e.target.value, 0) })
                    }
                  />
                  <span className="input-unit">mm</span>
                </div>
              </label>

              <label className="field" htmlFor="input-gap-y">
                <span className="field-label">
                  <ScrambleText text={t.verticalGap} />
                </span>
                <div className="input-with-unit">
                  <input
                    id="input-gap-y"
                    type="number"
                    className="num-input"
                    min={0}
                    max={40}
                    step={0.5}
                    value={config.verticalGapMm}
                    onChange={(e) =>
                      onUpdateConfig({ verticalGapMm: parseNum(e.target.value, 0) })
                    }
                  />
                  <span className="input-unit">mm</span>
                </div>
              </label>
            </div>
          </div>

          {/* Font Sizing Mode */}
          <div className="config-section">
            <div className="config-section-title">
              <span>
                <ScrambleText text={t.fontSizeHeading} />
              </span>
            </div>
            <div className="segmented-control" role="group" aria-label={t.fontSizeModeAria}>
              {(['auto', 'manual'] as FontSizeMode[]).map((mode) => (
                <button
                  key={mode}
                  id={`btn-font-${mode}`}
                  type="button"
                  className={`segmented-btn ${config.fontSizeMode === mode ? 'active' : ''}`}
                  onClick={() => onUpdateConfig({ fontSizeMode: mode })}
                >
                  <ScrambleText text={mode === 'auto' ? t.fontAuto : t.fontManual} />
                </button>
              ))}
            </div>

            {config.fontSizeMode === 'manual' && (
              <div className="font-slider-row">
                <input
                  id="input-manual-font-pt"
                  type="range"
                  min={6}
                  max={24}
                  step={0.5}
                  value={config.manualFontSizePt}
                  onChange={(e) =>
                    onUpdateConfig({ manualFontSizePt: parseNum(e.target.value, 13) })
                  }
                  aria-label={t.manualFontAria}
                />
                <span className="font-pt-badge">{config.manualFontSizePt} pt</span>
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
};
