import React from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  Trash2,
  Upload,
  Users,
  Wand2,
} from 'lucide-react';
import { MAX_COPIES_PER_NAME, MIN_COPIES_PER_NAME } from '../engine/layout';
import type { DuplicateInfo } from '../engine/nameTools';
import { useScrambleText } from '../hooks/useScrambleText';
import { useI18n } from '../i18n/useI18n';
import type { DocumentLayout } from '../types/nametag';
import { ScrambleText } from './ScrambleText';

interface NameInputPanelProps {
  rawInput: string;
  copiesPerName: number;
  hasSavedDraft: boolean;
  duplicates: DuplicateInfo;
  onChangeInput: (value: string) => void;
  onChangeCopies: (copies: number) => void;
  onFillSample: () => void;
  onCleanList: () => void;
  onTriggerImport: () => void;
  onRemoveDuplicates: () => void;
  onClear: () => void;
  layout: DocumentLayout;
}

const QUICK_COPY_PRESETS = [1, 2, 3, 4] as const;

export const NameInputPanel: React.FC<NameInputPanelProps> = ({
  rawInput,
  copiesPerName,
  hasSavedDraft,
  duplicates,
  onChangeInput,
  onChangeCopies,
  onFillSample,
  onCleanList,
  onTriggerImport,
  onRemoveDuplicates,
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

        {hasSavedDraft && hasText && (
          <span className="saved-pill" id="draft-saved-badge">
            <Check size={12} />
            <ScrambleText text={t.draftSaved} />
          </span>
        )}
      </div>

      <div className="panel-body">
        {/* Compact Smart Input Action Bar */}
        <div className="input-tools-bar">
          <button
            id="btn-fill-sample"
            type="button"
            className="tool-chip-btn"
            onClick={onFillSample}
            title={t.fillSampleTooltip}
          >
            <Users size={13} />
            <ScrambleText text={t.fillSample} />
          </button>

          <button
            id="btn-clean-names"
            type="button"
            className="tool-chip-btn"
            onClick={onCleanList}
            disabled={!hasText}
            title={t.cleanListTooltip}
          >
            <Wand2 size={13} />
            <ScrambleText text={t.cleanList} />
          </button>

          <button
            id="btn-import-csv"
            type="button"
            className="tool-chip-btn"
            onClick={onTriggerImport}
            title={t.importFileTooltip}
          >
            <Upload size={13} />
            <ScrambleText text={t.importFile} />
          </button>

          <button
            id="btn-clear-input"
            type="button"
            className="tool-chip-btn tool-chip-danger"
            onClick={onClear}
            disabled={!hasText}
            title={t.clearTooltip}
          >
            <Trash2 size={13} />
            <ScrambleText text={t.clear} />
          </button>
        </div>

        <textarea
          id="names-textarea"
          className="name-textarea"
          value={rawInput}
          onChange={(e) => onChangeInput(e.target.value)}
          placeholder={animatedPlaceholder}
          spellCheck={false}
          aria-label={t.textareaAria}
        />

        {/* Inline Duplicate Detection Notice */}
        {duplicates.extraCount > 0 && (
          <div className="duplicate-bar" id="duplicate-warning" role="status">
            <span className="duplicate-text">
              <AlertCircle size={14} style={{ flexShrink: 0 }} />
              <ScrambleText text={t.duplicatesDetected(duplicates.extraCount)} />
            </span>
            <button
              id="btn-dedupe-names"
              type="button"
              className="btn-inline-action"
              onClick={onRemoveDuplicates}
            >
              <ScrambleText text={t.removeDuplicates} />
            </button>
          </div>
        )}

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

        {/* Live Counters */}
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
