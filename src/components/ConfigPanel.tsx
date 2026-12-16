import React from 'react';
import {
  Palette,
  RotateCcw,
  Shuffle,
  SlidersHorizontal,
} from 'lucide-react';
import { COLORFUL_THEMES, NAMETAG_THEMES, TEMPLATE_THEMES } from '../themes/nametagThemes';
import type {
  FontSizeMode,
  Orientation,
  PaperSize,
  PrintConfig,
  ThemeMode,
  ThemePoolPreset,
} from '../types/nametag';

interface ConfigPanelProps {
  config: PrintConfig;
  onUpdateConfig: (partial: Partial<PrintConfig>) => void;
  onShuffleThemes: () => void;
  onResetLabelSize: () => void;
}

export const ConfigPanel: React.FC<ConfigPanelProps> = ({
  config,
  onUpdateConfig,
  onShuffleThemes,
  onResetLabelSize,
}) => {
  const isCustomLabelSize = config.labelWidthCm !== 5 || config.labelHeightCm !== 3.5;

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
      return COLORFUL_THEMES.some((t) => t.id === themeId);
    }
    if (config.themePool === 'template') {
      return TEMPLATE_THEMES.some((t) => t.id === themeId);
    }
    return config.customThemeIds.includes(themeId);
  };

  return (
    <>
      {/* Print & Layout Settings */}
      <section className="panel" aria-labelledby="config-section-heading">
        <div className="panel-header">
          <div className="panel-title-group">
            <SlidersHorizontal size={16} />
            <h2 id="config-section-heading" className="panel-title">
              Pengaturan Cetak
            </h2>
          </div>
          {isCustomLabelSize && (
            <button
              id="btn-reset-label-size"
              type="button"
              className="btn btn-ghost"
              onClick={onResetLabelSize}
              title="Kembalikan ke ukuran standar 5 × 3,5 cm"
            >
              <RotateCcw size={13} />
              Reset 5×3,5
            </button>
          )}
        </div>

        <div className="panel-body">
          {/* Paper & Orientation */}
          <div className="config-section">
            <div className="config-section-title">
              <span>Kertas &amp; Orientasi</span>
            </div>
            <div className="segmented-row">
              <div className="segmented-control" role="group" aria-label="Ukuran Kertas">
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

              <div className="segmented-control" role="group" aria-label="Orientasi Kertas">
                {(['portrait', 'landscape'] as Orientation[]).map((ori) => (
                  <button
                    key={ori}
                    id={`btn-orientation-${ori}`}
                    type="button"
                    className={`segmented-btn ${config.orientation === ori ? 'active' : ''}`}
                    onClick={() => onUpdateConfig({ orientation: ori })}
                  >
                    {ori === 'portrait' ? 'Portrait' : 'Landscape'}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Label Physical Dimensions */}
          <div className="config-section">
            <div className="config-section-title">
              <span>Dimensi Fisik Label</span>
              <span>{(config.labelWidthCm * 10).toFixed(0)} × {(config.labelHeightCm * 10).toFixed(0)} mm</span>
            </div>
            <div className="field-grid-2">
              <label className="field" htmlFor="input-label-width">
                <span className="field-label">Lebar Label</span>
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
                <span className="field-label">Tinggi Label</span>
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
              <span>Margin &amp; Jarak Antarlabel</span>
            </div>
            <div className="field-grid-3">
              <label className="field" htmlFor="input-margin">
                <span className="field-label">Margin</span>
                <div className="input-with-unit">
                  <input
                    id="input-margin"
                    type="number"
                    className="num-input"
                    min={0}
                    max={80}
                    step={1}
                    value={config.marginMm}
                    onChange={(e) =>
                      onUpdateConfig({ marginMm: parseNum(e.target.value, 5) })
                    }
                  />
                  <span className="input-unit">mm</span>
                </div>
              </label>

              <label className="field" htmlFor="input-gap-x">
                <span className="field-label">Jarak H.</span>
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
                <span className="field-label">Jarak V.</span>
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
              <span>Ukuran Font</span>
            </div>
            <div className="segmented-control" role="group" aria-label="Mode Ukuran Font">
              {(['auto', 'manual'] as FontSizeMode[]).map((mode) => (
                <button
                  key={mode}
                  id={`btn-font-${mode}`}
                  type="button"
                  className={`segmented-btn ${config.fontSizeMode === mode ? 'active' : ''}`}
                  onClick={() => onUpdateConfig({ fontSizeMode: mode })}
                >
                  {mode === 'auto' ? 'Otomatis (Disarankan)' : 'Manual'}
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
                  aria-label="Ukuran font manual dalam point"
                />
                <span className="font-pt-badge">{config.manualFontSizePt} pt</span>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Theme Randomizer & Selector */}
      <section className="panel" aria-labelledby="theme-section-heading">
        <div className="panel-header">
          <div className="panel-title-group">
            <Palette size={16} />
            <h2 id="theme-section-heading" className="panel-title">
              Tema NameTag
            </h2>
          </div>

          {config.themeMode === 'random' && (
            <button
              id="btn-shuffle-themes"
              type="button"
              className="btn btn-shuffle"
              onClick={onShuffleThemes}
              title="Acak ulang distribusi tema pada semua label"
            >
              <Shuffle size={14} />
              Acak Ulang
            </button>
          )}
        </div>

        <div className="panel-body">
          <div className="segmented-control" role="group" aria-label="Mode Tema">
            {(
              [
                { id: 'random', label: 'Acak Otomatis' },
                { id: 'single', label: 'Satu Tema' },
              ] as { id: ThemeMode; label: string }[]
            ).map((opt) => (
              <button
                key={opt.id}
                id={`btn-theme-mode-${opt.id}`}
                type="button"
                className={`segmented-btn ${config.themeMode === opt.id ? 'active' : ''}`}
                onClick={() => onUpdateConfig({ themeMode: opt.id })}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {config.themeMode === 'random' && (
            <div className="segmented-control" role="group" aria-label="Pilihan Koleksi Tema Acak">
              {(
                [
                  { id: 'all', label: 'Semua (12)' },
                  { id: 'template', label: 'Template Asli (4)' },
                  { id: 'custom', label: 'Pilih Custom' },
                ] as { id: ThemePoolPreset; label: string }[]
              ).map((preset) => (
                <button
                  key={preset.id}
                  id={`btn-pool-${preset.id}`}
                  type="button"
                  className={`segmented-btn ${config.themePool === preset.id ? 'active' : ''}`}
                  onClick={() => onUpdateConfig({ themePool: preset.id })}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          )}

          <div className="theme-grid" role="list" aria-label="Daftar tema nametag">
            {NAMETAG_THEMES.map((theme) => {
              const isSelected =
                config.themeMode === 'single'
                  ? config.selectedThemeId === theme.id
                  : isThemeActiveInRandom(theme.id);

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
                      ? `Gunakan tema ${theme.name}`
                      : `Klik untuk mengaktifkan/nonaktifkan ${theme.name} dalam acakan`
                  }
                >
                  <span
                    className="theme-swatch"
                    style={{ backgroundColor: theme.frameColor }}
                  >
                    <span
                      className="theme-swatch-inner"
                      style={{ border: `1px solid ${theme.innerBorderColor}` }}
                      dangerouslySetInnerHTML={
                        theme.hasIcon ? { __html: theme.iconSvg } : undefined
                      }
                    />
                  </span>
                  <span className="theme-chip-name">{theme.name}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
};
