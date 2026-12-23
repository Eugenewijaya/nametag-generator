import React from 'react';
import { Copy, Sparkles, Trash2 } from 'lucide-react';
import { MAX_COPIES_PER_NAME, MIN_COPIES_PER_NAME } from '../engine/layout';
import { useScrambleText } from '../hooks/useScrambleText';
import { useI18n } from '../i18n/useI18n';
import type { DocumentLayout } from '../types/nametag';
import { ScrambleText } from './ScrambleText';

interface NameInputPanelProps {
  rawInput: string;
  copiesPerName: number;
  onChangeInput: (value: string) => void;
  onChangeCopies: (copies: number) => void;
  onFillSample: () => void;
  onClear: () => void;
  layout: DocumentLayout;
}

const QUICK_COPY_PRESETS = [1, 2, 3, 4] as const;

export const NameInputPanel: React.FC<NameInputPanelProps> = ({
  rawInput,
  copiesPerName,
  onChangeInput,
  onChangeCopies,
  onFillSample,
  onClear,
  layout,
}) => {
  const { t } = useI18n();
  const hasText = rawInput.trim().length > 0;
  const placeholderScramble = useScrambleText(t.textareaPlaceholder, 360);
  const animatedPlaceholder = placeholderScramble.isScrambling
    ? placeholderScramble.locked + placeholderScramble.scrambled
    : t.textareaPlaceholder;

  const handleCustomCopies = (raw: string) => {
    const parsed = parseInt(raw, 10);
    if (!Number.isFinite(parsed)) return;
    const clamped = Math.max(MIN_COPIES_PER_NAME, Math.min(MAX_COPIES_PER_NAME, parsed));
    onChangeCopies(clamped);
  };

  return (
    <section className="panel" aria-labelledby="input-section-heading">
      <div className="panel-header">
        <div className="panel-title-group">
          <img
            src="/icons/puffy/07_megaphone_announce.png"
            alt=""
            className="puffy-panel-icon"
            aria-hidden="true"
          />
          <h2 id="input-section-heading" className="panel-title">
            <ScrambleText text={t.nameListHeading} />
          </h2>
        </div>

        <div className="panel-header-actions">
          <button
            id="btn-fill-sample"
            type="button"
            className="btn btn-ghost"
            onClick={onFillSample}
            title={t.fillSampleTooltip}
          >
            <Sparkles size={14} />
            <ScrambleText text={t.fillSample} />
          </button>
          <button
            id="btn-clear-input"
            type="button"
            className="btn btn-danger-ghost"
            onClick={onClear}
            disabled={!hasText}
            title={t.clearTooltip}
          >
            <Trash2 size={14} />
            <ScrambleText text={t.clear} />
          </button>
        </div>
      </div>

      <div className="panel-body">
        <textarea
          id="names-textarea"
          className="name-textarea"
          value={rawInput}
          onChange={(e) => onChangeInput(e.target.value)}
          placeholder={animatedPlaceholder}
          spellCheck={false}
          aria-label={t.textareaAria}
        />

        <p className="input-helper">
          <ScrambleText text={t.inputHelper} />
        </p>

        {/* Copies per Name Selector (auto 2x by default, fully customizable) */}
        <div className="copies-card">
          <div className="copies-header">
            <span className="copies-label">
              <Copy size={13} />
              <ScrambleText text={t.copiesLabel} />
            </span>
            <span className="copies-hint" id="copies-hint-text">
              <ScrambleText text={t.copiesHint(copiesPerName)} />
            </span>
          </div>

          <div className="copies-controls" role="group" aria-label={t.copiesAria}>
            <div className="copies-presets">
              {QUICK_COPY_PRESETS.map((preset) => (
                <button
                  key={preset}
                  id={`btn-copies-${preset}`}
                  type="button"
                  className={`copies-pill-btn ${copiesPerName === preset ? 'active' : ''}`}
                  aria-pressed={copiesPerName === preset}
                  onClick={() => onChangeCopies(preset)}
                >
                  {preset}×
                </button>
              ))}
            </div>

            <div className="copies-stepper">
              <button
                id="btn-copies-dec"
                type="button"
                className="stepper-btn"
                onClick={() => onChangeCopies(Math.max(MIN_COPIES_PER_NAME, copiesPerName - 1))}
                disabled={copiesPerName <= MIN_COPIES_PER_NAME}
                aria-label="-1"
              >
                −
              </button>
              <input
                id="input-copies-per-name"
                type="number"
                className="copies-input"
                min={MIN_COPIES_PER_NAME}
                max={MAX_COPIES_PER_NAME}
                step={1}
                value={copiesPerName}
                onChange={(e) => handleCustomCopies(e.target.value)}
                aria-label={t.copiesCustomAria}
              />
              <button
                id="btn-copies-inc"
                type="button"
                className="stepper-btn"
                onClick={() => onChangeCopies(Math.min(MAX_COPIES_PER_NAME, copiesPerName + 1))}
                disabled={copiesPerName >= MAX_COPIES_PER_NAME}
                aria-label="+1"
              >
                +
              </button>
            </div>
          </div>
        </div>

        <div className="stats-grid" aria-label={t.statsAria}>
          <div className="stat-box">
            <span id="stat-total-names" className="stat-value">
              {layout.names.length}
            </span>
            <span className="stat-label">
              <ScrambleText text={t.statNames} />
            </span>
          </div>
          <div className="stat-box">
            <span id="stat-total-labels" className="stat-value">
              {layout.totalLabels}
            </span>
            <span className="stat-label">
              <ScrambleText text={t.statLabels} />
            </span>
          </div>
          <div className="stat-box">
            <span id="stat-capacity" className="stat-value">
              {layout.metrics.capacityPerPage}
            </span>
            <span className="stat-label">
              <ScrambleText text={t.statPerPage} />
            </span>
          </div>
          <div className="stat-box">
            <span id="stat-total-pages" className="stat-value">
              {layout.totalPages}
            </span>
            <span className="stat-label">
              <ScrambleText text={t.statPages} />
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
