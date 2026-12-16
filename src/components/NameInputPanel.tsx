import React from 'react';
import { ClipboardList, Sparkles, Trash2 } from 'lucide-react';
import { useScrambleText } from '../hooks/useScrambleText';
import { useI18n } from '../i18n/useI18n';
import type { DocumentLayout } from '../types/nametag';
import { ScrambleText } from './ScrambleText';

interface NameInputPanelProps {
  rawInput: string;
  onChangeInput: (value: string) => void;
  onFillSample: () => void;
  onClear: () => void;
  layout: DocumentLayout;
}

export const NameInputPanel: React.FC<NameInputPanelProps> = ({
  rawInput,
  onChangeInput,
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

  return (
    <section className="panel" aria-labelledby="input-section-heading">
      <div className="panel-header">
        <div className="panel-title-group">
          <ClipboardList size={16} />
          <h2 id="input-section-heading" className="panel-title">
            <ScrambleText text={t.nameListHeading} />
          </h2>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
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
